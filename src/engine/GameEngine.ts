import { GameObject, HandState, GameState, EntityType, EntityShape } from '../types';
import { ANTIBIOTICS, NON_ANTIBIOTICS, THREATS } from '../data/medicines';

export class GameEngine {
  private ctx: CanvasRenderingContext2D;
  private width: number;
  private height: number;
  
  public objects: GameObject[] = [];
  public score: number = 0;
  public hp: number = 100;
  public energy: number = 100;
  public level: number = 1;
  public combo: number = 0;
  
  private lastTime: number = 0;
  private spawnTimer: number = 0;
  public gameState: GameState = 'START';
  
  public onGameOver: () => void;
  public onLevelComplete: () => void;
  
  private shieldActive: boolean = false;
  private blastActive: boolean = false;
  private blastPos: {x: number, y: number} | null = null;
  private bladeTrail: {x: number, y: number, time: number}[] = [];
  public bladeActive: boolean = false;
  public speedMultiplier: number = 1;

  constructor(ctx: CanvasRenderingContext2D, width: number, height: number, onGameOver: () => void, onLevelComplete: () => void) {
    this.ctx = ctx;
    this.width = width;
    this.height = height;
    this.onGameOver = onGameOver;
    this.onLevelComplete = onLevelComplete;
  }

  public reset(level: number) {
    this.level = level;
    this.objects = [];
    this.score = this.score; // keep score
    this.hp = level === 1 ? 100 : this.hp;
    this.energy = 100;
    this.combo = 0;
    this.gameState = 'PLAYING';
    this.spawnTimer = 0;
  }

  public update(deltaTime: number, handState: HandState | null, mouseState: {x: number, y: number, isDown: boolean, isRightDown: boolean} | null) {
    if (this.gameState !== 'PLAYING') return;

    this.energy = Math.min(100, this.energy + deltaTime * 0.01);
    
    // Determine input (Hand vs Mouse)
    let pointerX = -1;
    let pointerY = -1;
    this.bladeActive = false;
    this.shieldActive = false;
    this.blastActive = false;

    if (handState && handState.isActive) {
      pointerX = handState.x;
      pointerY = handState.y;
      if (handState.gesture === 'OPEN_PALM' && this.energy > 1) {
        this.shieldActive = true;
        this.energy -= deltaTime * 0.05;
      } else if (handState.gesture === 'FIST' && this.energy > 10) {
        if (!this.blastPos) {
           this.blastActive = true;
           this.energy -= 10;
        }
      } else {
        this.bladeActive = true;
        this.blastPos = null;
      }
    } else if (mouseState) {
      pointerX = mouseState.x;
      pointerY = mouseState.y;
      if (mouseState.isDown) this.bladeActive = true;
      if (mouseState.isRightDown && this.energy > 1) {
        this.shieldActive = true;
        this.energy -= deltaTime * 0.05;
      }
    }

    if (this.blastActive) {
      this.blastPos = { x: pointerX, y: pointerY };
    }

    if (this.bladeActive && pointerX !== -1 && pointerY !== -1) {
      this.bladeTrail.push({ x: pointerX, y: pointerY, time: Date.now() });
    } else {
      this.bladeTrail = [];
    }

    const now = Date.now();
    this.bladeTrail = this.bladeTrail.filter(p => now - p.time < 200);

    // Slicing logic
    if (this.bladeTrail.length > 1) {
      const p1 = this.bladeTrail[this.bladeTrail.length - 2];
      const p2 = this.bladeTrail[this.bladeTrail.length - 1];
      
      for (let i = this.objects.length - 1; i >= 0; i--) {
        const obj = this.objects[i];
        if (obj.hp > 0 && this.lineIntersectsCircle(p1, p2, obj)) {
          this.handleSlice(obj);
        }
      }
    }

    // Update objects
    const objDeltaTime = deltaTime * this.speedMultiplier;
    for (let i = this.objects.length - 1; i >= 0; i--) {
      const obj = this.objects[i];
      
      // Physics (Gravity & Movement)
      obj.vy += objDeltaTime * 0.01; // Gravity
      obj.x += obj.vx * objDeltaTime * 0.05;
      obj.y += obj.vy * objDeltaTime * 0.05;
      
      // Boundaries (bounce off walls)
      if (obj.x < obj.radius || obj.x > this.width - obj.radius) obj.vx *= -1;

      // Check Shield Collision (Viruses & Steroid)
      if (this.shieldActive && (obj.type === 'VIRUS' || obj.type === 'STEROID')) {
        const distToShield = Math.hypot(obj.x - pointerX, obj.y - pointerY);
        if (distToShield < obj.radius + 60) {
          obj.vy *= -1;
          obj.y -= 10;
          if (obj.type === 'VIRUS') obj.hp -= 1;
        }
      }

      // Check Blast Collision (Superbugs)
      if (this.blastPos && obj.type === 'SUPERBUG') {
        const distToBlast = Math.hypot(obj.x - this.blastPos.x, obj.y - this.blastPos.y);
        if (distToBlast < obj.radius + 100) {
          obj.hp -= 1;
        }
      }

      // Off screen check (fallen down)
      if (obj.y - obj.radius > this.height) {
        if (obj.type === 'ANTIBIOTIC') {
           this.combo = 0;
           this.hp -= 10; // Penalty for missing antibiotic
        } else if (obj.type === 'NON_ANTIBIOTIC') {
           this.combo++;
           this.score += 10 * Math.min(this.combo, 5); // Correctly ignored
        } else if (obj.type === 'VIRUS' || obj.type === 'SUPERBUG') {
           this.hp -= 10; // Threat reached body
           this.combo = 0;
        }
        this.objects.splice(i, 1);
        continue;
      } else if (obj.hp <= 0) {
        if (obj.type === 'SUPERBUG') this.score += 30;
        if (obj.type === 'VIRUS') this.score += 10;
        this.objects.splice(i, 1);
        continue;
      }
    }

    // Check level completion
    if (this.score >= this.level * 200 && this.objects.length === 0) {
       this.gameState = 'QUIZ';
       this.onLevelComplete();
    }

    if (this.hp <= 0) {
       this.gameState = 'GAME_OVER';
       this.onGameOver();
    }

    // Spawning logic
    this.spawnTimer += deltaTime;
    const spawnRate = Math.max(1000 - this.level * 150, 400);
    if (this.spawnTimer > spawnRate && this.score < this.level * 200) {
      this.spawnTimer = 0;
      this.spawnRandomObject();
    }
  }

