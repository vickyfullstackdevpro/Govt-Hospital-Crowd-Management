import React from 'react';
import { useGlobalContext } from '../context/GlobalContext';
import { Activity } from 'lucide-react';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { viewMode, setViewMode } = useGlobalContext();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900">
      {/* Global Navigation Bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo area */}
            <div className="flex items-center gap-2">
              <div className="bg-indigo-600 p-2 rounded-lg">
                <Activity className="w-5 h-5 text-white" />
              </div>
              <span className="font-semibold text-xl tracking-tight text-slate-800">
                SmartHealth
              </span>
            </div>

            {/* Toggle Switch */}
            <div className="flex items-center gap-3">
              <span className={`text-sm font-medium ${viewMode === 'patient' ? 'text-indigo-600' : 'text-slate-500'}`}>
                Patient View
              </span>
              
              <button
                onClick={() => setViewMode(viewMode === 'patient' ? 'hospital' : 'patient')}
                className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                style={{ backgroundColor: viewMode === 'hospital' ? '#4f46e5' : '#e2e8f0' }}
              >
                <span className="sr-only">Toggle view mode</span>
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    viewMode === 'hospital' ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>

              <span className={`text-sm font-medium ${viewMode === 'hospital' ? 'text-indigo-600' : 'text-slate-500'}`}>
                Hospital View
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
};
