import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  TrendingUp, Zap, LogOut, ChevronRight, Activity, 
  Globe, Trophy, RefreshCw, LogIn, Star, Coins,
  Terminal
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { doc, updateDoc, increment, onSnapshot, addDoc, collection } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { GlobalStats } from '@/types';
import { toast } from 'sonner';

import { Leaderboard } from './Leaderboard';
import { NodeFeed } from './NodeFeed';
import { NodeMap } from './NodeMap';
import { GlobalActivityTicker } from './GlobalActivityTicker';
import { SystemLog } from './SystemLog';
import { NodeUpgrades } from './NodeUpgrades';
import { ArcadeGame } from './ArcadeGame';
import { Marketplace } from './Marketplace';
import { NetworkAssistant } from './NetworkAssistant';

export function UserDashboard() {
  const { profile, user, logout } = useAuth();
  const [stats, setStats] = useState<GlobalStats | null>(null);
  const [view, setView] = useState<'mining' | 'arcade' | 'network' | 'market'>('mining');
  const [isClaiming, setIsClaiming] = useState(false);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'globals', 'stats'), (snap) => {
      if (snap.exists()) setStats(snap.data() as GlobalStats);
    });
    return () => unsub();
  }, []);

  const handleClaim = async () => {
    if (!profile || profile.flowCredits < 100) {
      toast.error("Low Credits", {
        description: "Minimum 100 Flow Credits required to claim."
      });
      return;
    }
    
    setIsClaiming(true);
    try {
      const taxRate = stats?.taxRate || 5;
      const netAmount = profile.flowCredits * (1 - taxRate / 100);
      
      const userRef = doc(db, 'users', user!.uid);
      const statsRef = doc(db, 'globals', 'stats');

      // 1. Reset user credits
      await updateDoc(userRef, { 
        flowCredits: 0,
        totalLevelTokens: increment(Math.floor(netAmount))
      });
      
      // 2. Log history
      await addDoc(collection(db, 'users', user!.uid, 'history'), {
        userId: user!.uid,
        amount: netAmount,
        type: 'claim',
        timestamp: Date.now()
      });

      // 3. Update global stats
      await updateDoc(statsRef, {
        totalTokensIssued: increment(netAmount)
      });

      toast.success(`Settlement Successful!`, {
        description: `Received ${Math.floor(netAmount)} FLOW after ${stats?.taxRate || 5}% tax.`
      });
    } catch (e) {
      console.error("Claiming error:", e);
      toast.error("Settlement Failed", {
        description: "Protocol rejected the transaction."
      });
    } finally {
      setIsClaiming(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#050507]">
      <GlobalActivityTicker />
      
      <header className="px-6 py-6 border-b border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-black/20">
        <div className="flex items-center gap-6">
          <div className="relative group">
            <div className="absolute inset-0 bg-cyan-500 rounded-2xl blur-xl opacity-20 group-hover:opacity-40 transition-opacity" />
            <div className="relative w-16 h-16 rounded-2xl bg-[#111114] border border-white/10 p-4">
              <Activity className="w-full h-full text-cyan-500" />
            </div>
            <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full border-4 border-[#050507] animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-black text-white tracking-tighter uppercase">FLOW_<span className="text-cyan-500">NODE</span></h1>
              <span className="px-2 py-0.5 bg-cyan-500/10 text-cyan-500 text-[10px] font-bold rounded uppercase tracking-widest border border-cyan-500/20">Operational</span>
            </div>
            <p className="text-slate-500 font-mono text-[10px] uppercase tracking-widest mt-1">
              Active Session: {user?.uid.slice(0, 16)}...
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 bg-white/[0.02] p-1.5 rounded-2xl border border-white/5">
          <button 
            onClick={() => setView('mining')}
            className={`px-6 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${view === 'mining' ? 'bg-cyan-500 text-black shadow-lg shadow-cyan-500/20' : 'text-slate-500 hover:text-white'}`}
          >
            Protocol
          </button>
          <button 
            onClick={() => setView('arcade')}
            className={`px-6 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${view === 'arcade' ? 'bg-cyan-500 text-black shadow-lg shadow-cyan-500/20' : 'text-slate-500 hover:text-white'}`}
          >
            Arcade
          </button>
          <button 
            onClick={() => setView('market')}
            className={`px-6 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${view === 'market' ? 'bg-cyan-500 text-black shadow-lg shadow-cyan-500/20' : 'text-slate-500 hover:text-white'}`}
          >
            Market
          </button>
          <button 
            onClick={() => setView('network')}
            className={`px-6 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${view === 'network' ? 'bg-cyan-500 text-black shadow-lg shadow-cyan-500/20' : 'text-slate-500 hover:text-white'}`}
          >
            Network
          </button>
        </div>
      </header>

      <main className="flex-1 p-6 max-w-[1600px] mx-auto w-full">
        <AnimatePresence mode="wait">
          {view === 'mining' && (
            <motion.div 
              key="mining-view"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-12 gap-8"
            >
              <div className="col-span-12 grid grid-cols-1 md:grid-cols-4 gap-6">
                 <div className="bg-[#111114] border border-white/5 p-6 rounded-3xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                       <Zap className="w-12 h-12 text-cyan-500" />
                    </div>
                    <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest mb-1">Unsettled Credits</p>
                    <div className="flex items-baseline gap-2">
                       <h3 className="text-3xl font-black text-white">{Math.floor(profile?.flowCredits || 0)}</h3>
                       <span className="text-[10px] text-cyan-500 font-bold uppercase">FC</span>
                    </div>
                 </div>
                 <div className="bg-[#111114] border border-white/5 p-6 rounded-3xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                       <Globe className="w-12 h-12 text-indigo-500" />
                    </div>
                    <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest mb-1">Network Level</p>
                    <div className="flex items-baseline gap-2">
                       <h3 className="text-3xl font-black text-white">{profile?.level || 1}</h3>
                       <span className="text-[10px] text-indigo-500 font-bold uppercase">LVL</span>
                    </div>
                 </div>
                 <div className="bg-[#111114] border border-white/5 p-6 rounded-3xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                       <Trophy className="w-12 h-12 text-yellow-500" />
                    </div>
                    <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest mb-1">Protocol Tier</p>
                    <div className="flex items-baseline gap-2">
                       <h3 className="text-3xl font-black text-white">ALPHA</h3>
                    </div>
                 </div>
                 <div className="bg-cyan-500 p-6 rounded-3xl flex flex-col justify-between items-start text-black">
                    <div>
                       <p className="text-[10px] font-black uppercase tracking-widest mb-1 opacity-60">Ready to Settle</p>
                       <h3 className="text-2xl font-black">{Math.floor((profile?.flowCredits || 0) * (1 - (stats?.taxRate || 5) / 100))} <span className="text-sm">FLOW</span></h3>
                    </div>
                    <button 
                      onClick={handleClaim}
                      disabled={isClaiming || (profile?.flowCredits || 0) < 100}
                      className="w-full mt-4 py-2.5 bg-black text-cyan-400 font-black rounded-2xl text-[10px] uppercase tracking-tighter disabled:opacity-50 hover:bg-black/80 transition-all flex items-center justify-center gap-2"
                    >
                      {isClaiming ? <RefreshCw className="w-4 h-4 animate-spin" /> : <ChevronRight className="w-4 h-4" />}
                      Finalize Transaction
                    </button>
                 </div>
              </div>

              <div className="col-span-12 lg:col-span-8 flex flex-col gap-8">
                 <div className="flex-1 min-h-[400px]">
                    <NodeMap />
                 </div>
                 <div className="h-[250px]">
                    <SystemLog />
                 </div>
              </div>

              <div className="col-span-12 lg:col-span-4 flex flex-col gap-8">
                 <div className="flex-1">
                    <NetworkAssistant />
                 </div>
                 <div className="flex-1">
                    <NodeUpgrades />
                 </div>
                 <div className="bg-[#111114] border border-white/5 rounded-3xl p-8">
                    <h3 className="text-white font-bold text-sm mb-6">Settlement Terminal</h3>
                    <div className="space-y-4">
                       <div className="flex justify-between items-center py-3 border-b border-white/5">
                          <span className="text-xs text-slate-500">Gas Price</span>
                          <span className="text-xs text-emerald-400 font-mono">24 Gwei</span>
                       </div>
                       <div className="flex justify-between items-center py-3 border-b border-white/5">
                          <span className="text-xs text-slate-500">Protocol Fee</span>
                          <span className="text-xs text-indigo-400 font-mono">{stats?.taxRate || 5}%</span>
                       </div>
                       <div className="flex justify-between items-center py-3">
                          <span className="text-xs text-slate-500">Est. Arrival</span>
                          <span className="text-xs text-white font-mono">~3 Blocks</span>
                       </div>
                    </div>
                    <p className="mt-8 text-[9px] text-slate-600 leading-relaxed font-mono uppercase tracking-tight italic">
                       * Transactions are processed via edge routing to minimize latency and gas costs. Minimum settlement: 100 FC.
                    </p>
                 </div>
              </div>
            </motion.div>
          )}

          {view === 'arcade' && (
            <motion.div 
               key="arcade-view"
               initial={{ opacity: 0, scale: 0.95 }}
               animate={{ opacity: 1, scale: 1 }}
               exit={{ opacity: 0, scale: 1.05 }}
               className="h-[750px]"
            >
               <ArcadeGame />
            </motion.div>
          )}

          {view === 'market' && (
            <motion.div 
               key="market-view"
               initial={{ opacity: 0, x: 20 }}
               animate={{ opacity: 1, x: 0 }}
               exit={{ opacity: 0, x: -20 }}
               className="h-full"
            >
               <Marketplace />
            </motion.div>
          )}

          {view === 'network' && (
            <motion.div 
               key="network-view"
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0, y: -20 }}
               className="grid grid-cols-12 gap-8 h-[800px]"
            >
              <div className="col-span-12 lg:col-span-8 h-full">
                 <NodeFeed />
              </div>
              <div className="col-span-12 lg:col-span-4 h-full">
                 <Leaderboard />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="p-6 border-t border-white/5 flex items-center justify-between mt-auto">
         <div className="flex items-center gap-4 text-[10px] font-mono text-slate-500 uppercase tracking-widest">
            <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Mainnet Connected</span>
            <span className="hidden md:inline">|</span>
            <span className="hidden md:inline">Protocol Version: 0.8.2-beta</span>
         </div>
         <div className="flex items-center gap-6">
            <a href="#" className="text-[10px] text-slate-500 hover:text-cyan-500 font-bold uppercase transition-colors">Audit Report</a>
            <a href="#" className="text-[10px] text-slate-500 hover:text-cyan-500 font-bold uppercase transition-colors">Documentation</a>
            {user && (
              <button 
                onClick={() => logout()}
                className="flex items-center gap-2 text-[10px] text-red-500/60 hover:text-red-500 font-bold uppercase transition-colors"
                id="logout-btn"
              >
                <LogOut className="w-3 h-3" />
                Disconnect Node
              </button>
            )}
         </div>
      </footer>
    </div>
  );
}