  private handleSlice(obj: GameObject) {
    if (obj.hp <= 0) return;

    if (obj.type === 'ANTIBIOTIC') {
      this.combo++;
      this.score += 20 * Math.min(this.combo, 5);
      obj.hp = 0;
    } else if (obj.type === 'NON_ANTIBIOTIC') {
      this.combo = 0;
      this.hp -= 10; // Penalty for slicing wrong drug
      obj.hp = 0;
    } else if (obj.type === 'STEROID') {
      this.hp -= 20;
      obj.hp = 0;
    }
    // Virus & Superbug are not affected by normal slicing (need shield/blast)
  }

  private lineIntersectsCircle(p1: {x: number, y: number}, p2: {x: number, y: number}, circle: GameObject) {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const l2 = dx * dx + dy * dy;
    
    if (l2 === 0) {
      return Math.hypot(circle.x - p1.x, circle.y - p1.y) <= circle.radius;
    }
    
    let t = ((circle.x - p1.x) * dx + (circle.y - p1.y) * dy) / l2;
    t = Math.max(0, Math.min(1, t));
    
    const closestX = p1.x + t * dx;
    const closestY = p1.y + t * dy;
    
    // Add 25px margin to hit radius to improve sensitivity
    return Math.hypot(circle.x - closestX, circle.y - closestY) <= circle.radius + 25;
  }

