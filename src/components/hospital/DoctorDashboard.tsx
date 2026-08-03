import React, { useState } from 'react';
import { useGlobalContext } from '../../context/GlobalContext';
import { Stethoscope, Activity, TestTube, Pill, FileText, AlertCircle, Coffee } from 'lucide-react';

export const DoctorDashboard = () => {
  const { patients, updatePatient, loggedInStaff, updateDoctorStatus, addHistoryRecord } = useGlobalContext();
  
  const doctorPatients = patients.filter(p => 
    p.assignedDoctorId === loggedInStaff?.id && 
    (p.status === 'Waiting for Doctor' || p.status === 'Waiting for Doctor (Priority)' || p.status === 'In Consultation')
  ).sort((a, b) => {
    if (a.status === 'Waiting for Doctor (Priority)' && b.status !== 'Waiting for Doctor (Priority)') return -1;
    if (b.status === 'Waiting for Doctor (Priority)' && a.status !== 'Waiting for Doctor (Priority)') return 1;
    return (a.queuePosition || 0) - (b.queuePosition || 0);
  });

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [labTest, setLabTest] = useState('');
  const [prescription, setPrescription] = useState('');

  const handleSelect = (id: string) => {
    if (selectedId === id) {
      setSelectedId(null);
    } else {
      setSelectedId(id);
      updatePatient(id, { status: 'In Consultation' });
    }
  };

  const handleOrderLab = (id: string) => {
    if (!labTest.trim()) return;
    updatePatient(id, { status: 'At Lab', pendingTest: labTest });
    setSelectedId(null);
    setLabTest('');
  };

  const handlePrescribe = (id: string) => {
    if (!prescription.trim()) return;
    updatePatient(id, { prescription });
    setPrescription('');
  };

  const handleDischarge = (patient: any) => {
    const nextStatus = patient.prescription ? 'At Pharmacy' : 'Discharged';
    updatePatient(patient.id, { 
      status: nextStatus, 
      assignedDoctorId: nextStatus === 'Discharged' ? undefined : patient.assignedDoctorId, 
      queuePosition: nextStatus === 'Discharged' ? undefined : patient.queuePosition 
    });
    addHistoryRecord({
      patientId: patient.id,
      patientName: patient.name,
      department: loggedInStaff?.department || 'General',
      action: 'Consultation Completed',
      notes: `Prescription: ${patient.prescription || 'None'}. Lab Test: ${patient.pendingTest || 'None'}.`,
      aiSummary: `Patient ${patient.name} presented for consultation. Vitals stable. ${patient.prescription ? `Prescribed ${patient.prescription}.` : ''} ${patient.pendingTest ? `Ordered ${patient.pendingTest}.` : ''} Advised rest and follow-up if symptoms persist.`
    });
    setSelectedId(null);
    setPrescription('');
    setLabTest('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-100 p-2 rounded-lg text-indigo-600">
            <Stethoscope size={24} />
          </div>
          <h2 className="text-2xl font-bold text-slate-800">Doctor's Queue</h2>
        </div>
        
        <div className="flex gap-2">
          <button 
            onClick={() => updateDoctorStatus(loggedInStaff!.id, 'Break')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${loggedInStaff?.status === 'Break' ? 'bg-amber-100 text-amber-700 ring-2 ring-amber-500' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'}`}
          >
            <Coffee size={16} />
            Go on Break
          </button>
          <button 
            onClick={() => updateDoctorStatus(loggedInStaff!.id, 'Emergency')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${loggedInStaff?.status === 'Emergency' ? 'bg-red-100 text-red-700 ring-2 ring-red-500' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'}`}
          >
            <AlertCircle size={16} />
            Emergency Shift
          </button>
          <button 
            onClick={() => updateDoctorStatus(loggedInStaff!.id, 'Active')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${loggedInStaff?.status === 'Active' ? 'bg-emerald-100 text-emerald-700 ring-2 ring-emerald-500' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'}`}
          >
            <Activity size={16} />
            Active
          </button>
        </div>
      </div>

      {loggedInStaff?.status !== 'Active' && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-xl mb-6 flex items-start gap-3">
          <AlertCircle className="shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold">Status: {loggedInStaff?.status}</h4>
            <p className="text-sm mt-1">Your patients have been automatically re-routed to other active doctors. You will not receive new patients until you return to Active status.</p>
          </div>
        </div>
      )}

      {doctorPatients.length === 0 && (
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 text-center text-slate-500">
          No patients currently in queue.
        </div>
      )}

      <div className="space-y-4">
        {doctorPatients.map(p => (
          <div key={p.id} className={`bg-white rounded-2xl shadow-sm border transition-all ${selectedId === p.id ? 'border-indigo-300 ring-1 ring-indigo-300' : 'border-slate-100'} ${p.status === 'Waiting for Doctor (Priority)' ? 'border-l-4 border-l-rose-500' : ''}`}>
            <div 
              className="p-6 flex justify-between items-center cursor-pointer hover:bg-slate-50 rounded-t-2xl" 
              onClick={() => handleSelect(p.id)}
            >
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-lg text-slate-800">{p.name}</p>
                  {p.status === 'Waiting for Doctor (Priority)' && (
                    <span className="bg-rose-100 text-rose-700 text-xs font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">Priority</span>
                  )}
                </div>
                <p className="text-sm text-slate-500">Status: <span className="font-medium text-indigo-600">{p.status}</span> | Token: {p.tokenNumber}</p>
              </div>
              <button className={`text-sm font-medium px-4 py-2 rounded-lg transition-colors ${selectedId === p.id ? 'bg-slate-100 text-slate-700' : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'}`}>
                {selectedId === p.id ? 'Close' : 'Examine'}
              </button>
            </div>
            
            {selectedId === p.id && (
              <div className="p-6 pt-0 border-t border-slate-100 space-y-6 mt-4">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <h4 className="font-semibold text-sm text-slate-700 mb-2 flex items-center gap-2">
                    <FileText size={16} className="text-indigo-500" /> Patient Complaint
                  </h4>
                  <p className="text-sm text-slate-600 italic">"{p.problem || 'No specific complaint recorded.'}"</p>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <h4 className="font-semibold text-sm text-slate-700 mb-3 flex items-center gap-2">
                    <Activity size={16} className="text-rose-500" /> Live Vitals
                  </h4>
                  {p.vitals ? (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div className="bg-white p-3 rounded-lg border border-slate-200">
                        <p className="text-xs text-slate-500 mb-1">BP</p>
                        <p className="font-semibold text-slate-800">{p.vitals.bp}</p>
                      </div>
                      <div className="bg-white p-3 rounded-lg border border-slate-200">
                        <p className="text-xs text-slate-500 mb-1">O2</p>
                        <p className="font-semibold text-slate-800">{p.vitals.o2}</p>
                      </div>
                      <div className="bg-white p-3 rounded-lg border border-slate-200">
                        <p className="text-xs text-slate-500 mb-1">Temp</p>
                        <p className="font-semibold text-slate-800">{p.vitals.temp}</p>
                      </div>
                      <div className="bg-white p-3 rounded-lg border border-slate-200">
                        <p className="text-xs text-slate-500 mb-1">Weight</p>
                        <p className="font-semibold text-slate-800">{p.vitals.weight}</p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500 italic">No vitals recorded.</p>
                  )}
                </div>

                {p.testResults && (
                  <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                    <h4 className="font-semibold text-sm text-blue-800 mb-2 flex items-center gap-2">
                      <TestTube size={16} /> Lab Results
                    </h4>
                    <p className="text-sm text-blue-900">{p.testResults}</p>
                  </div>
                )}

                {p.prescription && (
                  <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100">
                    <h4 className="font-semibold text-sm text-emerald-800 mb-2 flex items-center gap-2">
                      <Pill size={16} /> Current Prescription
                    </h4>
                    <p className="text-sm text-emerald-900">{p.prescription}</p>
                  </div>
                )}
                
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <TestTube size={16} className="text-slate-400" />
                      </div>
                      <input 
                        className="w-full border border-slate-300 pl-10 pr-4 py-2 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm" 
                        placeholder="Order Lab Test (e.g. Blood Count)" 
                        value={labTest} 
                        onChange={e => setLabTest(e.target.value)} 
                      />
                    </div>
                    <button 
                      onClick={() => handleOrderLab(p.id)} 
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap"
                    >
                      Order Lab Test
                    </button>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Pill size={16} className="text-slate-400" />
                      </div>
                      <input 
                        className="w-full border border-slate-300 pl-10 pr-4 py-2 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm" 
                        placeholder="Prescription (e.g. Paracetamol 500mg)" 
                        value={prescription} 
                        onChange={e => setPrescription(e.target.value)} 
                      />
                    </div>
                    <button 
                      onClick={() => handlePrescribe(p.id)} 
                      className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap"
                    >
                      Write Prescription
                    </button>
                  </div>

                  <div className="pt-4 border-t border-slate-100">
                    <button 
                      onClick={() => handleDischarge(p)} 
                      className="w-full flex justify-center items-center gap-2 bg-slate-800 hover:bg-slate-900 text-white px-4 py-3 rounded-xl text-sm font-medium transition-colors"
                    >
                      <FileText size={18} />
                      Discharge & Generate AI Summary
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
