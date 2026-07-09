import React, { useState } from 'react';
import StartScreen from './components/StartScreen';
import GameCanvas from './components/GameCanvas';
import HUD from './components/HUD';
import QuizModal from './components/QuizModal';
import { GameState, QuizQuestion } from './types';
import { QUIZZES } from './data/medicines';

export default function App() {
  const [gameState, setGameState] = useState<GameState>('START');
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [hp, setHp] = useState(100);
  const [energy, setEnergy] = useState(100);
  const [currentQuiz, setCurrentQuiz] = useState<QuizQuestion | null>(null);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);

  const startGame = () => {
    setLevel(1);
    setScore(0);
    setHp(100);
    setGameState('PLAYING');
  };

  const handleScoreUpdate = (s: number, h: number, e: number) => {
    setScore(s);
    setHp(h);
    setEnergy(e);
  };

  const handleGameOver = () => {
    setGameState('GAME_OVER');
  };

  const handleLevelComplete = () => {
    // Pick a random quiz
    const q = QUIZZES[Math.floor(Math.random() * QUIZZES.length)];
    setCurrentQuiz(q);
    setGameState('QUIZ');
  };

  const handleQuizComplete = (correct: boolean) => {
    if (correct) {
      setScore(s => s + 50);
    }
    
    if (level >= 5) {
      setGameState('VICTORY');
    } else {
      setLevel(l => l + 1);
      setGameState('PLAYING');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 font-sans select-none overflow-hidden text-white flex flex-col items-center justify-center relative">
      {/* Simulated AR Background: Medical Lab Tint */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(15,23,42,0.6)_0%,rgba(2,6,23,1)_100%)] z-0 pointer-events-none">
        <div className="absolute inset-0 opacity-20 bg-[linear-gradient(rgba(14,165,233,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(14,165,233,0.1)_1px,transparent_1px)] bg-[size:40px_40px]"></div>
      </div>

      {gameState === 'START' && <StartScreen onStart={startGame} speedMultiplier={speedMultiplier} setSpeedMultiplier={setSpeedMultiplier} />}

      {(gameState === 'PLAYING' || gameState === 'QUIZ') && (
        <div className="relative w-full h-screen flex flex-col items-center justify-center p-4 z-10">
          <HUD score={score} hp={hp} energy={energy} level={level} />
          
          <GameCanvas 
            level={level} 
            speedMultiplier={speedMultiplier}
            onGameOver={handleGameOver} 
            onLevelComplete={handleLevelComplete}
            onScoreUpdate={handleScoreUpdate}
          />

          {gameState === 'QUIZ' && currentQuiz && (
            <QuizModal question={currentQuiz} onComplete={handleQuizComplete} />
          )}
        </div>
      )}

      {gameState === 'GAME_OVER' && (
        <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center z-50">
          <h1 className="text-6xl font-black text-rose-500 mb-4 drop-shadow-[0_0_20px_rgba(225,29,72,0.6)]">GAME OVER</h1>
          <p className="text-xl text-white/70 mb-8 font-light">ภูมิคุ้มกันของคุณถูกทำลายโดยเชื้อดื้อยา</p>
          <div className="text-3xl text-cyan-400 mb-12 font-mono">Score: {score}</div>
          <button 
            onClick={startGame}
            className="bg-white/10 hover:bg-white/20 text-white font-bold py-3 px-8 rounded-full text-xl border border-white/20 transition-colors shadow-[0_0_15px_rgba(255,255,255,0.1)]"
          >
            ลองใหม่ (Try Again)
          </button>
        </div>
      )}

      {gameState === 'VICTORY' && (
        <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center z-50">
          <h1 className="text-6xl font-black text-cyan-400 mb-4 uppercase drop-shadow-[0_0_20px_rgba(34,211,238,0.6)]">RDU Hero!</h1>
          <p className="text-xl text-white/70 mb-8 font-light">คุณสามารถปราบเชื้อดื้อยาและใช้ยาได้อย่างสมเหตุสมผล!</p>
          <div className="text-3xl text-emerald-400 mb-12 font-mono drop-shadow-[0_0_10px_rgba(52,211,153,0.5)]">Final Score: {score}</div>
          <button 
            onClick={startGame}
            className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-3 px-8 rounded-full text-xl transition-colors shadow-[0_0_20px_rgba(34,211,238,0.5)]"
          >
            เล่นอีกครั้ง (Play Again)
          </button>
        </div>
      )}
    </div>
  );
}
