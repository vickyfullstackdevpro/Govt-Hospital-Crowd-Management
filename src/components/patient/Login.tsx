import React, { useState } from 'react';
import { useGlobalContext } from '../../context/GlobalContext';
import { Lock, User } from 'lucide-react';

export const Login = () => {
  const { setLoggedInPatient, patients } = useGlobalContext();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== 'pass123') {
      setError('Invalid password. Use "pass123".');
      return;
    }
    
    const foundPatient = patients.find(p => p.username === username);
    
    if (foundPatient) {
      setLoggedInPatient(foundPatient);
    } else {
      setError('Invalid username. Check demo accounts.');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-12 bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
      <div className="text-center mb-8">
        <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <User size={24} />
        </div>
        <h2 className="text-2xl font-bold text-slate-800">Patient Portal</h2>
        <p className="text-slate-500 mt-2">Sign in to manage your appointments</p>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-6 border border-red-100 text-center">
          {error}
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Patient ID</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <User size={18} className="text-slate-400" />
            </div>
            <input 
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all" 
              placeholder="e.g. pat1" 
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
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all" 
              placeholder="••••••••" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
            />
          </div>
        </div>
        <button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-3 rounded-xl transition-colors mt-2">
          Sign In
        </button>
      </form>

      <div className="mt-8 pt-6 border-t border-slate-100">
        <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Demo Credentials</h4>
        <ul className="text-sm text-slate-600 space-y-2">
          <li className="flex justify-between"><span>Patient 1:</span> <code className="bg-slate-100 px-2 py-0.5 rounded">pat1</code></li>
          <li className="flex justify-between"><span>Patient 2:</span> <code className="bg-slate-100 px-2 py-0.5 rounded">pat2</code></li>
          <li className="flex justify-between"><span>Patient 3:</span> <code className="bg-slate-100 px-2 py-0.5 rounded">pat3</code></li>
          <li className="flex justify-between"><span>Patient 4:</span> <code className="bg-slate-100 px-2 py-0.5 rounded">pat4</code></li>
        </ul>
        <p className="text-xs text-slate-400 mt-4 text-center">Password for all: <strong>pass123</strong></p>
      </div>
    </div>
  );
};
