import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Terminal } from 'lucide-react';

export function SystemLog() {
  const { profile } = useAuth();
  const [logs, setLogs] = useState<string[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const messages = [
      'Initializing edge node protocol...',
      'Connecting to FLOW mainnet...',
      'Verifying packet integrity...',
      'Identity confirmed via session token.',
      'Mining cycle started: GEN-V CORE.',
      'Global mesh network status: 4,281 NODES ACTIVE.',
      'Listening for settlement events...',
    ];

    setLogs(messages);

    const interval = setInterval(() => {
      const activities = [
        'Packet processed at EU-W2 region.',
        'Connectivity pulse emitted (lat: 28ms).',
        'Reward verification successful.',
        'Settlement velocity: 1.4 TPS.',
        'Node level sync in progress...',
        'Entropy check: STABLE.',
      ];
      const randomMsg = activities[Math.floor(Math.random() * activities.length)];
      setLogs(prev => [...prev.slice(-15), `[${new Date().toLocaleTimeString()}] ${randomMsg}`]);
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="bg-black/80 backdrop-blur-xl border border-white/5 rounded-3xl p-6 h-full flex flex-col font-mono">
       <div className="flex items-center justify-between mb-4">
          <h3 className="text-[10px] text-slate-500 font-bold uppercase tracking-widest flex items-center gap-2">
            <Terminal className="w-3 h-3 text-cyan-500" />
            STDOUT Console
          </h3>
          <div className="flex gap-1">
             <div className="w-1.5 h-1.5 rounded-full bg-red-500/20" />
             <div className="w-1.5 h-1.5 rounded-full bg-yellow-500/20" />
             <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/20" />
          </div>
       </div>

       <div 
        ref={scrollRef}
        className="flex-1 overflow-auto text-[10px] space-y-1.5 text-cyan-400/60 custom-scrollbar"
       >
          {logs.map((log, i) => (
            <div key={i} className="flex gap-2">
               <span className="text-white/20 select-none">{(i + 1).toString().padStart(3, '0')}</span>
               <span>{log}</span>
            </div>
          ))}
          <div className="flex gap-2">
             <span className="text-white/20 select-none">{(logs.length + 1).toString().padStart(3, '0')}</span>
             <span className="animate-pulse">_</span>
          </div>
       </div>
    </div>
  );
}
