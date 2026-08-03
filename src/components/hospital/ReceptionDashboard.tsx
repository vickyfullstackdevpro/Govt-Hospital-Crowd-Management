import React, { useState } from 'react';
import { useGlobalContext } from '../../context/GlobalContext';
import { UserPlus, Activity, User } from 'lucide-react';

export const ReceptionDashboard = () => {
  const { patients, updatePatient, addPatient, staff } = useGlobalContext();
  const [newName, setNewName] = useState('');
  const [newProblem, setNewProblem] = useState('');
  const [newSession, setNewSession] = useState<'Today' | 'Tomorrow'>('Today');
  const [simulatedDate, setSimulatedDate] = useState(new Date().toISOString().split('T')[0]);

  const handleAdd = () => {
    if (!newName.trim()) return;
    const today = new Date();
    const appointmentDate = newSession === 'Today' 
      ? today.toISOString().split('T')[0]
      : new Date(today.getTime() + 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    addPatient({ 
      id: 'p' + Date.now(), 
      name: newName, 
      problem: newProblem,
      status: 'Waiting for Reception',
      appointmentSession: newSession,
      appointmentDate: appointmentDate,
      age: 30,
      gender: 'Unknown'
    });
    setNewName('');
    setNewProblem('');
  };

  const handleAssign = (patientId: string, doctorId: string) => {
    if (!doctorId) return;
    const patient = patients.find(p => p.id === patientId);
    const doctorPatients = patients.filter(p => p.assignedDoctorId === doctorId && p.status.includes('Waiting'));
    const maxQueuePos = doctorPatients.reduce((max, p) => Math.max(max, p.queuePosition || 0), 0);

    const prefix = patient?.appointmentSession === 'Tomorrow' ? 'TMR' : 'TOD';
    const randomNum = Math.floor(Math.random() * 900) + 100;

    updatePatient(patientId, {
      status: 'Waiting for Doctor',
      assignedDoctorId: doctorId,
      tokenNumber: `${prefix}-${randomNum}`,
      queuePosition: maxQueuePos + 1,
      prescription: undefined,
      pendingTest: undefined,
      testResults: undefined,
      vitals: undefined
    });
  };

  const doctors = staff.filter(s => s.role === 'doctor');
  
  // Only show requests for the simulated date (or earlier)
  const appointmentRequests = patients.filter(p => 
    p.status === 'Appointment Requested' && 
    p.appointmentDate && p.appointmentDate <= simulatedDate
  );
  
  const activeQueue = patients.filter(p => 
    p.status !== 'Appointment Requested' && 
    (!p.appointmentDate || p.appointmentDate <= simulatedDate)
  );

  return (
    <div className="space-y-6">
      {/* Date Simulation Control */}
      <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100 flex items-center justify-between">
        <div className="flex items-center gap-2 text-indigo-800 font-medium">
          <Activity size={20} />
          <span>Simulation Mode: Current Date</span>
        </div>
        <input 
          type="date" 
          value={simulatedDate}
          onChange={(e) => setSimulatedDate(e.target.value)}
          className="border border-indigo-200 px-3 py-1 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      {/* Appointment Requests Section */}
      {appointmentRequests.length > 0 && (
        <div className="bg-amber-50 p-6 rounded-2xl shadow-sm border border-amber-200">
          <h3 className="font-bold text-lg text-amber-800 mb-4 flex items-center gap-2">
            <Activity className="text-amber-600" /> Pending Appointment Requests
          </h3>
          <div className="space-y-4">
            {appointmentRequests.map(p => (
              <div key={p.id} className="bg-white border border-amber-200 p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-slate-800 text-lg">{p.name}</p>
                  <p className="text-sm text-slate-500">Problem: <span className="font-medium text-amber-600">{p.problem || 'Not specified'}</span></p>
                  <p className="text-xs text-slate-400 mt-1">
                    Requested Doctor: {doctors.find(d => d.id === p.assignedDoctorId)?.name || 'Any'} | 
                    Session: <span className="font-medium text-indigo-600">{p.appointmentSession}</span>
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <button 
                    onClick={() => handleAssign(p.id, p.assignedDoctorId || '')}
                    className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors"
                  >
                    Confirm Arrival
                  </button>
                  <button 
                    onClick={() => updatePatient(p.id, { status: 'Waiting for Reception', assignedDoctorId: undefined, problem: undefined })}
                    className="bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 px-4 py-2 rounded-xl text-sm font-medium transition-colors"
                  >
                    Cancel Request
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <h3 className="font-bold text-lg text-slate-800 mb-4 flex items-center gap-2">
          <UserPlus className="text-indigo-600" /> Add Walk-in Patient
        </h3>
        <div className="flex flex-col sm:flex-row gap-3">
          <input 
            className="border border-slate-300 px-4 py-2 rounded-xl flex-1 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none" 
            placeholder="Patient Name" 
            value={newName} 
            onChange={e => setNewName(e.target.value)} 
          />
          <input 
            className="border border-slate-300 px-4 py-2 rounded-xl flex-1 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none" 
            placeholder="Problem/Symptoms" 
            value={newProblem} 
            onChange={e => setNewProblem(e.target.value)} 
          />
          <select 
            className="border border-slate-300 px-4 py-2 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
            value={newSession}
            onChange={e => setNewSession(e.target.value as 'Today' | 'Tomorrow')}
          >
            <option value="Today">Today</option>
            <option value="Tomorrow">Tomorrow</option>
          </select>
          <button 
            onClick={handleAdd} 
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-xl font-medium transition-colors"
          >
            Add to Queue
          </button>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <h3 className="font-bold text-lg text-slate-800 mb-4">Patient Queue</h3>
        <div className="space-y-4">
          {activeQueue.map(p => (
            <div key={p.id} className="border border-slate-200 p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="font-semibold text-slate-800 text-lg">{p.name}</p>
                <p className="text-sm text-slate-500">Status: <span className="font-medium text-indigo-600">{p.status}</span></p>
              </div>
              <div className="flex flex-wrap gap-3 items-center">
                <button 
                  onClick={() => updatePatient(p.id, { vitals: { bp: '120/80', o2: '98%', temp: '98.6F', weight: '70kg' } })}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    p.vitals 
                      ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200' 
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <Activity size={16} />
                  {p.vitals ? 'Vitals Recorded' : 'Record Vitals'}
                </button>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
                    <User size={14} className="text-slate-400" />
                  </div>
                  <select 
                    className="border border-slate-300 pl-8 pr-8 py-1.5 rounded-lg text-sm bg-white focus:ring-2 focus:ring-indigo-500 outline-none appearance-none"
                    value={p.assignedDoctorId || ''}
                    onChange={e => handleAssign(p.id, e.target.value)}
                  >
                    <option value="">Assign Doctor...</option>
                    {doctors.map(doc => (
                      <option key={doc.id} value={doc.id}>{doc.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          ))}
          {activeQueue.length === 0 && (
            <p className="text-slate-500 text-center py-4">No active patients in the queue.</p>
          )}
        </div>
      </div>
    </div>
  );
};
