import React from 'react';

interface HUDProps {
  score: number;
  hp: number;
  energy: number;
  level: number;
}

export default function HUD({ score, hp, energy, level }: HUDProps) {
  return (
    <div className="absolute top-6 left-6 right-6 flex justify-between items-start z-20 pointer-events-none">
      <div className="flex gap-4">
        {/* Level & Score Panel */}
        <div className="bg-white/5 backdrop-blur-md border border-white/10 p-4 rounded-xl shadow-[0_0_20px_rgba(0,0,0,0.3)]">
          <div className="text-[10px] uppercase tracking-widest text-cyan-400 font-bold mb-1">Current Mission</div>
          <div className="text-2xl font-black mb-1">Level {level}</div>
          <div className="flex items-center gap-3">
            <span className="text-xs bg-cyan-500/20 text-cyan-400 px-2 py-0.5 rounded border border-cyan-500/30 font-mono">
              SCORE: {score.toString().padStart(5, '0')}
            </span>
          </div>
        </div>
      </div>

      {/* Vital Status Panel */}
      <div className="flex flex-col gap-2 w-72">
        <div className="bg-white/5 backdrop-blur-md border border-white/10 p-3 rounded-xl">
          <div className="flex justify-between text-[10px] uppercase mb-1 font-bold">
            <span className="text-emerald-400 italic">Immune HP (ระบบภูมิคุ้มกัน)</span>
            <span>{Math.max(0, Math.round(hp))}%</span>
          </div>
          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.5)] transition-all duration-300"
              style={{ width: `${Math.max(0, hp)}%` }}
            ></div>
          </div>
        </div>
        
        <div className="bg-white/5 backdrop-blur-md border border-white/10 p-3 rounded-xl">
          <div className="flex justify-between text-[10px] uppercase mb-1 font-bold">
            <span className="text-cyan-400 italic">RDU Energy (พลังงานเกราะ)</span>
            <span>{Math.max(0, Math.round(energy))}%</span>
          </div>
          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-cyan-600 to-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.5)] transition-all duration-300"
              style={{ width: `${Math.max(0, energy)}%` }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
}
