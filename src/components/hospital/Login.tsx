import React, { useState } from 'react';
import { useGlobalContext } from '../../context/GlobalContext';
import { Lock, User } from 'lucide-react';

export const Login = () => {
  const { setLoggedInStaff, staff } = useGlobalContext();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== 'pass123') {
      setError('Invalid password. Use "pass123".');
      return;
    }
    
    const foundStaff = staff.find(s => s.username === username);
    
    if (foundStaff) {
      setLoggedInStaff(foundStaff);
    } else {
      setError('Invalid username. Check demo accounts.');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-12 bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
      <div className="text-center mb-8">
        <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <Lock size={24} />
        </div>
        <h2 className="text-2xl font-bold text-slate-800">Staff Portal</h2>
        <p className="text-slate-500 mt-2">Sign in to access hospital systems</p>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-6 border border-red-100 text-center">
          {error}
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Username</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <User size={18} className="text-slate-400" />
            </div>
            <input 
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all" 
              placeholder="e.g. doc1" 
              value={username} 
              onChange={e => setUsername(e.target.value)} 
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Lock size={18} className="text-slate-400" />
            </div>
            <input 
              type="password"
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all" 
              placeholder="••••••••" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
            />
          </div>
        </div>
        <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 rounded-xl transition-colors mt-2">
          Sign In
        </button>
      </form>

      <div className="mt-8 pt-6 border-t border-slate-100">
        <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Demo Credentials</h4>
        <ul className="text-sm text-slate-600 space-y-2">
          <li className="flex justify-between"><span>Doctors:</span> <code className="bg-slate-100 px-2 py-0.5 rounded">doc1</code> to <code className="bg-slate-100 px-2 py-0.5 rounded">doc4</code></li>
          <li className="flex justify-between"><span>Reception:</span> <code className="bg-slate-100 px-2 py-0.5 rounded">rec1</code></li>
          <li className="flex justify-between"><span>Lab Tech:</span> <code className="bg-slate-100 px-2 py-0.5 rounded">lab1</code></li>
          <li className="flex justify-between"><span>Pharmacy:</span> <code className="bg-slate-100 px-2 py-0.5 rounded">pharm1</code></li>
        </ul>
        <p className="text-xs text-slate-400 mt-4 text-center">Password for all: <strong>pass123</strong></p>
      </div>
    </div>
  );
};
