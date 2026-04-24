import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bot, MessageSquare, Terminal, Sparkles, RefreshCw } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { getProtocolAdvice } from '@/services/geminiService';

export function NetworkAssistant() {
  const { profile } = useAuth();
  const [advice, setAdvice] = useState<string>('Initializing neural link...');
  const [loading, setLoading] = useState(false);

  const fetchAdvice = async () => {
    if (!profile) return;
    setLoading(true);
    const text = await getProtocolAdvice(profile);
    setAdvice(text);
    setLoading(false);
  };

  useEffect(() => {
    fetchAdvice();
  }, []);

  return (
    <div className="bg-[#111114] border border-white/5 rounded-3xl p-6 flex flex-col h-full">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-cyan-500/10 flex items-center justify-center text-cyan-500">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-white font-bold text-sm">Protocol Assistant</h3>
            <p className="text-[10px] text-slate-500 font-mono">NEURAL_LINK_v4.2</p>
          </div>
        </div>
        <button 
          onClick={fetchAdvice}
          disabled={loading}
          className="p-2 hover:bg-white/5 rounded-xl transition-colors text-slate-500 hover:text-cyan-500"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="flex-1 bg-black/20 rounded-2xl p-4 border border-white/5 relative overflow-hidden group">
         <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-30 transition-opacity">
            <Terminal className="w-20 h-20" />
         </div>
         
         <AnimatePresence mode="wait">
            <motion.div
              key={advice}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="relative z-10"
            >
              <div className="flex gap-2 mb-3">
                <Sparkles className="w-3 h-3 text-cyan-500 shrink-0" />
                <span className="text-[9px] font-mono text-cyan-500/70 uppercase">Decoded Stream</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed font-medium italic">
                "{advice}"
              </p>
            </motion.div>
         </AnimatePresence>
      </div>

      <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
         <div className="flex items-center gap-1.5">
            <div className={`w-1.5 h-1.5 rounded-full ${loading ? 'bg-yellow-500' : 'bg-emerald-500'} animate-pulse`} />
            <span className="text-[9px] text-slate-500 uppercase font-mono tracking-widest">
              {loading ? 'Processing...' : 'Link Active'}
            </span>
         </div>
         <MessageSquare className="w-3 h-3 text-slate-700" />
      </div>
    </div>
  );
}
