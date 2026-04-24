import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Zap, Gamepad2, Coins, ChevronRight, Activity, ShieldCheck, Star } from 'lucide-react';
import { db, handleFirestoreError } from '@/lib/firebase';
import { doc, updateDoc, increment } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext';
import confetti from 'canvas-confetti';
import { toast } from 'sonner';

import { FlowRunner } from './games/FlowRunner';
import { NodePulse } from './games/NodePulse';
import { HashMatch } from './games/HashMatch';
import { Leaderboard } from './Leaderboard';

type Difficulty = 'easy' | 'medium' | 'hard';
type GameType = 'flow-runner' | 'node-pulse' | 'hash-match' | null;

export function ArcadeGame() {
  const { user, profile } = useAuth();
  const [activeGame, setActiveGame] = useState<GameType>(null);
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [showDifficultySelect, setShowDifficultySelect] = useState(false);
  const [sessionScore, setSessionScore] = useState(0);
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  const handleScoreUpdate = (score: number) => {
    setSessionScore(score);
    if (score > 0) {
      processRewards(score);
    }
  };

  const selectGame = (gameId: GameType) => {
    setActiveGame(gameId);
    setShowDifficultySelect(true);
  };

  const startGame = (diff: Difficulty) => {
    setDifficulty(diff);
    setShowDifficultySelect(false);
  };

  const processRewards = async (score: number) => {
    if (!user || !profile) return;
    
    // Reward logic: 1 FLOW credit per 5 points (custom balancing)
    const rewardAmount = Math.floor(score / 5); 
    
    if (rewardAmount <= 0) return;

    try {
      const userRef = doc(db, 'users', user.uid);
      
      const currentLevel = profile.level || 1;
      const newTotalLevelTokens = (profile.totalLevelTokens || 0) + score;
      const newLevel = Math.floor(newTotalLevelTokens / 100) + 1;

      const updates: any = {
        flowCredits: increment(rewardAmount),
        totalLevelTokens: increment(score)
      };

      if (newLevel > currentLevel) {
        updates.level = newLevel;
        toast.success(`LEVEL UP!`, {
          description: `You are now Level ${newLevel}. Bonus multipliers increased.`
        });
        confetti({
          particleCount: 150,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#06b6d4', '#6366f1', '#10b981']
        });
      }

      await updateDoc(userRef, updates);
      
      toast.info(`Node Settlement`, {
        description: `Verified ${score} operations. Earned ${rewardAmount} FLOW credits.`
      });

    } catch (err) {
      handleFirestoreError(err, 'update', `/users/${user.uid}`);
    }
  };

  const games = [
    {
      id: 'flow-runner' as GameType,
      name: 'Flow Runner',
      icon: Zap,
      color: 'text-orange-500',
      bg: 'bg-orange-500/10',
      description: 'Evasive maneuvers through data packets.',
      difficulty: 'Medium'
    },
    {
      id: 'node-pulse' as GameType,
      name: 'Node Pulse',
      icon: Activity,
      color: 'text-indigo-500',
      bg: 'bg-indigo-500/10',
      description: 'Synchronize pulses across edge nodes.',
      difficulty: 'Hard'
    },
    {
      id: 'hash-match' as GameType,
      name: 'Hash Match',
      icon: ShieldCheck,
      color: 'text-emerald-500',
      bg: 'bg-emerald-500/10',
      description: 'Verify block hash suffixes rapidly.',
      difficulty: 'Easy'
    }
  ];

  return (
    <div className="bg-[#111114] border border-white/5 rounded-3xl overflow-hidden shadow-2xl flex flex-col h-full min-h-[600px]">
      {/* Header */}
      <div className="p-6 border-b border-white/5 flex items-center justify-between bg-black/20">
         <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
               <Gamepad2 className="w-5 h-5 text-cyan-500" />
            </div>
            <div>
               <h3 className="text-white font-bold text-sm tracking-tight">Protocol Arcade</h3>
               <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">Mining via Interaction</p>
            </div>
         </div>

         {activeGame && (
           <button 
             onClick={() => { setActiveGame(null); setShowDifficultySelect(false); }}
             className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-bold text-slate-400 border border-white/5 transition-all"
           >
             Exit Game
           </button>
         )}

         {!activeGame && (
           <div className="flex items-center gap-6">
              <AnimatePresence mode="popLayout">
                {sessionScore > 0 && (
                  <motion.div 
                    key="session-score"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="text-right"
                  >
                     <p className="text-[10px] text-cyan-500/60 uppercase font-mono tracking-widest">Last Session</p>
                     <motion.div 
                       key={sessionScore}
                       initial={{ scale: 1.5, color: '#22d3ee' }}
                       animate={{ scale: 1, color: '#ffffff' }}
                       className="flex items-center justify-end gap-2 text-white font-black"
                     >
                        <span>{sessionScore}</span>
                     </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="text-right">
                 <p className="text-[10px] text-slate-500 uppercase font-mono tracking-widest">Node Level</p>
                 <div className="flex items-center gap-2 text-white font-bold justify-end">
                    <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                    <span>Lvl {profile?.level || 1}</span>
                 </div>
              </div>
              <div className="text-right">
                 <p className="text-[10px] text-slate-500 uppercase font-mono tracking-widest">Global Rank</p>
                 <div className="flex items-center gap-2 text-white font-bold justify-end">
                    <Trophy className="w-3 h-3 text-cyan-500" />
                    <span>#--</span>
                 </div>
              </div>
           </div>
         )}
      </div>

      {/* Main Area */}
      <div className="flex-1 relative">
        <AnimatePresence mode="wait">
          {showLeaderboard && !activeGame ? (
            <motion.div 
               key="leaderboard-view"
               initial={{ opacity: 0, scale: 0.98 }}
               animate={{ opacity: 1, scale: 1 }}
               exit={{ opacity: 0, scale: 0.98 }}
               className="p-8 h-full bg-black/40"
            >
               <Leaderboard />
            </motion.div>
          ) : !activeGame ? (
            <motion.div 
              key="hub"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="p-8 grid grid-cols-1 md:grid-cols-3 gap-6 h-full"
            >
              {games.map((game) => (
                <button
                  key={game.id}
                  onClick={() => selectGame(game.id)}
                  className="group relative bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 rounded-3xl p-8 transition-all hover:scale-[1.02] hover:border-white/10 flex flex-col text-left"
                >
                   <div className={`w-14 h-14 rounded-2xl ${game.bg} flex items-center justify-center mb-6 transition-transform group-hover:scale-110`}>
                      <game.icon className={`w-7 h-7 ${game.color}`} />
                   </div>
                   
                   <div className="mb-2 flex items-center justify-between w-full">
                      <h4 className="text-white font-bold text-lg">{game.name}</h4>
                      <span className="text-[10px] font-mono text-slate-500 uppercase">{game.difficulty}</span>
                   </div>
                   
                   <p className="text-sm text-slate-400 line-clamp-2 mb-8 flex-1">
                      {game.description}
                   </p>

                   <div className="flex items-center justify-between mt-auto">
                      <span className="text-[10px] text-cyan-500 font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">Launch Protocol</span>
                      <ChevronRight className="w-5 h-5 text-slate-700 group-hover:text-cyan-500 transition-colors" />
                   </div>
                </button>
              ))}

              <div className="col-span-1 md:col-span-3 bg-cyan-500/5 border border-cyan-500/10 rounded-2xl p-4 flex items-center justify-between">
                 <div className="flex items-center gap-3">
                    <Coins className="w-5 h-5 text-cyan-500" />
                    <p className="text-[10px] text-cyan-500/80 font-mono tracking-tight uppercase">
                      Engagement Multiplier: <span className="font-bold">x{(profile?.level || 1) * 0.1 + 1}</span> active
                    </p>
                 </div>
                 <button 
                   onClick={() => setShowLeaderboard(!showLeaderboard)}
                   className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all border ${showLeaderboard ? 'bg-cyan-500 text-black border-cyan-400' : 'bg-white/5 text-slate-500 border-white/5 hover:text-white'}`}
                 >
                   {showLeaderboard ? 'Back to Games' : 'View Leaderboard'}
                 </button>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="game-active"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 p-8 h-full"
            >
               {activeGame === 'flow-runner' && !showDifficultySelect && <FlowRunner difficulty={difficulty} onScoreUpdate={handleScoreUpdate} onLevelUp={() => {}} />}
               {activeGame === 'node-pulse' && !showDifficultySelect && <NodePulse difficulty={difficulty} onScoreUpdate={handleScoreUpdate} onLevelUp={() => {}} />}
               {activeGame === 'hash-match' && !showDifficultySelect && <HashMatch difficulty={difficulty} onScoreUpdate={handleScoreUpdate} onLevelUp={() => {}} />}

               <AnimatePresence>
                 {showDifficultySelect && (
                   <motion.div 
                     initial={{ opacity: 0, scale: 0.9 }}
                     animate={{ opacity: 1, scale: 1 }}
                     exit={{ opacity: 0, scale: 0.9 }}
                     className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xl p-8"
                   >
                     <div className="w-full max-sm text-center">
                        <h4 className="text-2xl font-black text-white mb-2 uppercase tracking-tighter">Choose Protocol Intensity</h4>
                        <p className="text-slate-500 text-xs mb-8 uppercase font-mono tracking-widest">Rewards scale with difficulty</p>
                        
                        <div className="space-y-4">
                           {(['easy', 'medium', 'hard'] as const).map((diff) => (
                             <button
                               key={diff}
                               onClick={() => startGame(diff)}
                               className="w-full group relative overflow-hidden bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl p-6 transition-all active:scale-95 text-left"
                             >
                                <div className="flex items-center justify-between">
                                   <div>
                                      <p className={`text-[10px] font-mono uppercase tracking-widest mb-1 ${diff === 'hard' ? 'text-red-400' : diff === 'medium' ? 'text-yellow-400' : 'text-emerald-400'}`}>
                                         {diff} SETTLEMENT
                                      </p>
                                      <h5 className="text-white font-bold">
                                         {diff === 'hard' ? 'Max Throughput' : diff === 'medium' ? 'Standard Load' : 'Safe Mode'}
                                      </h5>
                                   </div>
                                   <div className="text-right">
                                      <p className="text-[10px] text-slate-500 uppercase font-mono">Multiplier</p>
                                      <p className="text-lg font-black text-white">x{diff === 'hard' ? '2.5' : diff === 'medium' ? '1.5' : '1.0'}</p>
                                   </div>
                                </div>
                             </button>
                           ))}
                        </div>
                     </div>
                   </motion.div>
                 )}
               </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
