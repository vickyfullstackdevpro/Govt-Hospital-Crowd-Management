export type ViewMode = 'patient' | 'hospital';

export type StaffRole = 'reception' | 'doctor' | 'lab' | 'pharmacy';
export type DoctorStatus = 'Active' | 'Break' | 'Emergency';

export interface Staff {
  id: string;
  username: string;
  role: StaffRole;
  name: string;
  department?: string;
  status?: DoctorStatus; // Only for doctors
}

export type PatientStatus = 
  | 'Waiting for Reception'
  | 'Appointment Requested'
  | 'Waiting for Doctor'
  | 'In Consultation' 
  | 'At Lab' 
  | 'Waiting for Doctor (Priority)'
  | 'At Pharmacy' 
  | 'Discharged';

export interface Vitals {
  bp: string;
  o2: string;
  temp: string;
  weight: string;
}

export interface HistoryRecord {
  id: string;
  patientId: string;
  patientName: string;
  date: string;
  department: string;
  action: string;
  notes?: string;
  aiSummary?: string;
}

export interface Patient {
  id: string;
  username?: string; // For demo login
  name: string;
  age: number;
  gender: string;
  status: PatientStatus;
  appointmentSession?: 'Today' | 'Tomorrow';
  appointmentDate?: string; // ISO date string (YYYY-MM-DD)
  tokenNumber?: string;
  assignedDoctorId?: string;
  vitals?: Vitals;
  problem?: string;
  notification?: string;
  pendingTest?: string;
  testResults?: string;
  prescription?: string;
  queuePosition?: number;
}

export interface GlobalState {
  viewMode: ViewMode;
  hospitalName: string;
  loggedInStaff: Staff | null;
  loggedInPatient: Patient | null;
  staff: Staff[];
  patients: Patient[];
  historyRecords: HistoryRecord[];
}
