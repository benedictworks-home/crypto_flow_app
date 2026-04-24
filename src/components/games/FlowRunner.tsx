import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Zap, AlertCircle, Play } from 'lucide-react';
import { db, handleFirestoreError } from '@/lib/firebase';
import { doc, updateDoc, increment } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext';
import confetti from 'canvas-confetti';

interface FlowRunnerProps {
  onScoreUpdate: (score: number) => void;
  onLevelUp: (level: number) => void;
  difficulty: 'easy' | 'medium' | 'hard';
}

export function FlowRunner({ onScoreUpdate, onLevelUp, difficulty }: FlowRunnerProps) {
  const { user, profile } = useAuth();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'gameOver'>('idle');
  const [score, setScore] = useState(0);
  const gameLoopRef = useRef<number>(null!);

  const difficultyMultiplier = difficulty === 'hard' ? 1.5 : (difficulty === 'medium' ? 1 : 0.7);
  const rewardMultiplier = difficulty === 'hard' ? 2.5 : (difficulty === 'medium' ? 1.5 : 1);

  const playerRef = useRef({ x: 50, y: 150, radius: 10, targetY: 150 });
  const obstaclesRef = useRef<{ x: number, y: number, speed: number, radius: number, hue: number }[]>([]);
  const particlesRef = useRef<{ x: number, y: number, vx: number, vy: number, alpha: number, size: number }[]>([]);

  const startGame = () => {
    setGameState('playing');
    setScore(0);
    onScoreUpdate(0);
    obstaclesRef.current = [];
    particlesRef.current = [];
    playerRef.current = { x: 50, y: 150, radius: 12, targetY: 150 };
    animate();
  };

  const handleGameOver = () => {
    setGameState('gameOver');
    cancelAnimationFrame(gameLoopRef.current);
    
    // Check for high score or level up logic could be here, but we pass score up
    if (score > 0) {
      onScoreUpdate(Math.floor(score * rewardMultiplier));
    }
  };

  const animate = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Draw background with slight trail
    ctx.fillStyle = 'rgba(10, 10, 12, 0.3)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw Grid Lines (moving)
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.05)';
    ctx.lineWidth = 1;
    const offset = (Date.now() / 20) % 50;
    for (let x = -offset; x < canvas.width; x += 50) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }

    // Update Player (Smooth transition to mouse)
    playerRef.current.y += (playerRef.current.targetY - playerRef.current.y) * 0.15;

    // Draw Player Glow
    const gradient = ctx.createRadialGradient(
      playerRef.current.x, playerRef.current.y, 0,
      playerRef.current.x, playerRef.current.y, playerRef.current.radius * 3
    );
    gradient.addColorStop(0, 'rgba(6, 182, 212, 0.4)');
    gradient.addColorStop(1, 'rgba(6, 182, 212, 0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(playerRef.current.x, playerRef.current.y, playerRef.current.radius * 3, 0, Math.PI * 2);
    ctx.fill();

    // Draw Player
    ctx.fillStyle = '#06b6d4';
    ctx.beginPath();
    ctx.arc(playerRef.current.x, playerRef.current.y, playerRef.current.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'white';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Spawn obstacles
    const baseSpawnRate = difficulty === 'hard' ? 0.05 : (difficulty === 'medium' ? 0.03 : 0.015);
    const spawnRate = baseSpawnRate + (score / 1000); // Progressively harder
    if (Math.random() < spawnRate) {
      obstaclesRef.current.push({
        x: canvas.width + 50,
        y: Math.random() * canvas.height,
        speed: (3 + Math.random() * 4 + (score / 50)) * difficultyMultiplier,
        radius: 8 + Math.random() * 15,
        hue: Math.random() * 60 + 180 // Blues and purples
      });
    }

    // Update and draw obstacles
    obstaclesRef.current.forEach((obs, index) => {
      obs.x -= obs.speed;
      
      // Draw Obstacle with glow
      ctx.fillStyle = `hsla(${obs.hue}, 70%, 50%, 0.8)`;
      ctx.beginPath();
      ctx.arc(obs.x, obs.y, obs.radius, 0, Math.PI * 2);
      ctx.fill();
      
      // Collision detection
      const dx = playerRef.current.x - obs.x;
      const dy = playerRef.current.y - obs.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < playerRef.current.radius + obs.radius) {
        handleGameOver();
      }

      if (obs.x < -obs.radius) {
        obstaclesRef.current.splice(index, 1);
        setScore(s => s + 1);
      }
    });

    // Score based level tracking
    if (score > 0 && score % 50 === 0) {
       // Just a visual cue or we could emit level up
    }

    if (gameState === 'playing') {
      gameLoopRef.current = requestAnimationFrame(animate);
    }
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const scaleY = canvas.height / rect.height;
      const mouseY = (e.clientY - rect.top) * scaleY;
      playerRef.current.targetY = Math.max(playerRef.current.radius, Math.min(canvas.height - playerRef.current.radius, mouseY));
    };

    const handleTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const scaleY = canvas.height / rect.height;
      const mouseY = (e.touches[0].clientY - rect.top) * scaleY;
      playerRef.current.targetY = Math.max(playerRef.current.radius, Math.min(canvas.height - playerRef.current.radius, mouseY));
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      cancelAnimationFrame(gameLoopRef.current);
    };
  }, []);

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center">
      <div className="absolute top-4 right-4 z-10 flex gap-4 font-mono text-sm bg-black/50 px-4 py-2 rounded-full border border-white/10 backdrop-blur-md">
        <span className="text-white/40">Score: <span className="text-cyan-400 font-bold">{score}</span></span>
      </div>

      <canvas 
        ref={canvasRef} 
        width={800} 
        height={400} 
        className="w-full h-full max-h-[400px] cursor-none bg-[#0a0a0c] rounded-2xl border border-white/5 shadow-2xl"
      />

      <AnimatePresence>
        {gameState !== 'playing' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm z-10 rounded-2xl"
          >
            {gameState === 'idle' ? (
              <div className="text-center p-8">
                <div className="w-20 h-20 bg-cyan-500/20 rounded-full flex items-center justify-center mb-6 mx-auto">
                   <Play className="w-10 h-10 text-cyan-500" />
                </div>
                <h3 className="text-3xl font-bold text-white mb-2">Flow Runner</h3>
                <p className="text-slate-400 mb-8 max-w-sm">
                   Dodge incoming data packets to maintain connection stability. Gain FLOW credits for successful evasion.
                </p>
                <button 
                  onClick={startGame}
                  className="px-10 py-4 bg-cyan-500 hover:bg-cyan-400 text-black font-bold rounded-2xl transition-all shadow-[0_0_25px_rgba(6,182,212,0.3)] active:scale-95"
                >
                  INITIALIZE NODE
                </button>
              </div>
            ) : (
              <div className="text-center p-8">
                <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mb-6 mx-auto">
                   <AlertCircle className="w-10 h-10 text-red-500" />
                </div>
                <h3 className="text-3xl font-bold text-white mb-2">Node Collision</h3>
                <p className="text-slate-400 mb-2">Network integrity compromised at {score} blocks.</p>
                <div className="flex gap-4 mt-8">
                  <button 
                    onClick={startGame}
                    className="px-10 py-4 bg-white text-black font-bold rounded-2xl transition-all hover:bg-cyan-400 shadow-xl active:scale-95"
                  >
                    RE-SYNC & RESTART
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
