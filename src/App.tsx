import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { UserDashboard } from './components/UserDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { ConnectivityMiner } from './components/ConnectivityMiner';
import { LogIn, Activity, ShieldCheck, Globe, Zap, Cpu, LogOut } from 'lucide-react';
import { motion } from 'motion/react';
import { Toaster } from 'sonner';

function AppContent() {
  const { user, profile, loading, login, logout } = useAuth();
  const [view, setView] = useState<'user' | 'admin'>('user');

  useEffect(() => {
    // Detect Telegram environment
    const isTelegram = window.hasOwnProperty('Telegram');
    if (isTelegram) {
      document.body.classList.add('telegram-tma');
      // @ts-ignore
      window.Telegram?.WebApp?.expand?.();
      // @ts-ignore
      window.Telegram?.WebApp?.ready?.();
    }
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <motion.div 
          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-orange-500"
        >
          <Activity className="w-12 h-12" />
        </motion.div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#050505] flex flex-col items-center justify-center p-6 overflow-hidden relative">
        {/* Background blobs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-orange-600/10 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-600/10 blur-[120px] rounded-full pointer-events-none" />

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full text-center z-10"
        >
          <div className="mb-8 inline-flex items-center justify-center w-20 h-20 bg-orange-500/10 border border-orange-500/20 rounded-3xl backdrop-blur-md">
            <Zap className="w-10 h-10 text-orange-500 fill-orange-500" />
          </div>
          <h1 className="text-5xl font-black tracking-tightest mb-4 bg-gradient-to-b from-white to-white/40 bg-clip-text text-transparent">
            CRYPTOFLOW
          </h1>
          <p className="text-white/40 text-sm mb-8 leading-relaxed">
            The next generation of Connectivity Mining. 
            Earn tokens simply by maintaining a stable internet connection.
          </p>

          <button 
            onClick={login}
            className="w-full group relative flex items-center justify-center gap-3 py-4 bg-white text-black font-bold rounded-2xl overflow-hidden active:scale-[0.98] transition-all"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-yellow-500 opacity-0 group-hover:opacity-10 transition-opacity" />
            <LogIn className="w-5 h-5" />
            START MINING NOW
          </button>

          <div className="mt-12 grid grid-cols-3 gap-8">
            <Feature icon={<Globe className="w-4 h-4" />} label="Global Nodes" />
            <Feature icon={<Cpu className="w-4 h-4" />} label="Proof of Life" />
            <Feature icon={<ShieldCheck className="w-4 h-4" />} label="Web3 Secure" />
          </div>
        </motion.div>

        <footer className="absolute bottom-8 text-[10px] text-white/20 font-mono tracking-widest uppercase">
          v1.0.4 // protocol-active
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090B] p-6 flex flex-col gap-4 font-sans text-slate-200">
      <ConnectivityMiner />
      
      <header className="flex justify-between items-center bg-[#18181B]/50 border border-white/10 rounded-2xl px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            CryptoFlow <span className="text-cyan-500 text-sm font-mono align-top ml-1">P2E v1.0</span>
          </h1>
        </div>

        <div className="flex items-center gap-4">
          <div className="px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center gap-2">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
            <span className="text-xs font-medium text-emerald-400">Network Connected</span>
          </div>

          {profile?.isAdmin && (
            <div className="flex p-1 bg-white/5 rounded-xl border border-white/10">
              <button 
                onClick={() => setView('user')}
                className={`px-4 py-2 text-[10px] font-bold rounded-lg transition-all ${view === 'user' ? 'bg-cyan-600 text-white shadow-lg' : 'text-white/40 hover:text-white'}`}
              >
                USER HUB
              </button>
              <button 
                onClick={() => setView('admin')}
                className={`px-4 py-2 text-[10px] font-bold rounded-lg transition-all ${view === 'admin' ? 'bg-indigo-600 text-white shadow-lg' : 'text-white/40 hover:text-white'}`}
              >
                ADMIN CORE
              </button>
            </div>
          )}
          
          <button 
            onClick={logout}
            className="p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-red-500/10 hover:border-red-500/20 group transition-all"
            title="Disconnect"
          >
            <LogOut className="w-4 h-4 text-white/40 group-hover:text-red-500" />
          </button>
        </div>
      </header>

      <main className="flex-grow max-w-7xl mx-auto w-full">
        <motion.div
          key={view}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="h-full"
        >
          {view === 'user' ? <UserDashboard /> : <AdminDashboard />}
        </motion.div>
      </main>

      <footer className="flex justify-between items-center text-[10px] text-slate-500 px-2 mt-4">
        <div className="flex gap-4">
          <span>CONTRACT: 0x4f2...9d10</span>
          <span>GAS: 12 Gwei</span>
        </div>
        <div>
          POWERED BY ETHERS.JS & FIREBASE REALTIME DB
        </div>
      </footer>
    </div>
  );
}

function Feature({ icon, label }: { icon: React.ReactNode, label: string }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="text-white/20 p-2 border border-white/5 rounded-lg">{icon}</div>
      <span className="text-[9px] uppercase tracking-widest text-white/20 font-bold">{label}</span>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Toaster position="top-right" theme="dark" closeButton />
      <AppContent />
    </AuthProvider>
  );
}
