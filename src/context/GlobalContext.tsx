import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { GlobalState, ViewMode, Staff, Patient, HistoryRecord, DoctorStatus, PatientStatus } from '../types';

interface GlobalContextType extends GlobalState {
  setViewMode: (mode: ViewMode) => void;
  setLoggedInStaff: (staff: Staff | null) => void;
  setLoggedInPatient: (patient: Patient | null) => void;
  updatePatient: (id: string, updates: Partial<Patient>) => void;
  addPatient: (patient: Patient) => void;
  updateDoctorStatus: (doctorId: string, status: DoctorStatus) => void;
  addHistoryRecord: (record: Omit<HistoryRecord, 'id' | 'date'>) => void;
  clearNotification: (patientId: string) => void;
}

const generateMockData = () => {
  const staff: Staff[] = [
    { id: 'doc1', username: 'doc1', role: 'doctor', name: 'Dr. Smith', department: 'Cardio', status: 'Active' },
    { id: 'doc2', username: 'doc2', role: 'doctor', name: 'Dr. Johnson', department: 'General', status: 'Active' },
    { id: 'doc3', username: 'doc3', role: 'doctor', name: 'Dr. Williams', department: 'Neuro', status: 'Active' },
    { id: 'doc4', username: 'doc4', role: 'doctor', name: 'Dr. Brown', department: 'Ortho', status: 'Active' },
    { id: 'rec1', username: 'rec1', role: 'reception', name: 'Alice (Reception)' },
    { id: 'lab1', username: 'lab1', role: 'lab', name: 'Bob (Lab)' },
    { id: 'pharm1', username: 'pharm1', role: 'pharmacy', name: 'Charlie (Pharmacy)' },
  ];

  const demoPatients: Patient[] = [
    { id: 'pat1', username: 'pat1', name: 'Rahul M.', age: 35, gender: 'Male', status: 'Waiting for Reception' },
    { id: 'pat2', username: 'pat2', name: 'Priya S.', age: 28, gender: 'Female', status: 'Waiting for Reception' },
    { id: 'pat3', username: 'pat3', name: 'Amit K.', age: 45, gender: 'Male', status: 'Waiting for Reception' },
    { id: 'pat4', username: 'pat4', name: 'Sneha R.', age: 32, gender: 'Female', status: 'Waiting for Reception' },
  ];

  const queuePatients: Patient[] = Array.from({ length: 50 }, (_, i) => {
    const docIndex = i % 4;
    return {
      id: `qpat${i}`,
      name: `Patient ${i + 1}`,
      age: 20 + Math.floor(Math.random() * 50),
      gender: Math.random() > 0.5 ? 'Male' : 'Female',
      status: 'Waiting for Doctor',
      tokenNumber: `TKN-${100 + i}`,
      assignedDoctorId: staff[docIndex].id,
      queuePosition: Math.floor(i / 4) + 1,
    };
  });

  const patients = [...demoPatients, ...queuePatients];

  const historyRecords: HistoryRecord[] = [];
  const departments = ['Cardio', 'General', 'Neuro', 'Ortho', 'Reception', 'Lab', 'Pharmacy'];
  
  for (let i = 0; i < 20; i++) {
    const dept = departments[Math.floor(Math.random() * departments.length)];
    historyRecords.push({
      id: `hist${i}`,
      patientId: `qpat${Math.floor(Math.random() * 50)}`,
      patientName: `Patient ${Math.floor(Math.random() * 50) + 1}`,
      date: new Date(Date.now() - Math.random() * 10000000000).toISOString(),
      department: dept,
      action: dept === 'Lab' ? 'Blood Test Completed' : dept === 'Pharmacy' ? 'Medication Dispensed' : 'Consultation Completed',
      notes: 'Routine checkup completed.',
      aiSummary: dept.includes('Cardio') || dept.includes('General') ? 'Patient presented with mild symptoms. Prescribed rest and medication. Follow up in 2 weeks.' : undefined,
    });
  }

  return { staff, patients, historyRecords };
};

const GlobalContext = createContext<GlobalContextType | undefined>(undefined);

export const GlobalProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [viewMode, setViewMode] = useState<ViewMode>('patient');
  const [hospitalName] = useState('St. Mary\'s Multi-Specialty Hospital');
  const [loggedInStaff, setLoggedInStaff] = useState<Staff | null>(null);
  const [loggedInPatient, setLoggedInPatient] = useState<Patient | null>(null);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [historyRecords, setHistoryRecords] = useState<HistoryRecord[]>([]);

  useEffect(() => {
    const mockData = generateMockData();
    setStaff(mockData.staff);
    setPatients(mockData.patients);
    setHistoryRecords(mockData.historyRecords);
  }, []);

  const updatePatient = (id: string, updates: Partial<Patient>) => {
    setPatients((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );
    if (loggedInPatient?.id === id) {
      setLoggedInPatient(prev => prev ? { ...prev, ...updates } : null);
    }
  };

  const addPatient = (patient: Patient) => {
    setPatients((prev) => [...prev, patient]);
  };

  const updateDoctorStatus = (doctorId: string, status: DoctorStatus) => {
    const doctor = staff.find(s => s.id === doctorId);
    setStaff(prev => prev.map(s => s.id === doctorId ? { ...s, status } : s));
    
    if (status === 'Break' || status === 'Emergency') {
      setPatients(prev => {
        const activeDoctors = staff.filter(s => s.role === 'doctor' && s.status === 'Active' && s.id !== doctorId);
        let docIndex = 0;

        return prev.map(p => {
          if (p.assignedDoctorId === doctorId && (p.status === 'Waiting for Doctor' || p.status === 'Waiting for Doctor (Priority)')) {
            const notification = status === 'Break' 
              ? `${doctor?.name} is on a short break. Please wait.` 
              : `${doctor?.name} is attending an emergency. You are being reassigned.`;
            
            if (status === 'Emergency' && activeDoctors.length > 0) {
              const newDoc = activeDoctors[docIndex % activeDoctors.length];
              docIndex++;
              return { ...p, assignedDoctorId: newDoc.id, notification };
            }
            return { ...p, notification };
          }
          return p;
        });
      });
    }
  };

  const clearNotification = (patientId: string) => {
    updatePatient(patientId, { notification: undefined });
  };

  const addHistoryRecord = (record: Omit<HistoryRecord, 'id' | 'date'>) => {
    const newRecord: HistoryRecord = {
      ...record,
      id: `hist_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      date: new Date().toISOString(),
    };
    setHistoryRecords(prev => [newRecord, ...prev]);
  };

  return (
    <GlobalContext.Provider
      value={{
        viewMode,
        hospitalName,
        loggedInStaff,
        loggedInPatient,
        staff,
        patients,
        historyRecords,
        setViewMode,
        setLoggedInStaff,
        setLoggedInPatient,
        updatePatient,
        addPatient,
        updateDoctorStatus,
        addHistoryRecord,
        clearNotification,
      }}
    >
      {children}
    </GlobalContext.Provider>
  );
};

export const useGlobalContext = () => {
  const context = useContext(GlobalContext);
  if (context === undefined) {
    throw new Error('useGlobalContext must be used within a GlobalProvider');
  }
  return context;
};
