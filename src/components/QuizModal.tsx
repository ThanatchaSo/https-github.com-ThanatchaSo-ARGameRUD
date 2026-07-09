import React, { useState } from 'react';
import { motion } from 'motion/react';
import { QuizQuestion } from '../types';

interface QuizModalProps {
  question: QuizQuestion;
  onComplete: (correct: boolean) => void;
}

export default function QuizModal({ question, onComplete }: QuizModalProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);

  const handleSelect = (idx: number) => {
    if (showResult) return;
    setSelected(idx);
    setShowResult(true);
    
    setTimeout(() => {
      onComplete(idx === question.correctIndex);
    }, 2000);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4"
    >
      <div className="bg-slate-900/90 backdrop-blur-xl border border-cyan-500/30 p-8 rounded-3xl max-w-2xl w-full shadow-[0_0_40px_rgba(0,0,0,0.5)] relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-transparent pointer-events-none"></div>
        <div className="relative z-10">
          <div className="text-[10px] uppercase tracking-widest text-cyan-400 font-bold mb-2 text-center">Evaluation Phase</div>
          <h2 className="text-2xl font-black text-white mb-6 text-center uppercase tracking-tight">RDU Quiz (ประเมินผล)</h2>
          <p className="text-xl text-white/90 mb-8 leading-relaxed text-center font-light">
            {question.question}
          </p>

          <div className="flex flex-col gap-3">
            {question.options.map((opt, idx) => {
              let btnClass = "p-4 rounded-xl text-left transition-all border font-light text-sm ";
              if (showResult) {
                if (idx === question.correctIndex) {
                  btnClass += "bg-emerald-500/20 border-emerald-500 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.3)]";
                } else if (idx === selected) {
                  btnClass += "bg-rose-500/20 border-rose-500 text-rose-300";
                } else {
                  btnClass += "bg-slate-800/50 border-white/5 text-white/30";
                }
              } else {
                btnClass += "bg-white/5 border-white/10 text-white/70 hover:bg-white/10 hover:border-cyan-500/50 hover:text-white";
              }

              return (
                <button
                  key={idx}
                  disabled={showResult}
                  onClick={() => handleSelect(idx)}
                  className={btnClass}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {showResult && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`mt-8 text-center text-xl font-bold uppercase tracking-widest ${selected === question.correctIndex ? 'text-emerald-400' : 'text-rose-400'}`}
            >
              {selected === question.correctIndex ? 'Correct Analysis (+50 Score)' : 'Incorrect Analysis'}
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
