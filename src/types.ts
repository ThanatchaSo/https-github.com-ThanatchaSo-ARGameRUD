export type GameState = 'START' | 'PLAYING' | 'QUIZ' | 'GAME_OVER' | 'VICTORY';

export type EntityType = 
  | 'ANTIBIOTIC' 
  | 'NON_ANTIBIOTIC' 
  | 'VIRUS' 
  | 'SUPERBUG' 
  | 'STEROID';

export type EntityShape = 'PILL' | 'BOTTLE' | 'SACHET' | 'SYRINGE' | 'VIRUS' | 'SUPERBUG';

export interface GameObject {
  id: string;
  type: EntityType;
  shape: EntityShape;
  name: string;
  x: number;
  y: number;
  radius: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  color: string;
  isGrabbed: boolean;
  spawnTime: number;
}

export type GestureType = 'NONE' | 'FIST' | 'OPEN_PALM' | 'PINCH' | 'POINT';

export interface HandState {
  x: number;
  y: number;
  gesture: GestureType;
  isActive: boolean;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
}
