import React, { useMemo } from 'react';
import { motion } from 'motion/react';

export function NodeMap() {
  // Generate random node positions
  const nodes = useMemo(() => {
    return Array.from({ length: 40 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 4 + 2,
      active: Math.random() > 0.3
    }));
  }, []);

  return (
    <div className="bg-[#111114] border border-white/5 rounded-3xl p-8 relative overflow-hidden h-full flex flex-col">
      <div className="absolute top-0 right-0 p-8 flex items-center gap-2">
         <div className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse" />
         <span className="text-[10px] text-slate-500 uppercase font-mono tracking-widest font-bold">Active Grid</span>
      </div>
      
      <h3 className="text-white font-bold text-sm mb-4">Edge Node Distribution</h3>
      
      <div className="flex-1 relative bg-black/40 rounded-2xl border border-white/5 overflow-hidden">
        {/* World map outline (Simplified) */}
        <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full opacity-10 pointer-events-none">
          <path d="M10,40 Q30,20 50,40 T90,40" stroke="white" fill="transparent" strokeWidth="0.5" />
          <path d="M15,60 Q35,80 55,60 T95,60" stroke="white" fill="transparent" strokeWidth="0.5" />
        </svg>

        {nodes.map((node) => (
          <motion.div
            key={node.id}
            initial={{ opacity: 0 }}
            animate={{ 
              opacity: node.active ? [0.4, 0.8, 0.4] : 0.1,
              scale: node.active ? [1, 1.2, 1] : 1
            }}
            transition={{ 
              duration: 2 + Math.random() * 2, 
              repeat: Infinity,
              delay: Math.random() * 2
            }}
            style={{
              position: 'absolute',
              left: `${node.x}%`,
              top: `${node.y}%`,
              width: `${node.size}px`,
              height: `${node.size}px`,
              backgroundColor: node.active ? '#06b6d4' : '#ffffff20',
              borderRadius: '50%',
              boxShadow: node.active ? '0 0 10px #06b6d4' : 'none'
            }}
          />
        ))}

        {/* Scanning line */}
        <motion.div 
          animate={{ top: ['0%', '100%', '0%'] }}
          transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
          className="absolute left-0 right-0 h-[1px] bg-cyan-500/20 z-10"
        />

        {/* Mesh Lines */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20">
           {nodes.slice(0, 15).map((node, i) => {
             const next = nodes[(i + 1) % 15];
             if (!node.active || !next.active) return null;
             return (
               <line 
                 key={i}
                 x1={`${node.x}%`} y1={`${node.y}%`}
                 x2={`${next.x}%`} y2={`${next.y}%`}
                 stroke="#06b6d4"
                 strokeWidth="0.2"
               />
             );
           })}
        </svg>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-4">
        <div className="text-center">
          <p className="text-[10px] text-slate-500 font-bold mb-1">NODES</p>
          <p className="text-white font-mono font-bold">4,281</p>
        </div>
        <div className="text-center">
          <p className="text-[10px] text-slate-500 font-bold mb-1">UPTIME</p>
          <p className="text-emerald-400 font-mono font-bold">99.9%</p>
        </div>
        <div className="text-center">
          <p className="text-[10px] text-slate-500 font-bold mb-1">REGION</p>
          <p className="text-white font-mono font-bold">EU-W2</p>
        </div>
      </div>
    </div>
  );
}