  private spawnRandomObject() {
    const r = Math.random();
    let type: EntityType = 'NON_ANTIBIOTIC';
    let data: any = NON_ANTIBIOTICS[Math.floor(Math.random() * NON_ANTIBIOTICS.length)];
    
    if (this.level >= 1 && r < 0.3) {
      type = 'ANTIBIOTIC';
      data = ANTIBIOTICS[Math.floor(Math.random() * ANTIBIOTICS.length)];
    } else if (this.level >= 2 && r > 0.7 && r < 0.9) {
      type = 'VIRUS';
      data = THREATS.VIRUS;
    } else if (this.level >= 3 && r > 0.9) {
      type = 'SUPERBUG';
      data = THREATS.SUPERBUG;
    }

    if (this.level >= 4 && Math.random() > 0.95) {
      type = 'STEROID';
      data = THREATS.STEROID;
    }

    const shapes: EntityShape[] = ['PILL', 'BOTTLE', 'SACHET', 'SYRINGE'];
    let shape: EntityShape = shapes[Math.floor(Math.random() * shapes.length)];
    if (type === 'VIRUS') shape = 'VIRUS';
    if (type === 'SUPERBUG') shape = 'SUPERBUG';

    this.objects.push({
      id: Math.random().toString(36).substr(2, 9),
      type,
      shape,
      name: data.name,
      x: Math.random() * (this.width - 200) + 100,
      y: this.height + 50, // Spawn from bottom
      vx: (Math.random() - 0.5) * 4,
      vy: -(12 + Math.random() * 4 + this.level * 0.5), // Throw upwards
      radius: 35,
      hp: data.hp || 1,
      maxHp: data.hp || 1,
      color: data.color,
      isGrabbed: false,
      spawnTime: Date.now()
    });
  }

