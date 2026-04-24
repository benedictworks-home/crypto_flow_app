import React, { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collectionGroup, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { EarningLog } from '@/types';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { Clock } from 'lucide-react';

export function ProtocolCharts() {
  const [data, setData] = useState<{ time: string, amount: number }[]>([]);

  useEffect(() => {
    const q = query(
      collectionGroup(db, 'history'),
      orderBy('timestamp', 'desc'),
      limit(20)
    );

    const unsub = onSnapshot(q, (snap) => {
      const logs = snap.docs.map(doc => doc.data() as EarningLog);
      // Group by some interval or just show individual points
      const chartData = logs
        .map(l => ({
          time: new Date(l.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          amount: l.amount,
          rawTime: l.timestamp
        }))
        .sort((a, b) => a.rawTime - b.rawTime);

      setData(chartData);
    });

    return () => unsub();
  }, []);

  return (
    <div className="bg-[#111114] border border-white/5 rounded-3xl p-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-white font-bold text-sm flex items-center gap-2">
          <Clock className="w-4 h-4 text-cyan-500" />
          Token Settlement Velocity
        </h3>
        <span className="text-[10px] text-slate-500 uppercase font-mono tracking-widest">Live Feed</span>
      </div>

      <div className="flex-1 w-full min-h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
            <XAxis 
              dataKey="time" 
              stroke="#ffffff20" 
              fontSize={10} 
              tickLine={false}
              axisLine={false}
            />
            <YAxis 
              stroke="#ffffff20" 
              fontSize={10} 
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `${v}`}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#18181b', 
                border: '1px solid #ffffff10',
                borderRadius: '12px',
                fontSize: '10px'
              }}
              itemStyle={{ color: '#06b6d4' }}
            />
            <Area 
              type="monotone" 
              dataKey="amount" 
              stroke="#06b6d4" 
              fillOpacity={1} 
              fill="url(#colorAmount)" 
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <p className="text-[10px] text-slate-500 mt-4 text-center italic">
        * Real-time settlement values across distributed nodes
      </p>
    </div>
  );
}
