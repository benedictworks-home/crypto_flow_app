import React, { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collectionGroup, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { EarningLog } from '@/types';
import { motion, AnimatePresence } from 'motion/react';
import { Wifi, Trophy, Zap, Coins } from 'lucide-react';

export function GlobalActivityTicker() {
  const [activities, setActivities] = useState<EarningLog[]>([]);

  useEffect(() => {
    const q = query(
      collectionGroup(db, 'history'),
      orderBy('timestamp', 'desc'),
      limit(5)
    );

    const unsub = onSnapshot(q, (snap) => {
      setActivities(snap.docs.map(doc => doc.data() as EarningLog));
    });

    return () => unsub();
  }, []);

  return (
    <div className="bg-cyan-500/10 border-y border-cyan-500/20 py-2 overflow-hidden h-10 flex items-center relative">
      <div className="flex animate-marquee whitespace-nowrap items-center px-4">
        {activities.map((activity, idx) => (
          <div 
            key={`${activity.timestamp}-${idx}`}
            className="inline-flex items-center gap-2 mx-8 text-[10px] font-mono font-bold uppercase"
          >
            <ActivityIcon type={activity.type} />
            <span className="text-cyan-500">Node_{activity.userId.slice(0, 4)}</span>
            <span className="text-white/40">Settled</span>
            <span className="text-white">+{Math.floor(activity.amount)} FLOW</span>
            <span className="w-1 h-1 rounded-full bg-white/20" />
          </div>
        ))}
        {/* Repeat the content for seamless looping */}
        {activities.map((activity, idx) => (
          <div 
            key={`dup-${activity.timestamp}-${idx}`}
            className="inline-flex items-center gap-2 mx-8 text-[10px] font-mono font-bold uppercase"
          >
            <ActivityIcon type={activity.type} />
            <span className="text-cyan-500">Node_{activity.userId.slice(0, 4)}</span>
            <span className="text-white/40">Settled</span>
            <span className="text-white">+{Math.floor(activity.amount)} FLOW</span>
            <span className="w-1 h-1 rounded-full bg-white/20" />
          </div>
        ))}
      </div>
    </div>
  );
}

function ActivityIcon({ type }: { type: EarningLog['type'] }) {
  switch (type) {
    case 'connectivity': return <Wifi className="w-3 h-3 text-cyan-400" />;
    case 'level_reward': return <Trophy className="w-3 h-3 text-yellow-400" />;
    case 'claim': return <Coins className="w-3 h-3 text-emerald-400" />;
    default: return <Zap className="w-3 h-3 text-slate-400" />;
  }
}
