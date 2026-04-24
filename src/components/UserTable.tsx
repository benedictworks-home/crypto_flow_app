import React, { useState, useEffect, useMemo } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, orderBy, limit, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { UserProfile } from '@/types';
import { User, Shield, ShieldAlert, Search, ChevronUp, ChevronDown, Mail } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type SortKey = 'displayName' | 'uid' | 'email' | 'flowCredits' | 'isAdmin' | 'level';
type SortOrder = 'asc' | 'desc';

export function UserTable() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('flowCredits');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  useEffect(() => {
    // We fetch a larger limit to allow meaningful client-side sorting/filtering
    const q = query(
      collection(db, 'users'),
      limit(200)
    );

    const unsub = onSnapshot(q, (snap) => {
      setUsers(snap.docs.map(d => ({ ...d.data() as UserProfile, uid: d.id })));
    });

    return () => unsub();
  }, []);

  const toggleAdmin = async (user: UserProfile) => {
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        isAdmin: !user.isAdmin
      });
    } catch (e) {
      console.error("Failed to toggle admin status", e);
    }
  };

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortOrder('desc');
    }
  };

  const filteredAndSortedUsers = useMemo(() => {
    let result = users.filter(u => 
      u.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) || 
      u.uid.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    result.sort((a, b) => {
      const aValue = a[sortKey] ?? '';
      const bValue = b[sortKey] ?? '';

      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [users, searchTerm, sortKey, sortOrder]);

  const SortIndicator = ({ column }: { column: SortKey }) => {
    if (sortKey !== column) return null;
    return sortOrder === 'asc' ? <ChevronUp className="w-3 h-3 inline ml-1" /> : <ChevronDown className="w-3 h-3 inline ml-1" />;
  };

  return (
    <div className="bg-[#111114] border border-white/5 rounded-3xl overflow-hidden flex flex-col h-[700px]">
      <div className="p-6 border-b border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
           <h3 className="text-white font-bold text-sm">Node Registry</h3>
           <span className="px-2 py-0.5 bg-white/5 text-slate-500 text-[10px] rounded-full font-mono">
              {filteredAndSortedUsers.length} of {users.length} Nodes
           </span>
        </div>
        <div className="w-full md:max-w-xs relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input 
            type="text" 
            placeholder="Search by name, ID, or email..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-xs text-white focus:border-cyan-500/50 outline-none transition-all placeholder:text-slate-600"
          />
        </div>
      </div>

      <div className="flex-1 overflow-auto custom-scrollbar">
        <table className="w-full text-left border-collapse">
          <thead className="bg-[#18181b] sticky top-0 z-10 text-[10px] text-slate-500 font-mono uppercase tracking-widest border-b border-white/5">
            <tr>
              <th className="px-6 py-4 font-bold cursor-pointer hover:text-white transition-colors" onClick={() => handleSort('displayName')}>
                Node Identification <SortIndicator column="displayName" />
              </th>
              <th className="px-6 py-4 font-bold cursor-pointer hover:text-white transition-colors" onClick={() => handleSort('email')}>
                Communication <SortIndicator column="email" />
              </th>
              <th className="px-6 py-4 font-bold cursor-pointer hover:text-white transition-colors text-right" onClick={() => handleSort('flowCredits')}>
                Credit Balance <SortIndicator column="flowCredits" />
              </th>
              <th className="px-6 py-4 font-bold cursor-pointer hover:text-white transition-colors text-right" onClick={() => handleSort('level')}>
                Rank <SortIndicator column="level" />
              </th>
              <th className="px-6 py-4 font-bold cursor-pointer hover:text-white transition-colors text-right" onClick={() => handleSort('isAdmin')}>
                Privileges <SortIndicator column="isAdmin" />
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            <AnimatePresence mode="popLayout">
              {filteredAndSortedUsers.map((user) => (
                <motion.tr 
                  layout
                  key={user.uid} 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="hover:bg-cyan-500/[0.02] transition-colors group"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                       <div className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center text-slate-500 group-hover:bg-cyan-500/10 group-hover:text-cyan-500 transition-all">
                          <User className="w-4 h-4" />
                       </div>
                       <div className="min-w-0">
                          <p className="text-white text-xs font-bold truncate max-w-[150px]">
                            {user.displayName || 'Anonymous Node'}
                          </p>
                          <p className="text-[10px] text-slate-600 font-mono tracking-tighter truncate max-w-[100px]">UID: {user.uid}</p>
                       </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-slate-400 group-hover:text-slate-200 transition-colors">
                      <Mail className="w-3 h-3 opacity-50" />
                      <span className="text-[10px] font-mono break-all max-w-[150px] truncate">
                        {user.email || 'N/A'}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                     <div className="flex flex-col items-end">
                        <span className="text-white text-xs font-bold font-mono">
                          {user.flowCredits.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
                        </span>
                        <span className="text-[10px] text-cyan-500/50 font-bold tracking-tighter">FLOW CREDITS</span>
                     </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${user.level > 10 ? 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400' : 'bg-slate-500/10 border-white/5 text-slate-500'}`}>
                      LVL {user.level}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                     <div className="flex items-center justify-end gap-2">
                        <span className={`text-[9px] font-mono font-bold uppercase transition-colors ${user.isAdmin ? 'text-cyan-500' : 'text-slate-600'}`}>
                          {user.isAdmin ? 'Privileged' : 'Standard'}
                        </span>
                        <button 
                          onClick={() => toggleAdmin(user)}
                          className={`w-10 h-6 rounded-full relative transition-all duration-300 flex items-center px-1 border ${user.isAdmin ? 'bg-cyan-500 border-cyan-400' : 'bg-white/5 border-white/10'}`}
                        >
                           <motion.div 
                             animate={{ x: user.isAdmin ? 16 : 0 }}
                             className={`w-4 h-4 rounded-full shadow-sm ${user.isAdmin ? 'bg-white' : 'bg-slate-600'}`}
                           />
                        </button>
                     </div>
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>

        {filteredAndSortedUsers.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full py-20 text-slate-600">
             <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
                <Search className="w-6 h-6 opacity-20" />
             </div>
             <p className="text-xs uppercase font-mono tracking-widest">No matching nodes found</p>
          </div>
        )}
      </div>
    </div>
  );
}

