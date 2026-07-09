import React, { useRef, useEffect, useState, useCallback } from 'react';
import Webcam from 'react-webcam';
import { GameEngine } from '../engine/GameEngine';
import { initHandTracking, detectHand } from '../engine/HandTracker';
import { HandState } from '../types';

interface GameCanvasProps {
  level: number;
  speedMultiplier: number;
  onGameOver: () => void;
  onLevelComplete: () => void;
  onScoreUpdate: (score: number, hp: number, energy: number) => void;
}

export default function GameCanvas({ level, speedMultiplier, onGameOver, onLevelComplete, onScoreUpdate }: GameCanvasProps) {
  const webcamRef = useRef<any>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const requestRef = useRef<number>();
  const lastTimeRef = useRef<number>(0);
  
  const [mouseState, setMouseState] = useState({ x: -1, y: -1, isDown: false, isRightDown: false });

  // Initialize engine
  useEffect(() => {
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        if (!engineRef.current) {
           engineRef.current = new GameEngine(ctx, 800, 600, onGameOver, onLevelComplete);
        }
        engineRef.current.reset(level);
        engineRef.current.speedMultiplier = speedMultiplier;
      }
    }
  }, [level, speedMultiplier, onGameOver, onLevelComplete]);

  // Init Mediapipe
  useEffect(() => {
    initHandTracking();
  }, []);

  const gameLoop = useCallback((time: number) => {
    if (!lastTimeRef.current) lastTimeRef.current = time;
    const deltaTime = time - lastTimeRef.current;
    lastTimeRef.current = time;

    let handState: HandState | null = null;
    if (webcamRef.current && webcamRef.current.video && webcamRef.current.video.readyState === 4) {
      handState = detectHand(webcamRef.current.video, performance.now(), 800, 600);
    }

    if (engineRef.current) {
      engineRef.current.update(deltaTime, handState, mouseState);
      engineRef.current.draw(handState, mouseState);
      onScoreUpdate(engineRef.current.score, engineRef.current.hp, engineRef.current.energy);
    }

    requestRef.current = requestAnimationFrame(gameLoop);
  }, [mouseState, onScoreUpdate]);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(gameLoop);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [gameLoop]);

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) {
      setMouseState(prev => ({
        ...prev,
        x: (e.clientX - rect.left) * (800 / rect.width),
        y: (e.clientY - rect.top) * (600 / rect.height)
      }));
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 0) setMouseState(p => ({ ...p, isDown: true }));
    if (e.button === 2) setMouseState(p => ({ ...p, isRightDown: true }));
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    if (e.button === 0) setMouseState(p => ({ ...p, isDown: false }));
    if (e.button === 2) setMouseState(p => ({ ...p, isRightDown: false }));
  };

  return (
    <div className="relative w-full h-full lg:max-w-6xl max-h-[80vh] mx-auto rounded-[2rem] overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-white/10 bg-slate-900/50 backdrop-blur-sm z-10 flex">
      {/* @ts-ignore - react-webcam types are incompatible with React 19 / TS 5.8 */}
      <Webcam
        ref={webcamRef}
        audio={false}
        className="absolute inset-0 w-full h-full object-cover opacity-60 mix-blend-screen mirrored"
        videoConstraints={{ facingMode: 'user' }}
        style={{ transform: 'scaleX(-1)' }}
      />
      <canvas
        ref={canvasRef}
        width={800}
        height={600}
        className="absolute inset-0 w-full h-full cursor-crosshair touch-none"
        onMouseMove={handleMouseMove}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onContextMenu={e => e.preventDefault()}
      />
      <div className="absolute top-4 left-4 text-white/50 text-[10px] uppercase font-bold tracking-widest bg-black/40 backdrop-blur px-3 py-1.5 rounded-full border border-white/10 pointer-events-none">
        Fallback: Click & Drag to Slice. Right-Click for Shield.
      </div>
    </div>
  );
}
