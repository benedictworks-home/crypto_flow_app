import React, { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { UserProfile } from '@/types';
import { Trophy, Medal, Crown, TrendingUp } from 'lucide-react';
import { motion } from 'motion/react';

export function Leaderboard() {
  const [leaders, setLeaders] = useState<UserProfile[]>([]);

  useEffect(() => {
    const q = query(
      collection(db, 'users'),
      orderBy('totalLevelTokens', 'desc'),
      limit(10)
    );

    const unsub = onSnapshot(q, (snap) => {
      setLeaders(snap.docs.map(doc => doc.data() as UserProfile));
    });

    return () => unsub();
  }, []);

  return (
    <div className="bg-[#111114] border border-white/5 rounded-3xl overflow-hidden shadow-xl">
      <div className="p-6 border-b border-white/5 flex items-center justify-between">
        <h3 className="text-white font-bold flex items-center gap-2">
          <Trophy className="w-5 h-5 text-yellow-500" />
          Protocol Leaderboard
        </h3>
        <span className="text-[10px] text-slate-500 uppercase tracking-widest font-mono font-bold">Top 10 Nodes</span>
      </div>
      <div className="divide-y divide-white/5">
        {leaders.map((user, index) => (
          <motion.div 
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            key={user.uid} 
            className="p-4 flex items-center justify-between hover:bg-white/5 transition-colors group"
          >
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 flex items-center justify-center font-bold text-sm">
                {index === 0 && <Crown className="w-5 h-5 text-yellow-500" />}
                {index === 1 && <Medal className="w-5 h-5 text-slate-400" />}
                {index === 2 && <Medal className="w-5 h-5 text-amber-600" />}
                {index > 2 && <span className="text-slate-500">{index + 1}</span>}
              </div>
              <div>
                <p className="text-white text-sm font-bold truncate max-w-[120px]">
                  {user.displayName || 'Anonymous Node'}
                </p>
                <div className="flex items-center gap-2">
                   <p className="text-[10px] text-slate-500 font-mono">
                    {user.walletAddress ? `${user.walletAddress.slice(0, 6)}...${user.walletAddress.slice(-4)}` : 'No Wallet'}
                   </p>
                   <span className="px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-500 text-[8px] font-bold">LVL {user.level}</span>
                </div>
              </div>
            </div>
            <div className="text-right">
              <p className="text-white font-mono text-xs font-bold group-hover:text-cyan-400 transition-colors">
                {user.totalLevelTokens.toLocaleString()} <span className="text-[10px] text-slate-500 font-normal">FLOW</span>
              </p>
              <div className="flex items-center justify-end gap-1 scale-75 origin-right opacity-60">
                 <TrendingUp className="w-3 h-3 text-emerald-500" />
                 <span className="text-[10px] text-emerald-500 font-bold">+{Math.floor(Math.random() * 50)}%</span>
              </div>
            </div>
          </motion.div>
        ))}
        {leaders.length === 0 && (
          <div className="p-12 text-center text-slate-500 text-xs italic">
            Waiting for nodes to propagate...
          </div>
        )}
      </div>
    </div>
  );
}
