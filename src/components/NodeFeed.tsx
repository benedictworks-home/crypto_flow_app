import React, { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collectionGroup, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { EarningLog } from '@/types';
import { Activity, Zap, Award, Coins } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export function NodeFeed() {
  const [activities, setActivities] = useState<EarningLog[]>([]);

  useEffect(() => {
    // collectionGroup searches all subcollections named 'history'
    const q = query(
      collectionGroup(db, 'history'),
      orderBy('timestamp', 'desc'),
      limit(15)
    );

    const unsub = onSnapshot(q, (snap) => {
      setActivities(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as EarningLog & { id: string })));
    });

    return () => unsub();
  }, []);

  return (
    <div className="bg-[#111114] border border-white/5 rounded-3xl overflow-hidden shadow-xl h-full flex flex-col">
      <div className="p-6 border-b border-white/5 flex items-center justify-between">
        <h3 className="text-white font-bold flex items-center gap-2">
          <Activity className="w-5 h-5 text-emerald-500" />
          Node Activity Feed
        </h3>
        <div className="flex items-center gap-2">
           <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
           <span className="text-[10px] text-slate-500 uppercase tracking-widest font-mono font-bold">Live</span>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <AnimatePresence mode="popLayout">
          {activities.map((act) => (
            <motion.div 
              layout
              initial={{ opacity: 0, scale: 0.9, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -10 }}
              key={(act as any).id} 
              className="flex gap-3 bg-white/5 p-3 rounded-2xl border border-white/5"
            >
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center flex-shrink-0 text-emerald-500">
                {act.type === 'claim' ? <Coins className="w-4 h-4" /> : 
                 act.type === 'level' ? <Award className="w-4 h-4 text-purple-500" /> : 
                 <Zap className="w-4 h-4 text-cyan-500" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start">
                   <p className="text-white text-xs font-bold truncate pr-2">
                     {act.userId.slice(0, 8)}... Settled
                   </p>
                   <span className="text-[8px] text-slate-500 font-mono flex-shrink-0">
                     {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                   </span>
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5">
                   {act.type === 'claim' ? `Claimed ${Math.floor(act.amount)} FLOW to L2 Wallet` : 
                    act.type === 'level' ? `Reached new network tier` : 
                    `Processed connectivity heartbeat`}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {activities.length === 0 && (
          <div className="h-full flex items-center justify-center text-slate-500 text-xs italic">
            Scanning for network events...
          </div>
        )}
      </div>
    </div>
  );
}
