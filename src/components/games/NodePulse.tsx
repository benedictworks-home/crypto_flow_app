import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Zap, Activity, Target, Play, AlertCircle } from 'lucide-react';

interface NodePulseProps {
  onScoreUpdate: (score: number) => void;
  onLevelUp: (level: number) => void;
  difficulty: 'easy' | 'medium' | 'hard';
}

interface Pulse {
  id: number;
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  startTime: number;
  duration: number;
  hit: boolean;
  missed: boolean;
}

export function NodePulse({ onScoreUpdate, onLevelUp, difficulty }: NodePulseProps) {
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'gameOver'>('idle');
  const [score, setScore] = useState(0);
  const [pulses, setPulses] = useState<Pulse[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const gameLoopRef = useRef<number>(null!);
  const scoreRef = useRef(0);

  const difficultyMultiplier = difficulty === 'hard' ? 0.6 : (difficulty === 'medium' ? 1 : 1.4);
  const rewardMultiplier = difficulty === 'hard' ? 2.5 : (difficulty === 'medium' ? 1.5 : 1);

  const startGame = () => {
    setGameState('playing');
    setScore(0);
    scoreRef.current = 0;
    setPulses([]);
    onScoreUpdate(0);
  };

  const spawnPulse = () => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const id = Date.now() + Math.random();
    const padding = 60;
    
    const newPulse: Pulse = {
      id,
      x: padding + Math.random() * (rect.width - padding * 2),
      y: padding + Math.random() * (rect.height - padding * 2),
      radius: 0,
      maxRadius: 50 + Math.random() * 30,
      startTime: Date.now(),
      duration: (1500 - (scoreRef.current * 10)) * difficultyMultiplier, // Gets faster
      hit: false,
      missed: false
    };

    setPulses(prev => [...prev, newPulse]);
  };

  useEffect(() => {
    if (gameState !== 'playing') return;

    const interval = setInterval(() => {
      spawnPulse();
    }, Math.max(300, (1000 - scoreRef.current * 20) * difficultyMultiplier));

    return () => clearInterval(interval);
  }, [gameState, score]);

  useEffect(() => {
    if (gameState !== 'playing') return;

    const update = () => {
      const now = Date.now();
      setPulses(prev => {
        let gameOver = false;
        const next = prev.filter(p => {
          const elapsed = now - p.startTime;
          const progress = elapsed / p.duration;
          
          if (progress > 1.2 && !p.hit && !p.missed) {
             gameOver = true;
             return false;
          }
          return progress <= 1.5;
        });

        if (gameOver) {
          setGameState('gameOver');
          onScoreUpdate(Math.floor(scoreRef.current * rewardMultiplier));
        }
        return next;
      });
      gameLoopRef.current = requestAnimationFrame(update);
    };

    gameLoopRef.current = requestAnimationFrame(update);
    return () => cancelAnimationFrame(gameLoopRef.current);
  }, [gameState]);

  const handlePulseClick = (id: number) => {
    if (gameState !== 'playing') return;

    setPulses(prev => prev.map(p => {
      if (p.id === id && !p.hit) {
        const elapsed = Date.now() - p.startTime;
        const progress = elapsed / p.duration;
        
        // Perfect hit is around progress 1.0 (max size)
        if (progress > 0.7 && progress < 1.1) {
          scoreRef.current += 1;
          setScore(scoreRef.current);
          return { ...p, hit: true };
        } else {
          // Missed timing
          return { ...p, missed: true };
        }
      }
      return p;
    }));
  };

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-[400px] bg-[#0a0a0c] rounded-2xl border border-white/5 overflow-hidden cursor-crosshair shadow-2xl"
    >
      <div className="absolute top-4 left-4 z-20 flex gap-4 font-mono text-xs text-white/40">
        <span>Nodes Synchronized: <span className="text-cyan-400 font-bold">{score}</span></span>
      </div>

      <AnimatePresence>
        {gameState === 'playing' && pulses.map(p => (
          <motion.div
            key={p.id}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ 
              scale: 1, 
              opacity: p.hit ? 0 : 1,
              borderColor: p.hit ? '#10b981' : (p.missed ? '#ef4444' : '#06b6d4')
            }}
            transition={{ duration: p.duration / 1000, ease: "linear" }}
            style={{
              position: 'absolute',
              left: p.x,
              top: p.y,
              width: p.maxRadius * 2,
              height: p.maxRadius * 2,
              transform: 'translate(-50%, -50%)',
              borderRadius: '50%',
              borderWidth: '2px',
              borderStyle: 'solid',
            }}
            onClick={(e) => {
              e.stopPropagation();
              handlePulseClick(p.id);
            }}
          >
             <div className="absolute inset-0 flex items-center justify-center">
                <Target className={`w-6 h-6 ${p.hit ? 'text-emerald-500' : 'text-cyan-500/30'}`} />
             </div>
             {/* Dynamic Inner Circle */}
             <motion.div 
               initial={{ scale: 0 }}
               animate={{ scale: 1 }}
               transition={{ duration: p.duration / 1000, ease: "linear" }}
               className="absolute inset-0 rounded-full border border-white/10"
             />
          </motion.div>
        ))}
      </AnimatePresence>

      <AnimatePresence>
        {gameState !== 'playing' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm z-30"
          >
            {gameState === 'idle' ? (
              <div className="text-center p-8">
                <div className="w-20 h-20 bg-indigo-500/20 rounded-full flex items-center justify-center mb-6 mx-auto">
                   <Activity className="w-10 h-10 text-indigo-500" />
                </div>
                <h3 className="text-3xl font-bold text-white mb-2">Node Pulse</h3>
                <p className="text-slate-400 mb-8 max-w-sm">
                   A rhythm-based protocol verification game. Tap the nodes when they hit their peak expansion (outer ring) to synchronize the network.
                </p>
                <button 
                  onClick={startGame}
                  className="px-10 py-4 bg-indigo-500 hover:bg-indigo-400 text-white font-bold rounded-2xl transition-all shadow-[0_0_25px_rgba(99,102,241,0.3)]"
                >
                  START SYNC
                </button>
              </div>
            ) : (
              <div className="text-center p-8">
                <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mb-6 mx-auto">
                   <Zap className="w-10 h-10 text-red-500" />
                </div>
                <h3 className="text-3xl font-bold text-white mb-2">Sync Desynchronized</h3>
                <p className="text-slate-400 mb-2">Network drift exceeded threshold at {score} pulses.</p>
                <button 
                  onClick={startGame}
                  className="mt-8 px-10 py-4 bg-white text-black font-bold rounded-2xl transition-all hover:bg-indigo-400 shadow-xl"
                >
                  RE-CALIBRATE
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
