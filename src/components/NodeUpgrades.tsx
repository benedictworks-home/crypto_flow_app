import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { db, handleFirestoreError } from '@/lib/firebase';
import { doc, updateDoc, increment } from 'firebase/firestore';
import { toast } from 'sonner';
import { Cpu, Zap, Signal, Shield, ArrowUpCircle } from 'lucide-react';
import { motion } from 'motion/react';

export function NodeUpgrades() {
  const { profile, user } = useAuth();
  const [isUpgrading, setIsUpgrading] = useState(false);

  const upgradePower = async () => {
    if (!user || !profile) return;
    
    // Cost formula: Level * 200
    const currentPower = profile.miningPower || 1;
    const upgradeLevel = Math.floor(currentPower * 10); // e.g. 1.0 -> 10
    const cost = upgradeLevel * 150;

    if (profile.flowCredits < cost) {
      toast.error("Insufficient Credits", {
        description: `You need ${cost} FLOW Credits to upgrade protocol bandwidth.`
      });
      return;
    }

    setIsUpgrading(true);
    try {
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        flowCredits: increment(-cost),
        miningPower: increment(0.1)
      });
      toast.success("Protocol Upgraded", {
        description: `Bandwidth increased to x${(currentPower + 0.1).toFixed(1)}.`
      });
    } catch (e) {
      handleFirestoreError(e, 'update', `/users/${user.uid}`);
    } finally {
      setIsUpgrading(false);
    }
  };

  const power = (profile?.miningPower || 1).toFixed(1);
  const cost = Math.floor(parseFloat(power) * 10 * 150);

  return (
    <div className="bg-[#111114] border border-white/5 rounded-3xl p-8 h-full flex flex-col justify-between group overflow-hidden relative">
      <div className="absolute -right-8 -top-8 w-32 h-32 bg-cyan-500/5 rounded-full blur-3xl group-hover:bg-cyan-500/10 transition-colors" />
      
      <div>
        <div className="flex items-center gap-3 mb-6">
           <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center">
              <Cpu className="w-5 h-5 text-orange-500" />
           </div>
           <div>
              <h3 className="text-white font-bold text-sm tracking-tight">Mainframe Specs</h3>
              <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">Efficiency Multiplier</p>
           </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8">
           <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
              <p className="text-[10px] text-slate-600 font-mono uppercase mb-2">Efficiency</p>
              <p className="text-2xl font-bold text-white">x{power}</p>
           </div>
           <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
              <p className="text-[10px] text-slate-600 font-mono uppercase mb-2">Architecture</p>
              <p className="text-sm font-bold text-white">GEN-V Edge</p>
           </div>
        </div>

        <div className="space-y-3">
           <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 flex items-center gap-2"><Signal className="w-3 h-3 text-cyan-500" /> Packet Velocity</span>
              <span className="text-white font-mono">OPTIMAL</span>
           </div>
           <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 flex items-center gap-2"><Shield className="w-3 h-3 text-indigo-500" /> Integrity Guard</span>
              <span className="text-white font-mono">ACTIVE</span>
           </div>
        </div>
      </div>

      <div className="mt-8">
         <p className="text-[10px] text-slate-500 mb-2 font-mono text-center uppercase tracking-widest">Next Upgrade: {cost} FLOW</p>
         <button 
           onClick={upgradePower}
           disabled={isUpgrading}
           className="w-full py-4 bg-white text-black font-bold rounded-2xl transition-all hover:bg-orange-500 hover:text-white flex items-center justify-center gap-3 disabled:opacity-50"
         >
            <ArrowUpCircle className="w-5 h-5" />
            UPGRADE PROTOCOL
         </button>
      </div>
    </div>
  );
}
