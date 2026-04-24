import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingCart, HardDrive, Cpu, Zap, Check, Lock, AlertCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { db } from '@/lib/firebase';
import { doc, updateDoc, increment, arrayUnion } from 'firebase/firestore';

interface UpgradeItem {
  id: string;
  name: string;
  description: string;
  cost: number;
  powerBoost: number;
  icon: React.ElementType;
}

const UPGRADES: UpgradeItem[] = [
  {
    id: 'relay_v1',
    name: 'Relay Proxy v1',
    description: 'Basic throughput optimization for your node.',
    cost: 1500,
    powerBoost: 0.2,
    icon: HardDrive
  },
  {
    id: 'quantum_chip',
    name: 'Quantum Logic Core',
    description: 'Enable non-linear processing speeds.',
    cost: 5000,
    powerBoost: 0.5,
    icon: Cpu
  },
  {
    id: 'neural_bridge',
    name: 'Neural Synapse Bridge',
    description: 'Direct protocol-to-mind interface for maximum efficiency.',
    cost: 15000,
    powerBoost: 1.0,
    icon: Zap
  }
];

export function Marketplace() {
  const { user, profile } = useAuth();
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const buyUpgrade = async (item: UpgradeItem) => {
    if (!user || !profile) return;
    if (profile.flowCredits < item.cost) {
      setError('Insufficient Flow Credits');
      setTimeout(() => setError(null), 3000);
      return;
    }

    setLoading(item.id);
    try {
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        flowCredits: increment(-item.cost),
        miningPower: increment(item.powerBoost),
        upgrades: arrayUnion(item.id)
      });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(null);
    }
  };

  const isOwned = (itemId: string) => profile?.upgrades?.includes(itemId);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-white font-black text-xl uppercase tracking-tighter">Protocol Upgrades</h3>
          <p className="text-slate-500 text-xs font-mono uppercase tracking-widest">Enhance node through hardware optimization</p>
        </div>
        <div className="flex items-center gap-3 bg-white/5 px-4 py-2 rounded-2xl border border-white/10">
          <div className="text-right">
             <p className="text-[10px] text-slate-500 uppercase font-mono">Available Balance</p>
             <p className="text-sm font-black text-white">{profile?.flowCredits.toLocaleString() ?? 0} FC</p>
          </div>
          <ShoppingCart className="w-4 h-4 text-cyan-500" />
        </div>
      </div>

      <AnimatePresence>
        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-2 text-red-500 text-xs font-bold"
          >
            <AlertCircle className="w-4 h-4" />
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {UPGRADES.map((item) => {
          const owned = isOwned(item.id);
          const Icon = item.icon;
          const canAfford = (profile?.flowCredits ?? 0) >= item.cost;

          return (
            <motion.div 
              key={item.id}
              whileHover={{ scale: 1.02 }}
              className={`group relative bg-[#111114] border rounded-3xl p-6 transition-all ${owned ? 'border-emerald-500/30' : 'border-white/5 hover:border-white/10'}`}
            >
               <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-6 transition-all ${owned ? 'bg-emerald-500/20 text-emerald-500' : 'bg-white/5 text-slate-400 group-hover:text-cyan-500 group-hover:bg-cyan-500/10'}`}>
                  <Icon className="w-6 h-6" />
               </div>

               <div className="mb-6">
                  <h4 className="text-white font-bold mb-1">{item.name}</h4>
                  <p className="text-xs text-slate-500 leading-relaxed">{item.description}</p>
               </div>

               <div className="flex items-center justify-between mb-6 p-3 bg-white/[0.02] rounded-xl border border-white/5">
                  <div>
                    <p className="text-[9px] text-slate-500 uppercase font-mono">Mining Power</p>
                    <p className={`text-sm font-black ${owned ? 'text-emerald-500' : 'text-cyan-500'}`}>+{item.powerBoost * 100}%</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[9px] text-slate-500 uppercase font-mono">Status</p>
                    <p className="text-[10px] font-bold text-white uppercase">{owned ? 'Active' : 'Uninstalled'}</p>
                  </div>
               </div>

               <button
                 disabled={owned || loading === item.id || !canAfford}
                 onClick={() => buyUpgrade(item)}
                 className={`w-full py-4 rounded-2xl font-black text-xs uppercase tracking-tighter transition-all flex items-center justify-center gap-2 ${
                   owned 
                     ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 cursor-default' 
                     : canAfford
                       ? 'bg-white text-black hover:scale-[1.02] active:scale-95'
                       : 'bg-white/5 border border-white/10 text-slate-500 cursor-not-allowed'
                 }`}
               >
                 {loading === item.id ? (
                   <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full" />
                 ) : owned ? (
                   <><Check className="w-4 h-4" /> Hardware Locked</>
                 ) : !canAfford ? (
                   <><Lock className="w-4 h-4" /> {item.cost} FC</>
                 ) : (
                   `Purchase for ${item.cost} FC`
                 )}
               </button>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
