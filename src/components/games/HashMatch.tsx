import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Brain, Hash, Play, AlertCircle, CheckCircle2 } from 'lucide-react';

interface HashMatchProps {
  onScoreUpdate: (score: number) => void;
  onLevelUp: (level: number) => void;
  difficulty: 'easy' | 'medium' | 'hard';
}

export function HashMatch({ onScoreUpdate, onLevelUp, difficulty }: HashMatchProps) {
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'gameOver'>('idle');
  const [score, setScore] = useState(0);
  const [timer, setTimer] = useState(5);
  const [targetHash, setTargetHash] = useState('');
  const [options, setOptions] = useState<string[]>([]);
  const [message, setMessage] = useState<{ text: string, type: 'success' | 'error' } | null>(null);

  const difficultyFactor = difficulty === 'hard' ? 0.5 : (difficulty === 'medium' ? 0.8 : 1.2);
  const rewardMultiplier = difficulty === 'hard' ? 3 : (difficulty === 'medium' ? 2 : 1);

  const generateHex = () => Math.floor(Math.random() * 16777215).toString(16).padEnd(6, '0').toUpperCase().slice(0, 4);

  const nextRound = useCallback(() => {
    const target = generateHex();
    const opts = [target];
    while (opts.length < 4) {
      const o = generateHex();
      if (!opts.includes(o)) opts.push(o);
    }
    setTargetHash(target);
    setOptions(opts.sort(() => Math.random() - 0.5));
    setTimer(Math.max(1.0, (5 - (score / 10)) * difficultyFactor)); // Faster as score increases
    setMessage(null);
  }, [score, difficultyFactor]);

  const startGame = () => {
    setGameState('playing');
    setScore(0);
    onScoreUpdate(0);
    nextRound();
  };

  useEffect(() => {
    if (gameState !== 'playing') return;

    const interval = setInterval(() => {
      setTimer(t => {
        if (t <= 0) {
          setGameState('gameOver');
          onScoreUpdate(Math.floor(score * rewardMultiplier));
          return 0;
        }
        return t - 0.1;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [gameState, score, onScoreUpdate]);

  const handleSelect = (selected: string) => {
    if (gameState !== 'playing') return;

    if (selected === targetHash) {
      setScore(s => s + 1);
      setMessage({ text: 'VALID HASH', type: 'success' });
      setTimeout(nextRound, 500);
    } else {
      setGameState('gameOver');
      onScoreUpdate(Math.floor(score * rewardMultiplier));
    }
  };

  return (
    <div className="relative w-full h-[400px] bg-[#0a0a0c] rounded-2xl border border-white/5 overflow-hidden flex flex-col items-center justify-center p-8 shadow-2xl">
      <div className="absolute top-4 right-4 z-20 flex gap-4 font-mono text-xs">
        <span className="text-white/40">Verified Hashes: <span className="text-emerald-400 font-bold">{score}</span></span>
      </div>

      <AnimatePresence mode="wait">
        {gameState === 'playing' ? (
          <motion.div 
            key="game-round"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="w-full max-w-sm flex flex-col items-center"
          >
            <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden mb-8 border border-white/10">
               <motion.div 
                 initial={{ width: '100%' }}
                 animate={{ width: `${(timer / (Math.max(1.0, (5 - (score / 10)) * difficultyFactor))) * 100}%` }}
                 className="h-full bg-emerald-500"
               />
            </div>

            <div className="mb-8 text-center">
              <p className="text-[10px] text-slate-500 font-mono tracking-widest uppercase mb-2">Target Verification Suffix</p>
              <div className="text-6xl font-black text-white font-mono tracking-tighter bg-white/5 px-8 py-4 rounded-3xl border border-white/10">
                0x{targetHash}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 w-full">
               {options.map((opt) => (
                 <button
                  key={opt}
                  onClick={() => handleSelect(opt)}
                  className="py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-xl font-mono font-bold text-white transition-all active:scale-95 flex items-center justify-center gap-2 group"
                 >
                    <span className="text-slate-500 group-hover:text-emerald-500">0x</span>{opt}
                 </button>
               ))}
            </div>

            <AnimatePresence>
               {message && (
                 <motion.div 
                   initial={{ opacity: 0, scale: 0.5 }}
                   animate={{ opacity: 1, scale: 1 }}
                   className={`absolute top-1/2 -translate-y-1/2 px-6 py-3 rounded-full font-bold text-xs flex items-center gap-2 ${message.type === 'success' ? 'bg-emerald-500 text-black' : 'bg-red-500 text-white'}`}
                 >
                    {message.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                    {message.text}
                 </motion.div>
               )}
            </AnimatePresence>
          </motion.div>
        ) : (
          <motion.div 
            key="menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm z-30"
          >
            {gameState === 'idle' ? (
              <div className="text-center p-8">
                <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mb-6 mx-auto">
                   <Shield className="w-10 h-10 text-emerald-500" />
                </div>
                <h3 className="text-3xl font-bold text-white mb-2">Hash Match</h3>
                <p className="text-slate-400 mb-8 max-w-sm">
                   Simulate block hash verification. Identify the correct hex suffix before the verification window expires.
                </p>
                <button 
                  onClick={startGame}
                  className="px-10 py-4 bg-emerald-500 hover:bg-emerald-400 text-black font-bold rounded-2xl transition-all shadow-[0_0_25px_rgba(16,185,129,0.3)]"
                >
                  START VERIFYING
                </button>
              </div>
            ) : (
              <div className="text-center p-8">
                <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mb-6 mx-auto">
                   <Shield className="w-10 h-10 text-red-500" />
                </div>
                <h3 className="text-3xl font-bold text-white mb-2">Verification Failed</h3>
                <p className="text-slate-400 mb-2">Collision detected at {score} successful matches.</p>
                <button 
                  onClick={startGame}
                  className="mt-8 px-10 py-4 bg-white text-black font-bold rounded-2xl transition-all hover:bg-emerald-400 shadow-xl"
                >
                  RE-LINK CHAIN
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
