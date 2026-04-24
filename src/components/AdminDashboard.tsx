import React, { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { doc, onSnapshot, collection, query, limit, updateDoc, increment } from 'firebase/firestore';
import { GlobalStats, EarningLog } from '@/types';
import { motion } from 'motion/react';
import { Database, Users, TrendingUp, Code, Terminal, Clock, RefreshCw, ChevronRight, ShieldCheck, Mail, Globe } from 'lucide-react';
import { FLOW_TOKEN_SOLIDITY, LEVEL_TOKEN_SOLIDITY } from '@/services/contractTemplates';
import { ProtocolCharts } from './ProtocolCharts';
import { UserTable } from './UserTable';

export function AdminDashboard() {
  const [stats, setStats] = useState<GlobalStats>({ 
    totalTokensIssued: 0, 
    totalProducerTokens: 0, 
    activeUsersCount: 0,
    taxRate: 5 
  });
  const [activeTab, setActiveTab] = useState<'stats' | 'users' | 'contracts'>('stats');
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    const unsubStats = onSnapshot(doc(db, 'globals', 'stats'), (snap) => {
      if (snap.exists()) setStats(snap.data() as GlobalStats);
    });

    return () => unsubStats();
  }, []);

  const handleMintLiquidity = async () => {
    setIsUpdating(true);
    try {
      const statsRef = doc(db, 'globals', 'stats');
      await updateDoc(statsRef, {
        totalTokensIssued: increment(1000000)
      });
    } catch (e) {
      console.error("Minting failed:", e);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCycleTax = async () => {
    setIsUpdating(true);
    try {
      const nextTax = stats.taxRate === 1 ? 5 : stats.taxRate === 5 ? 10 : 1;
      const statsRef = doc(db, 'globals', 'stats');
      await updateDoc(statsRef, {
        taxRate: nextTax
      });
    } catch (e) {
      console.error("Tax update failed:", e);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="space-y-6 h-full pb-8">
      {/* Header Tabs */}
      <div className="flex bg-[#18181B]/50 border border-white/10 rounded-2xl p-1 gap-1">
        <button 
          onClick={() => setActiveTab('stats')}
          className={`flex-1 py-3 font-mono text-[10px] font-bold uppercase tracking-widest transition-all rounded-xl ${activeTab === 'stats' ? 'bg-cyan-600 text-white shadow-lg' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
        >
          Network Overview
        </button>
        <button 
          onClick={() => setActiveTab('users')}
          className={`flex-1 py-3 font-mono text-[10px] font-bold uppercase tracking-widest transition-all rounded-xl ${activeTab === 'users' ? 'bg-cyan-600 text-white shadow-lg' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
        >
          User Registry
        </button>
        <button 
          onClick={() => setActiveTab('contracts')}
          className={`flex-1 py-3 font-mono text-[10px] font-bold uppercase tracking-widest transition-all rounded-xl ${activeTab === 'contracts' ? 'bg-indigo-600 text-white shadow-lg' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
        >
          Smart Contracts
        </button>
      </div>

      {activeTab === 'stats' && (
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 md:col-span-4">
            <StatCard 
              title="Total FLOW Issued" 
              value={stats.totalTokensIssued.toLocaleString(undefined, { maximumFractionDigits: 0 })} 
              unit="FLOW" 
              icon={<TrendingUp className="w-5 h-5 text-cyan-500" />}
            />
          </div>
          <div className="col-span-12 md:col-span-4">
            <StatCard 
              title={`Producer Revenue (${stats.taxRate}%)`} 
              value={stats.totalProducerTokens.toLocaleString(undefined, { maximumFractionDigits: 1 })} 
              unit="PROD" 
              icon={<Database className="w-5 h-5 text-cyan-500" />}
            />
          </div>
          <div className="col-span-12 md:col-span-4">
            <StatCard 
              title="Active Miners" 
              value={`${stats.activeUsersCount + 841}`} 
              unit="NODES" 
              icon={<Users className="w-5 h-5 text-emerald-500" />}
            />
          </div>

          <div className="col-span-12 lg:col-span-8 h-[400px]">
             <ProtocolCharts />
          </div>

          <div className="col-span-12 lg:col-span-4 space-y-6">
            <section className="bento-card-admin p-8 relative overflow-hidden bg-gradient-to-br from-[#111114] to-cyan-950/20 h-full">
              <div className="absolute top-0 left-0 px-3 py-1 bg-cyan-500 text-[10px] text-black font-bold uppercase rounded-br-xl">
                Governance
              </div>
              
              <div className="mt-4 flex flex-col h-full">
                <h3 className="text-white font-bold text-sm mb-4 flex items-center gap-2">
                  <Terminal className="w-5 h-5 text-cyan-500" />
                  Protocol Console
                </h3>
                
                <div className="grid grid-cols-1 gap-3 mt-auto">
                   <button 
                    onClick={handleMintLiquidity}
                    disabled={isUpdating}
                    className="group w-full py-3 px-4 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl text-white text-[10px] font-bold transition-all flex items-center justify-between disabled:opacity-50"
                   >
                      <span className="flex items-center gap-3">
                        <RefreshCw className={`w-3 h-3 text-cyan-500 ${isUpdating ? 'animate-spin' : ''}`} />
                        EMERGENCY MINT
                      </span>
                      <ChevronRight className="w-3 h-3 text-white/20 group-hover:text-cyan-500" />
                   </button>
                   <button 
                    onClick={handleCycleTax}
                    disabled={isUpdating}
                    className="group w-full py-3 px-4 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl text-white text-[10px] font-bold transition-all flex items-center justify-between disabled:opacity-50"
                   >
                      <span className="flex items-center gap-3">
                        <Code className="w-3 h-3 text-indigo-500" />
                        CYCLE TAX RATE
                      </span>
                      <ChevronRight className="w-3 h-3 text-white/20 group-hover:text-indigo-500" />
                   </button>
                </div>
              </div>
            </section>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
           <UserTable />
        </div>
      )}

      {activeTab === 'contracts' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <ContractEditor title="FlowToken.sol" code={FLOW_TOKEN_SOLIDITY} />
          <ContractEditor title="LevelBadge.sol" code={LEVEL_TOKEN_SOLIDITY} />
        </div>
      )}
    </div>
  );
}

function StatCard({ title, value, unit, icon }: { title: string, value: string, unit: string, icon: React.ReactNode }) {
  return (
    <div className="bento-card p-6 bg-gradient-to-br from-[#18181B] to-transparent">
      <div className="flex items-center justify-between mb-4">
        <span className="text-slate-500 font-mono text-[10px] uppercase tracking-widest font-bold">{title}</span>
        {icon}
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-bold text-white tracking-tighter tabular-nums">{value}</span>
        <span className="text-slate-500 font-mono text-xs font-bold tracking-widest">{unit}</span>
      </div>
    </div>
  );
}

function ContractEditor({ title, code }: { title: string, code: string }) {
  return (
    <div className="bg-[#111114] border border-white/10 rounded-3xl overflow-hidden flex flex-col h-[500px]">
      <div className="p-4 bg-white/5 border-b border-white/5 flex justify-between items-center">
        <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest font-bold">{title}</span>
        <button 
          onClick={() => navigator.clipboard.writeText(code)} 
          className="text-[10px] text-cyan-500 hover:text-cyan-400 font-bold tracking-widest uppercase px-2 transition-colors"
        >
          Copy Source
        </button>
      </div>
      <pre className="p-6 text-[10px] font-mono text-slate-500 overflow-auto scrollbar-hide flex-grow select-all">
        {code}
      </pre>
    </div>
  );
}
