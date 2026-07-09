import React from 'react';
import { motion } from 'motion/react';
import { ShieldAlert, Crosshair, HandMetal, Navigation } from 'lucide-react';

interface StartScreenProps {
  onStart: () => void;
  speedMultiplier: number;
  setSpeedMultiplier: (val: number) => void;
}

export default function StartScreen({ onStart, speedMultiplier, setSpeedMultiplier }: StartScreenProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 relative z-10 w-full">
      <motion.div 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="max-w-3xl w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-10 shadow-[0_0_40px_rgba(0,0,0,0.5)] text-center relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/5 to-transparent pointer-events-none"></div>
        <div className="text-[10px] uppercase tracking-widest text-cyan-400 font-bold mb-4">AR Medical Simulation</div>
        <h1 className="text-6xl font-black text-white mb-4 uppercase tracking-tighter drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">
          RDU Hero
        </h1>
        <h2 className="text-2xl text-cyan-400/80 mb-10 font-light italic">ปราบเชื้อดื้อยา (Rational Drug Use)</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 text-left relative z-10">
          <div className="bg-slate-900/50 backdrop-blur-md p-6 rounded-2xl border border-white/5">
            <h3 className="text-xl font-bold text-white mb-3 flex items-center gap-2"><Navigation className="text-cyan-400 w-5 h-5"/> ภารกิจของคุณ</h3>
            <p className="text-white/60 text-sm leading-relaxed font-light">
              <b>ตัด/สไลซ์ (Slice)</b> เฉพาะ <strong className="text-emerald-400 font-medium">ยาปฏิชีวนะ (Antibiotics)</strong> ที่ลอยขึ้นมาให้ถูกต้อง และปล่อยให้ยาทั่วไปตกลงไป เพื่อหลีกเลี่ยงการสร้างเชื้อดื้อยา
            </p>
          </div>
          
          <div className="bg-slate-900/50 backdrop-blur-md p-6 rounded-2xl border border-white/5">
            <h3 className="text-xl font-bold text-white mb-3 flex items-center gap-2"><HandMetal className="text-cyan-400 w-5 h-5"/> การควบคุม</h3>
            <ul className="text-white/60 text-sm space-y-3 font-light">
              <li className="flex items-center gap-2">👉 <strong className="text-white font-medium">ตัดยา:</strong> (ชี้นิ้ว / ขยับมือ) ตวัดมือเพื่อตัดยาปฏิชีวนะ</li>
              <li className="flex items-center gap-2">✋ <strong className="text-white font-medium">กางฝ่ามือ (Shield):</strong> (Right Click) สร้างเกราะบล็อกไวรัส</li>
              <li className="flex items-center gap-2">✊ <strong className="text-white font-medium">กำหมัด (Blast):</strong> ยิงลำแสงทำลายเชื้อดื้อยา</li>
            </ul>
          </div>
        </div>

        <div className="mb-12 relative z-10">
          <h3 className="text-white/80 font-bold mb-4 uppercase tracking-wider text-sm">Game Speed Setup (ความเร็วของเกม)</h3>
          <div className="flex gap-4 justify-center">
            {[0.5, 1, 1.5, 2].map((speed) => (
              <button
                key={speed}
                onClick={() => setSpeedMultiplier(speed)}
                className={`px-4 py-2 rounded-full font-bold text-sm transition-all border ${
                  speedMultiplier === speed 
                    ? 'bg-cyan-500 text-slate-900 border-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.5)]' 
                    : 'bg-white/5 text-white/60 border-white/10 hover:bg-white/10'
                }`}
              >
                {speed}x
              </button>
            ))}
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onStart}
          className="bg-cyan-500 text-slate-950 font-black tracking-widest uppercase text-xl py-4 px-12 rounded-full shadow-[0_0_20px_rgba(34,211,238,0.5)] transition-all hover:shadow-[0_0_30px_rgba(34,211,238,0.8)] relative z-10 cursor-pointer"
        >
          Start Game
        </motion.button>
      </motion.div>
    </div>
  );
}
