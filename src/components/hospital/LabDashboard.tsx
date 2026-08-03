import React, { useState } from 'react';
import { useGlobalContext } from '../../context/GlobalContext';
import { TestTube, CheckCircle } from 'lucide-react';

export const LabDashboard = () => {
  const { patients, updatePatient, addHistoryRecord } = useGlobalContext();
  const labPatients = patients.filter(p => p.status === 'At Lab');
  const [results, setResults] = useState<Record<string, string>>({});

  const handleComplete = (patient: any) => {
    const result = results[patient.id] || 'Test completed normally. Results within expected range.';
    updatePatient(patient.id, { 
      status: 'Waiting for Doctor (Priority)', 
      testResults: result,
      pendingTest: undefined
    });
    addHistoryRecord({
      patientId: patient.id,
      patientName: patient.name,
      department: 'Lab',
      action: 'Blood Test Completed',
      notes: `Test: ${patient.pendingTest}. Result: ${result}`
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-blue-100 p-2 rounded-lg text-blue-600">
          <TestTube size={24} />
        </div>
        <h2 className="text-2xl font-bold text-slate-800">Lab Requests</h2>
      </div>

      {labPatients.length === 0 && (
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 text-center text-slate-500">
          No pending lab tests.
        </div>
      )}

      <div className="space-y-4">
        {labPatients.map(p => (
          <div key={p.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="font-semibold text-lg text-slate-800">{p.name}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Test Required:</span>
                  <span className="text-sm font-medium text-blue-700 bg-blue-50 px-2 py-0.5 rounded">{p.pendingTest}</span>
                </div>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 mt-2">
              <input 
                className="flex-1 border border-slate-300 px-4 py-2 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm" 
                placeholder="Enter test results..." 
                value={results[p.id] || ''} 
                onChange={e => setResults({...results, [p.id]: e.target.value})} 
              />
              <button 
                onClick={() => handleComplete(p)}
                className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap"
              >
                <CheckCircle size={18} />
                Mark Test Complete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
