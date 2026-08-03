import React from 'react';
import { useGlobalContext } from '../../context/GlobalContext';
import { Pill, CheckCircle } from 'lucide-react';

export const PharmacyDashboard = () => {
  const { patients, updatePatient, addHistoryRecord } = useGlobalContext();
  const pharmPatients = patients.filter(p => p.status === 'At Pharmacy' && p.prescription);

  const handleDispense = (patient: any) => {
    updatePatient(patient.id, { 
      status: 'Discharged',
      assignedDoctorId: undefined,
      queuePosition: undefined
    });
    addHistoryRecord({
      patientId: patient.id,
      patientName: patient.name,
      department: 'Pharmacy',
      action: 'Medication Dispensed',
      notes: `Dispensed: ${patient.prescription}`
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-emerald-100 p-2 rounded-lg text-emerald-600">
          <Pill size={24} />
        </div>
        <h2 className="text-2xl font-bold text-slate-800">Pharmacy Queue</h2>
      </div>

      {pharmPatients.length === 0 && (
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 text-center text-slate-500">
          No pending prescriptions to dispense.
        </div>
      )}

      <div className="space-y-4">
        {pharmPatients.map(p => (
          <div key={p.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-lg text-slate-800">{p.name}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Prescription:</span>
                <span className="text-sm font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">{p.prescription}</span>
              </div>
            </div>
            <button 
              onClick={() => handleDispense(p)}
              className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-colors"
            >
              <CheckCircle size={18} />
              Mark Dispensed
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
