export type UserRole = 'super_admin' | 'dentist' | 'receptionist';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  avatar?: string;
  phone?: string;
  active: boolean;
  createdAt: string;
}

export interface Patient {
  id: string;
  patientId: string;
  photo?: string;
  firstName: string;
  lastName: string;
  mobile: string;
  email?: string;
  gender: 'male' | 'female' | 'other';
  dob?: string;
  age: number;
  address?: string;
  bloodGroup?: string;
  medicalHistory?: string;
  allergies?: string;
  emergencyContact?: string;
  emergencyPhone?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type AppointmentStatus = 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no_show';

export interface Appointment {
  id: string;
  appointmentId: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  date: string;
  time: string;
  duration: number;
  notes?: string;
  status: AppointmentStatus;
  createdAt: string;
  updatedAt: string;
}

export type TreatmentType = 'filling' | 'crown' | 'root_canal' | 'implant' | 'extraction' | 'cleaning' | 'bridge' | 'other';

export interface Treatment {
  id: string;
  patientId: string;
  patientName: string;
  toothNumber?: number;
  treatmentType: TreatmentType;
  treatmentName: string;
  cost: number;
  doctorId: string;
  doctorName: string;
  notes?: string;
  date: string;
  images?: string[];
  createdAt: string;
}

export interface DentalRecord {
  id: string;
  patientId: string;
  toothNumber: number;
  treatments: Treatment[];
  notes?: string;
  updatedAt: string;
}

export type PaymentStatus = 'paid' | 'partial' | 'unpaid';

export interface Invoice {
  id: string;
  invoiceNumber: string;
  patientId: string;
  patientName: string;
  treatments: { name: string; cost: number; toothNumber?: number }[];
  totalAmount: number;
  paidAmount: number;
  dueAmount: number;
  paymentStatus: PaymentStatus;
  date: string;
  dueDate?: string;
  notes?: string;
  createdAt: string;
}

export interface Payment {
  id: string;
  invoiceId: string;
  amount: number;
  method: 'cash' | 'card' | 'upi' | 'bank_transfer' | 'other';
  date: string;
  notes?: string;
}

export interface Document {
  id: string;
  patientId: string;
  name: string;
  type: 'photo' | 'xray' | 'prescription' | 'report' | 'treatment_image' | 'other';
  url: string;
  uploadedBy: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  entity: string;
  entityId?: string;
  details?: string;
  timestamp: string;
}

export interface ClinicSettings {
  clinicName: string;
  address: string;
  phone: string;
  email: string;
  logo?: string;
  workingHours: { start: string; end: string };
  workingDays: number[];
  currency: string;
  taxRate: number;
}

export interface DashboardStats {
  todayAppointments: number;
  tomorrowAppointments: number;
  pendingFollowUps: number;
  newPatientsThisMonth: number;
  revenueToday: number;
  revenueThisMonth: number;
  totalPatients: number;
  totalAppointments: number;
}

export interface ImportLog {
  id: string;
  type: 'patients' | 'appointments' | 'treatments' | 'invoices';
  fileName: string;
  totalRecords: number;
  imported: number;
  skipped: number;
  errors: number;
  status: 'completed' | 'failed' | 'partial';
  timestamp: string;
  details?: string;
}

export type Page =
  | 'dashboard'
  | 'patients'
  | 'patient-detail'
  | 'appointments'
  | 'calendar'
  | 'treatments'
  | 'dental-chart'
  | 'billing'
  | 'documents'
  | 'reports'
  | 'import'
  | 'settings'
  | 'staff'
  | 'audit-logs'
  | 'login';
