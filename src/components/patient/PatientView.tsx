import React, { useState } from 'react';
import { useGlobalContext } from '../../context/GlobalContext';
import { Home, Users, FileText, Activity, CalendarCheck, LogOut, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Login } from './Login';

export const PatientView = () => {
  const { hospitalName, loggedInPatient, setLoggedInPatient, patients, updatePatient, staff, historyRecords, clearNotification } = useGlobalContext();
  const [activeTab, setActiveTab] = useState('home');
  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [problem, setProblem] = useState('');
  const [session, setSession] = useState<'Today' | 'Tomorrow'>('Today');

  if (!loggedInPatient) {
    return <Login />;
  }

  const handleBook = () => {
    if (!selectedDoctorId) return;
    
    // Find highest queue position for this doctor
    const doctorPatients = patients.filter(p => p.assignedDoctorId === selectedDoctorId && p.status.includes('Waiting'));
    const maxQueuePos = doctorPatients.reduce((max, p) => Math.max(max, p.queuePosition || 0), 0);
    
    const today = new Date();
    const appointmentDate = session === 'Today' 
      ? today.toISOString().split('T')[0]
      : new Date(today.getTime() + 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    updatePatient(loggedInPatient.id, {
      status: 'Appointment Requested',
      assignedDoctorId: selectedDoctorId,
      problem: problem,
      appointmentSession: session,
      appointmentDate: appointmentDate,
      tokenNumber: undefined, // Token will be assigned by reception
      queuePosition: undefined, // Queue position will be assigned by reception
      prescription: undefined,
      pendingTest: undefined,
      testResults: undefined,
      vitals: undefined,
      notification: undefined
    });
    setProblem('');
    setActiveTab('track');
  };

  const doctors = staff.filter(s => s.role === 'doctor');
  const assignedDoctor = staff.find(s => s.id === loggedInPatient.assignedDoctorId);

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] bg-slate-50 rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
      {/* Patient Header */}
      <div className="bg-emerald-600 text-white p-4 flex justify-between items-center">
        <div>
          <h2 className="font-semibold">{loggedInPatient.name}</h2>
          <p className="text-emerald-100 text-sm">ID: {loggedInPatient.id}</p>
        </div>
        <button 
          onClick={() => setLoggedInPatient(null)}
          className="p-2 hover:bg-emerald-700 rounded-lg transition-colors flex items-center gap-2 text-sm"
        >
          <LogOut size={16} />
          <span className="hidden sm:inline">Sign Out</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {activeTab === 'home' && (
          <div className="max-w-md mx-auto space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold text-slate-800">Welcome to</h2>
              <p className="text-xl text-emerald-600 font-semibold">{hospitalName}</p>
            </div>
            
            {loggedInPatient.status === 'Waiting for Reception' || loggedInPatient.status === 'Discharged' ? (
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-4">
                <div className="flex items-center gap-3 text-slate-800 font-semibold border-b pb-4">
                  <CalendarCheck className="text-emerald-600" />
                  <h3>Book an Appointment</h3>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Select Doctor</label>
                    <select 
                      className="w-full border border-slate-300 px-4 py-2 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                      value={selectedDoctorId}
                      onChange={(e) => setSelectedDoctorId(e.target.value)}
                    >
                      <option value="">-- Choose a Doctor --</option>
                      {doctors.map(doc => (
                        <option key={doc.id} value={doc.id}>
                          {doc.name} ({doc.department}) - {doc.status}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Appointment Session</label>
                    <div className="flex gap-3">
                      <button 
                        onClick={() => setSession('Today')}
                        className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all border ${session === 'Today' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-600 border-slate-300 hover:border-emerald-500'}`}
                      >
                        Today
                      </button>
                      <button 
                        onClick={() => setSession('Tomorrow')}
                        className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all border ${session === 'Tomorrow' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-600 border-slate-300 hover:border-emerald-500'}`}
                      >
                        Tomorrow
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">What's the problem?</label>
                    <textarea 
                      className="w-full border border-slate-300 px-4 py-2 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all resize-none"
                      placeholder="Describe your symptoms..."
                      rows={3}
                      value={problem}
                      onChange={(e) => setProblem(e.target.value)}
                    />
                  </div>
                  <button 
                    onClick={handleBook} 
                    disabled={!selectedDoctorId || !problem.trim()}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-medium px-4 py-3 rounded-xl transition-colors"
                  >
                    Book Appointment
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-emerald-50 p-6 rounded-2xl border border-emerald-200 text-center space-y-3">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-2">
                  <CalendarCheck size={24} />
                </div>
                <h3 className="text-lg font-bold text-emerald-800">
                  {loggedInPatient.status === 'Appointment Requested' ? 'Appointment Requested' : 'Appointment Active'}
                </h3>
                <p className="text-emerald-700">
                  {loggedInPatient.status === 'Appointment Requested' 
                    ? `You have requested an appointment with ${assignedDoctor?.name} for ${loggedInPatient.appointmentDate === new Date().toISOString().split('T')[0] ? 'Today' : 'Tomorrow (' + loggedInPatient.appointmentDate + ')'}.`
                    : `You have an active appointment with ${assignedDoctor?.name}.`}
                </p>
                <button 
                  onClick={() => setActiveTab('track')}
                  className="mt-4 px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
                >
                  Track Status
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'track' && (
          <div className="max-w-md mx-auto space-y-6">
            <h2 className="text-2xl font-bold text-slate-800">Live Status</h2>
            
            {loggedInPatient.notification && (
              <div className="bg-rose-50 border border-rose-200 p-4 rounded-2xl flex items-start gap-3 animate-pulse mb-6">
                <AlertCircle className="text-rose-600 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-bold text-rose-800">Important Update</p>
                  <p className="text-sm text-rose-700">{loggedInPatient.notification}</p>
                  <button 
                    onClick={() => clearNotification(loggedInPatient.id)}
                    className="mt-2 text-xs font-bold text-rose-600 uppercase tracking-wider hover:underline"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            )}

            {loggedInPatient.status === 'Discharged' && (
              <div className="bg-emerald-50 border border-emerald-200 p-6 rounded-2xl text-center space-y-4">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 size={32} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-emerald-900">Visit Completed</h3>
                  <p className="text-emerald-700 mt-1">You have been successfully discharged. Thank you for choosing {hospitalName}.</p>
                </div>
                <div className="pt-4 border-t border-emerald-100">
                  <button 
                    onClick={() => setActiveTab('records')}
                    className="text-emerald-600 font-semibold hover:underline flex items-center gap-2 mx-auto"
                  >
                    <FileText size={16} /> View Medical Record
                  </button>
                </div>
              </div>
            )}

            {loggedInPatient.status !== 'Waiting for Reception' && loggedInPatient.status !== 'Discharged' ? (
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-4">
                <div className="flex justify-between items-center border-b pb-4">
                  <span className="text-slate-500">Appointment Date</span>
                  <span className="font-bold text-slate-800">
                    {loggedInPatient.appointmentDate === new Date().toISOString().split('T')[0] ? 'Today' : loggedInPatient.appointmentDate}
                  </span>
                </div>
                <div className="flex justify-between items-center border-b pb-4">
                  <span className="text-slate-500">Token Number</span>
                  <span className="font-bold text-xl text-slate-800">
                    {loggedInPatient.tokenNumber || 'Awaiting Confirmation'}
                  </span>
                </div>
                <div className="flex justify-between items-center border-b pb-4">
                  <span className="text-slate-500">Current Status</span>
                  <span className="font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full text-sm text-right">
                    {loggedInPatient.status}
                  </span>
                </div>
                {assignedDoctor && (
                  <div className="flex justify-between items-center border-b pb-4">
                    <span className="text-slate-500">Assigned Doctor</span>
                    <span className="font-medium text-slate-800">{assignedDoctor.name}</span>
                  </div>
                )}
                
                {loggedInPatient.status === 'Appointment Requested' && (
                  <div className="bg-amber-50 p-4 rounded-xl border border-amber-100 space-y-2">
                    <p className="text-amber-800 text-sm font-medium">
                      <strong>Awaiting Confirmation:</strong> Your appointment request has been sent to the hospital.
                    </p>
                    <p className="text-xs text-amber-700">
                      Please proceed to the reception desk upon arrival to confirm your appointment and receive your token.
                    </p>
                  </div>
                )}

                {(loggedInPatient.status === 'Waiting for Doctor' || loggedInPatient.status === 'Waiting for Doctor (Priority)') && (
                  <div className="bg-amber-50 p-4 rounded-xl border border-amber-100">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-amber-800 font-medium">Queue Position:</span>
                      <span className="text-amber-900 font-bold text-lg">{loggedInPatient.queuePosition}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-amber-700">Est. Wait Time:</span>
                      <span className="text-amber-800 font-semibold">~{(loggedInPatient.queuePosition || 1) * 10} mins</span>
                    </div>
                  </div>
                )}

                {loggedInPatient.status === 'At Lab' && (
                  <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 space-y-2">
                    <p className="text-blue-800 text-sm font-medium">
                      <strong>Action Required:</strong> Please proceed to the Laboratory for your pending tests.
                    </p>
                    <div className="flex justify-between items-center text-xs text-blue-600 border-t border-blue-200 pt-2">
                      <span>Avg. Lab Wait Time:</span>
                      <span className="font-bold">~{patients.filter(p => p.status === 'At Lab').length * 15} mins</span>
                    </div>
                  </div>
                )}

                {loggedInPatient.status === 'At Pharmacy' && (
                  <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100 text-emerald-800 text-sm">
                    <strong>Action Required:</strong> Please proceed to the Pharmacy to collect your prescribed medication.
                  </div>
                )}

                {loggedInPatient.vitals && (
                  <div className="bg-slate-50 p-4 rounded-xl space-y-2">
                    <h4 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                      <Activity size={16} className="text-rose-500" />
                      Live Vitals (IoT)
                    </h4>
                    <div className="grid grid-cols-2 gap-4 text-sm mt-3">
                      <div>
                        <span className="text-slate-500 block text-xs">BP</span>
                        <span className="font-medium">{loggedInPatient.vitals.bp}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-xs">O2</span>
                        <span className="font-medium">{loggedInPatient.vitals.o2}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-xs">Temp</span>
                        <span className="font-medium">{loggedInPatient.vitals.temp}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-xs">Weight</span>
                        <span className="font-medium">{loggedInPatient.vitals.weight}</span>
                      </div>
                    </div>
                  </div>
                )}
                {loggedInPatient.pendingTest && (
                  <div className="bg-blue-50 p-4 rounded-xl text-sm text-blue-800 border border-blue-100">
                    <strong>Lab Test Ordered:</strong> {loggedInPatient.pendingTest}
                  </div>
                )}
                {loggedInPatient.prescription && (
                  <div className="bg-green-50 p-4 rounded-xl text-sm text-green-800 border border-green-100">
                    <strong>Prescription:</strong> {loggedInPatient.prescription}
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-12 text-slate-500 bg-white rounded-2xl border border-slate-100">
                <Activity size={48} className="mx-auto mb-4 opacity-20" />
                <p>You don't have an active appointment.</p>
                <button 
                  onClick={() => setActiveTab('home')}
                  className="mt-4 text-emerald-600 font-medium hover:underline"
                >
                  Book one now
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'records' && (
          <div className="max-w-md mx-auto space-y-6">
            <h2 className="text-2xl font-bold text-slate-800">Medical Records</h2>
            {historyRecords.filter(r => r.patientId === loggedInPatient.id).length === 0 ? (
              <div className="text-center py-12 text-slate-500 bg-white rounded-2xl border border-slate-100">
                <FileText size={48} className="mx-auto mb-4 opacity-20" />
                <p>Your past records will appear here.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {historyRecords.filter(r => r.patientId === loggedInPatient.id).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(record => (
                  <div key={record.id} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">{new Date(record.date).toLocaleDateString()}</span>
                        <h3 className="font-bold text-slate-800">{record.department}</h3>
                      </div>
                      <span className="text-xs font-medium bg-slate-100 text-slate-600 px-2 py-1 rounded">{record.action}</span>
                    </div>
                    {record.notes && <p className="text-sm text-slate-600">{record.notes}</p>}
                    {record.aiSummary && (
                      <details className="mt-3 group">
                        <summary className="text-xs font-bold text-indigo-600 uppercase tracking-wider mb-1 flex items-center gap-1 cursor-pointer hover:text-indigo-800 transition-colors list-none [&::-webkit-details-marker]:hidden">
                          <Activity size={12} />
                          <span className="group-open:hidden">View AI Summary</span>
                          <span className="hidden group-open:inline">Hide AI Summary</span>
                        </summary>
                        <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-xl mt-2">
                          <p className="text-sm text-indigo-900">{record.aiSummary}</p>
                        </div>
                      </details>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Navigation */}
      <div className="flex justify-around bg-white border-t border-slate-200 p-2">
        {[
          { id: 'home', icon: Home, label: 'Home' },
          { id: 'records', icon: FileText, label: 'Records' },
          { id: 'track', icon: Activity, label: 'Track' },
        ].map(tab => (
          <button 
            key={tab.id}
            onClick={() => setActiveTab(tab.id)} 
            className={`flex flex-col items-center p-2 w-full transition-colors ${
              activeTab === tab.id ? 'text-emerald-600' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <tab.icon size={24} className="mb-1" />
            <span className="text-[10px] font-medium uppercase tracking-wider">{tab.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