  public draw(handState: HandState | null, mouseState: {x: number, y: number} | null) {
    this.ctx.clearRect(0, 0, this.width, this.height);

    // Draw Slicing Trail
    if (this.bladeTrail.length > 1) {
      this.ctx.beginPath();
      this.ctx.moveTo(this.bladeTrail[0].x, this.bladeTrail[0].y);
      for (let i = 1; i < this.bladeTrail.length; i++) {
        this.ctx.lineTo(this.bladeTrail[i].x, this.bladeTrail[i].y);
      }
      this.ctx.strokeStyle = 'rgba(52, 211, 153, 0.8)'; // Emerald line
      this.ctx.lineWidth = 6;
      this.ctx.lineCap = 'round';
      this.ctx.lineJoin = 'round';
      this.ctx.stroke();
      
      // Outer glow for trail
      this.ctx.strokeStyle = 'rgba(52, 211, 153, 0.3)';
      this.ctx.lineWidth = 12;
      this.ctx.stroke();
    }

    // Draw Objects
    this.objects.forEach(obj => {
      // Glow effect based on object type
      const gradient = this.ctx.createRadialGradient(obj.x, obj.y, 0, obj.x, obj.y, obj.radius);
      if (obj.type === 'ANTIBIOTIC') {
        gradient.addColorStop(0, 'rgba(16, 185, 129, 0.6)'); // emerald
        gradient.addColorStop(1, 'rgba(16, 185, 129, 0)');
      } else if (obj.type === 'SUPERBUG' || obj.type === 'STEROID') {
        gradient.addColorStop(0, 'rgba(225, 29, 72, 0.6)'); // rose
        gradient.addColorStop(1, 'rgba(225, 29, 72, 0)');
      } else {
        gradient.addColorStop(0, 'rgba(255, 255, 255, 0.2)');
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
      }
      
      this.ctx.beginPath();
      this.ctx.arc(obj.x, obj.y, obj.radius * 1.5, 0, Math.PI * 2);
      this.ctx.fillStyle = gradient;
      this.ctx.fill();

      // Main shape
      this.ctx.fillStyle = obj.color;
      this.ctx.beginPath();
      if (obj.shape === 'PILL') {
        this.ctx.roundRect(obj.x - obj.radius, obj.y - obj.radius * 0.5, obj.radius * 2, obj.radius, obj.radius * 0.5);
        this.ctx.fill();
      } else if (obj.shape === 'BOTTLE') {
        this.ctx.roundRect(obj.x - obj.radius * 0.7, obj.y - obj.radius + 10, obj.radius * 1.4, obj.radius * 2 - 10, 5);
        this.ctx.fill();
        this.ctx.fillStyle = 'rgba(255,255,255,0.9)';
        this.ctx.fillRect(obj.x - obj.radius * 0.4, obj.y - obj.radius, obj.radius * 0.8, 10);
      } else if (obj.shape === 'SACHET') {
        this.ctx.roundRect(obj.x - obj.radius * 0.8, obj.y - obj.radius * 0.8, obj.radius * 1.6, obj.radius * 1.6, 2);
        this.ctx.fill();
      } else if (obj.shape === 'SYRINGE') {
        this.ctx.roundRect(obj.x - obj.radius * 0.2, obj.y - obj.radius, obj.radius * 0.4, obj.radius * 2, 2);
        this.ctx.fill();
        this.ctx.fillStyle = 'rgba(255,255,255,0.9)';
        this.ctx.fillRect(obj.x - 2, obj.y - obj.radius - 15, 4, 15);
      } else {
        this.ctx.arc(obj.x, obj.y, obj.radius, 0, Math.PI * 2);
        this.ctx.fill();
      }
      
      this.ctx.lineWidth = 1;
      this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
      this.ctx.stroke();

      // Text label with darker background for readability
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
      this.ctx.fillRect(obj.x - obj.radius - 15, obj.y + obj.radius + 5, obj.radius * 2 + 30, 36);
      
      this.ctx.fillStyle = '#fff';
      this.ctx.font = 'bold 15px sans-serif';
      this.ctx.textAlign = 'center';
      
      const words = obj.name.split(' ');
      this.ctx.fillText(words[0], obj.x, obj.y + obj.radius + 20);
      if (words[1]) {
        this.ctx.fillStyle = 'rgba(255,255,255,0.8)';
        this.ctx.font = '14px sans-serif';
        this.ctx.fillText(words[1], obj.x, obj.y + obj.radius + 36);
      }

      // HP Bar for threats
      if (obj.maxHp > 1) {
         this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
         this.ctx.fillRect(obj.x - 20, obj.y - obj.radius - 12, 40, 4);
         this.ctx.fillStyle = 'rgba(225, 29, 72, 1)'; // rose
         this.ctx.fillRect(obj.x - 20, obj.y - obj.radius - 12, 40 * (obj.hp / obj.maxHp), 4);
      }
    });

    // Draw Hand/Shield/Blast
    const px = handState?.isActive ? handState.x : (mouseState ? mouseState.x : -1);
    const py = handState?.isActive ? handState.y : (mouseState ? mouseState.y : -1);
    
    if (px !== -1 && py !== -1) {
      if (this.shieldActive) {
        this.ctx.beginPath();
        this.ctx.arc(px, py, 70, 0, Math.PI * 2);
        this.ctx.fillStyle = 'rgba(34, 211, 238, 0.1)';
        this.ctx.fill();
        this.ctx.lineWidth = 2;
        this.ctx.strokeStyle = 'rgba(34, 211, 238, 0.6)';
        this.ctx.stroke();
        // Inner detail
        this.ctx.beginPath();
        this.ctx.arc(px, py, 60, 0, Math.PI * 2);
        this.ctx.setLineDash([10, 5]);
        this.ctx.strokeStyle = 'rgba(34, 211, 238, 0.3)';
        this.ctx.stroke();
        this.ctx.setLineDash([]);
      } else if (this.blastActive && this.blastPos) {
        this.ctx.beginPath();
        this.ctx.arc(this.blastPos.x, this.blastPos.y, 100, 0, Math.PI * 2);
        this.ctx.fillStyle = 'rgba(236, 72, 153, 0.3)'; // pink
        this.ctx.fill();
        this.ctx.strokeStyle = 'rgba(236, 72, 153, 0.8)';
        this.ctx.stroke();
      } else {
        // Draw Pointer (Wireframe style)
        this.ctx.beginPath();
        this.ctx.arc(px, py, 12, 0, Math.PI * 2);
        this.ctx.lineWidth = 2;
        this.ctx.strokeStyle = this.bladeActive ? 'rgba(52, 211, 153, 1)' : 'rgba(34, 211, 238, 1)';
        this.ctx.stroke();
        
        this.ctx.beginPath();
        this.ctx.arc(px, py, 4, 0, Math.PI * 2);
        this.ctx.fillStyle = this.bladeActive ? 'rgba(52, 211, 153, 1)' : 'rgba(34, 211, 238, 1)';
        this.ctx.fill();
      }
    }
  }
}
