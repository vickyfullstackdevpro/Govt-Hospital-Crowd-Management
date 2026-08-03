import React, { useState } from 'react';
import { useGlobalContext } from '../../context/GlobalContext';
import { Login } from './Login';
import { ReceptionDashboard } from './ReceptionDashboard';
import { DoctorDashboard } from './DoctorDashboard';
import { LabDashboard } from './LabDashboard';
import { PharmacyDashboard } from './PharmacyDashboard';
import { HistoryTab } from './HistoryTab';
import { LogOut, LayoutDashboard, History } from 'lucide-react';

export const HospitalView = () => {
  const { loggedInStaff, setLoggedInStaff } = useGlobalContext();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'history'>('dashboard');

  if (!loggedInStaff) {
    return <Login />;
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white p-4 rounded-2xl shadow-sm border border-slate-100 gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Logged in as</p>
          <p className="font-bold text-lg text-slate-800 flex items-center gap-2">
            {loggedInStaff.name} 
            <span className="text-xs font-medium text-indigo-700 bg-indigo-100 px-2.5 py-0.5 rounded-full uppercase tracking-wide">
              {loggedInStaff.role}
            </span>
          </p>
        </div>
        
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="flex bg-slate-100 p-1 rounded-xl flex-1 sm:flex-none">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'dashboard' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <LayoutDashboard size={16} />
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'history' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <History size={16} />
              History
            </button>
          </div>
          <button 
            onClick={() => setLoggedInStaff(null)}
            className="flex items-center justify-center gap-2 text-sm text-slate-500 hover:text-red-600 font-medium transition-colors px-3 py-2 rounded-lg hover:bg-red-50"
          >
            <LogOut size={16} />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>

      <div className="pb-12">
        {activeTab === 'dashboard' ? (
          <>
            {loggedInStaff.role === 'reception' && <ReceptionDashboard />}
            {loggedInStaff.role === 'doctor' && <DoctorDashboard />}
            {loggedInStaff.role === 'lab' && <LabDashboard />}
            {loggedInStaff.role === 'pharmacy' && <PharmacyDashboard />}
          </>
        ) : (
          <HistoryTab />
        )}
      </div>
    </div>
  );
};
