import { v4 as uuid } from 'uuid';
import type {
  User, Patient, Appointment, Treatment, Invoice, Payment,
  Document, AuditLog, ClinicSettings, ImportLog, DashboardStats,
  Page
} from '@/types';

// ─── Storage helpers ────────────────────────────────────────────
const APP_VERSION = 'df_v6';
function ensureCleanState() {
  try {
    const ver = localStorage.getItem('df_version');
    if (ver !== APP_VERSION) {
      // Clear old/corrupted data from previous sessions
      const keys = Object.keys(localStorage).filter(k => k.startsWith('df_'));
      keys.forEach(k => localStorage.removeItem(k));
      localStorage.setItem('df_version', APP_VERSION);
    }
  } catch { /* ignore */ }
}
ensureCleanState();

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(`df_${key}`);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}
function save<T>(key: string, data: T) {
  localStorage.setItem(`df_${key}`, JSON.stringify(data));
}

// ─── Seed data (Empty - Super Admin will add all data) ──────────
const defaultUsers: User[] = [];

function generatePatientId(index: number): string {
  return `PT-${String(index + 1).padStart(5, '0')}`;
}

const today = new Date();
const fmt = (d: Date) => d.toISOString().split('T')[0];

const defaultPatients: Patient[] = [];
const defaultAppointments: Appointment[] = [];
const defaultTreatments: Treatment[] = [];
const defaultInvoices: Invoice[] = [];
const defaultPayments: Payment[] = [];
const defaultAuditLogs: AuditLog[] = [];

const defaultSettings: ClinicSettings = {
  clinicName: 'My Dental Clinic',
  address: '',
  phone: '',
  email: '',
  workingHours: { start: '09:00', end: '18:00' },
  workingDays: [1, 2, 3, 4, 5, 6],
  currency: '₹',
  taxRate: 0,
};

// ─── Store class ─────────────────────────────────────────────────
class Store {
  private listeners: Set<() => void> = new Set();

  users: User[];
  patients: Patient[];
  appointments: Appointment[];
  treatments: Treatment[];
  invoices: Invoice[];
  payments: Payment[];
  documents: Document[];
  auditLogs: AuditLog[];
  settings: ClinicSettings;
  importLogs: ImportLog[];

  currentUser: User | null;
  currentPage: Page;
  selectedPatientId: string | null;
  darkMode: boolean;
  sidebarOpen: boolean;

  constructor() {
    this.users = load('users', defaultUsers);
    this.patients = load('patients', defaultPatients);
    this.appointments = load('appointments', defaultAppointments);
    this.treatments = load('treatments', defaultTreatments);
    this.invoices = load('invoices', defaultInvoices);
    this.payments = load('payments', defaultPayments);
    this.documents = load('documents', [] as Document[]);
    this.auditLogs = load('auditLogs', defaultAuditLogs);
    this.settings = load('settings', defaultSettings);
    this.importLogs = load('importLogs', [] as ImportLog[]);
    this.currentUser = load('currentUser', null as User | null);
    this.currentPage = this.currentUser ? 'dashboard' : 'login';
    this.selectedPatientId = null;
    this.darkMode = load('darkMode', false);
    this.sidebarOpen = false;
  }

  subscribe(fn: () => void) {
    this.listeners.add(fn);
    return () => { this.listeners.delete(fn); };
  }

  private notify() {
    this.listeners.forEach(fn => fn());
  }

  private persist() {
    save('users', this.users);
    save('patients', this.patients);
    save('appointments', this.appointments);
    save('treatments', this.treatments);
    save('invoices', this.invoices);
    save('payments', this.payments);
    save('documents', this.documents);
    save('auditLogs', this.auditLogs);
    save('settings', this.settings);
    save('importLogs', this.importLogs);
    save('currentUser', this.currentUser);
    save('darkMode', this.darkMode);
  }

  private addLog(action: string, entity: string, entityId?: string, details?: string) {
    if (!this.currentUser) return;
    this.auditLogs.unshift({
      id: uuid(),
      userId: this.currentUser.id,
      userName: this.currentUser.name,
      action, entity, entityId, details,
      timestamp: new Date().toISOString(),
    });
  }

  // Auth
  login(email: string, password: string): { ok: boolean; error?: string } {
    const user = this.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) return { ok: false, error: 'No account found with this email address.' };
    if (!user.active) return { ok: false, error: 'Your account has been deactivated. Contact admin.' };
    if (user.password !== password) return { ok: false, error: 'Incorrect password. Please try again.' };
    this.currentUser = user;
    this.currentPage = 'dashboard';
    this.addLog('Login', 'System', undefined, `${user.name} logged in`);
    this.persist(); this.notify();
    return { ok: true };
  }

  register(data: { name: string; email: string; password: string; phone?: string; role: User['role'] }): { ok: boolean; error?: string } {
    const exists = this.users.find(u => u.email.toLowerCase() === data.email.toLowerCase());
    if (exists) return { ok: false, error: 'An account with this email already exists.' };
    const user: User = {
      id: uuid(),
      name: data.name,
      email: data.email,
      password: data.password,
      role: data.role,
      phone: data.phone,
      active: true,
      createdAt: new Date().toISOString().split('T')[0],
    };
    this.users.push(user);
    this.currentUser = user;
    this.currentPage = 'dashboard';
    this.addLog('Registered', 'System', user.id, `${user.name} created an account`);
    this.persist(); this.notify();
    return { ok: true };
  }

  // Google Auth — logs in if account exists, otherwise registers
  googleAuth(profile: { name: string; email: string; avatar?: string }, roleIfNew: User['role']): { ok: boolean; isNew: boolean; error?: string } {
    const existing = this.users.find(u => u.email.toLowerCase() === profile.email.toLowerCase());
    if (existing) {
      if (!existing.active) return { ok: false, isNew: false, error: 'Your account has been deactivated. Contact admin.' };
      // Update avatar if provided
      if (profile.avatar) existing.avatar = profile.avatar;
      this.currentUser = existing;
      this.currentPage = 'dashboard';
      this.addLog('Login', 'System', undefined, `${existing.name} signed in with Google`);
      this.persist(); this.notify();
      return { ok: true, isNew: false };
    }
    // New user
    const user: User = {
      id: uuid(),
      name: profile.name,
      email: profile.email,
      password: '', // Google users don't need a password
      role: roleIfNew,
      avatar: profile.avatar,
      active: true,
      createdAt: new Date().toISOString().split('T')[0],
    };
    this.users.push(user);
    this.currentUser = user;
    this.currentPage = 'dashboard';
    this.addLog('Registered', 'System', user.id, `${user.name} signed up with Google`);
    this.persist(); this.notify();
    return { ok: true, isNew: true };
  }

  logout() {
    this.addLog('Logout', 'System');
    this.currentUser = null;
    this.currentPage = 'login';
    this.persist(); this.notify();
  }

  // Navigation
  navigate(page: Page, patientId?: string) {
    this.currentPage = page;
    if (patientId) this.selectedPatientId = patientId;
    this.sidebarOpen = false;
    this.notify();
  }

  toggleDarkMode() {
    this.darkMode = !this.darkMode;
    this.persist(); this.notify();
  }

  toggleSidebar() {
    this.sidebarOpen = !this.sidebarOpen;
    this.notify();
  }

  // Users
  addUser(data: Omit<User, 'id' | 'createdAt'>) {
    const user: User = { ...data, id: uuid(), createdAt: fmt(today) };
    this.users.push(user);
    this.addLog('Created', 'User', user.id, `Created staff account: ${user.name}`);
    this.persist(); this.notify();
    return user;
  }

  updateUser(id: string, data: Partial<User>) {
    const idx = this.users.findIndex(u => u.id === id);
    if (idx >= 0) {
      this.users[idx] = { ...this.users[idx], ...data };
      this.addLog('Updated', 'User', id, `Updated staff: ${this.users[idx].name}`);
      this.persist(); this.notify();
    }
  }

  deleteUser(id: string) {
    const user = this.users.find(u => u.id === id);
    this.users = this.users.filter(u => u.id !== id);
    if (user) this.addLog('Deleted', 'User', id, `Deleted staff: ${user.name}`);
    this.persist(); this.notify();
  }

  // Patients
  addPatient(data: Omit<Patient, 'id' | 'patientId' | 'createdAt' | 'updatedAt'>): Patient {
    const patient: Patient = {
      ...data,
      id: uuid(),
      patientId: generatePatientId(this.patients.length),
      createdAt: fmt(today),
      updatedAt: fmt(today),
    };
    this.patients.push(patient);
    this.addLog('Created', 'Patient', patient.id, `Created patient: ${patient.firstName} ${patient.lastName}`);
    this.persist(); this.notify();
    return patient;
  }

  updatePatient(id: string, data: Partial<Patient>) {
    const idx = this.patients.findIndex(p => p.id === id);
    if (idx >= 0) {
      this.patients[idx] = { ...this.patients[idx], ...data, updatedAt: fmt(today) };
      this.addLog('Updated', 'Patient', id, `Updated patient: ${this.patients[idx].firstName} ${this.patients[idx].lastName}`);
      this.persist(); this.notify();
    }
  }

  deletePatient(id: string) {
    const patient = this.patients.find(p => p.id === id);
    this.patients = this.patients.filter(p => p.id !== id);
    if (patient) this.addLog('Deleted', 'Patient', id, `Deleted patient: ${patient.firstName} ${patient.lastName}`);
    this.persist(); this.notify();
  }

  // Appointments
  addAppointment(data: Omit<Appointment, 'id' | 'appointmentId' | 'createdAt' | 'updatedAt'>): Appointment {
    const apt: Appointment = {
      ...data,
      id: uuid(),
      appointmentId: `APT-${String(this.appointments.length + 1).padStart(5, '0')}`,
      createdAt: fmt(today),
      updatedAt: fmt(today),
    };
    this.appointments.push(apt);
    this.addLog('Created', 'Appointment', apt.id, `Created appointment for ${apt.patientName} on ${apt.date}`);
    this.persist(); this.notify();
    return apt;
  }

  updateAppointment(id: string, data: Partial<Appointment>) {
    const idx = this.appointments.findIndex(a => a.id === id);
    if (idx >= 0) {
      this.appointments[idx] = { ...this.appointments[idx], ...data, updatedAt: fmt(today) };
      this.addLog('Updated', 'Appointment', id, `Updated appointment ${this.appointments[idx].appointmentId}: ${data.status || 'modified'}`);
      this.persist(); this.notify();
    }
  }

  deleteAppointment(id: string) {
    const apt = this.appointments.find(a => a.id === id);
    this.appointments = this.appointments.filter(a => a.id !== id);
    if (apt) this.addLog('Deleted', 'Appointment', id, `Deleted appointment ${apt.appointmentId}`);
    this.persist(); this.notify();
  }

  // Treatments
  addTreatment(data: Omit<Treatment, 'id' | 'createdAt'>): Treatment {
    const treatment: Treatment = { ...data, id: uuid(), createdAt: fmt(today) };
    this.treatments.push(treatment);
    this.addLog('Created', 'Treatment', treatment.id, `Added ${treatment.treatmentName} for ${treatment.patientName}`);
    this.persist(); this.notify();
    return treatment;
  }

  updateTreatment(id: string, data: Partial<Treatment>) {
    const idx = this.treatments.findIndex(t => t.id === id);
    if (idx >= 0) {
      this.treatments[idx] = { ...this.treatments[idx], ...data };
      this.addLog('Updated', 'Treatment', id, `Updated treatment: ${this.treatments[idx].treatmentName}`);
      this.persist(); this.notify();
    }
  }

  deleteTreatment(id: string) {
    const t = this.treatments.find(t => t.id === id);
    this.treatments = this.treatments.filter(t => t.id !== id);
    if (t) this.addLog('Deleted', 'Treatment', id, `Deleted treatment: ${t.treatmentName}`);
    this.persist(); this.notify();
  }

  // Invoices
  addInvoice(data: Omit<Invoice, 'id' | 'invoiceNumber' | 'createdAt'>): Invoice {
    const inv: Invoice = {
      ...data,
      id: uuid(),
      invoiceNumber: `INV-${String(this.invoices.length + 1).padStart(5, '0')}`,
      createdAt: fmt(today),
    };
    this.invoices.push(inv);
    this.addLog('Created', 'Invoice', inv.id, `Generated invoice ${inv.invoiceNumber} for ${inv.patientName}`);
    this.persist(); this.notify();
    return inv;
  }

  updateInvoice(id: string, data: Partial<Invoice>) {
    const idx = this.invoices.findIndex(i => i.id === id);
    if (idx >= 0) {
      this.invoices[idx] = { ...this.invoices[idx], ...data };
      this.addLog('Updated', 'Invoice', id, `Updated invoice ${this.invoices[idx].invoiceNumber}`);
      this.persist(); this.notify();
    }
  }

  addPayment(data: Omit<Payment, 'id'>): Payment {
    const payment: Payment = { ...data, id: uuid() };
    this.payments.push(payment);
    // Update invoice
    const inv = this.invoices.find(i => i.id === data.invoiceId);
    if (inv) {
      inv.paidAmount += data.amount;
      inv.dueAmount = inv.totalAmount - inv.paidAmount;
      inv.paymentStatus = inv.dueAmount <= 0 ? 'paid' : 'partial';
      this.addLog('Created', 'Payment', payment.id, `Payment of ${this.settings.currency}${data.amount} on invoice ${inv.invoiceNumber}`);
    }
    this.persist(); this.notify();
    return payment;
  }

  // Documents
  addDocument(data: Omit<Document, 'id' | 'createdAt'>): Document {
    const doc: Document = { ...data, id: uuid(), createdAt: new Date().toISOString() };
    this.documents.push(doc);
    this.addLog('Uploaded', 'Document', doc.id, `Uploaded ${doc.name}`);
    this.persist(); this.notify();
    return doc;
  }

  deleteDocument(id: string) {
    this.documents = this.documents.filter(d => d.id !== id);
    this.persist(); this.notify();
  }

  // Settings
  updateSettings(data: Partial<ClinicSettings>) {
    this.settings = { ...this.settings, ...data };
    this.addLog('Updated', 'Settings', undefined, 'Clinic settings updated');
    this.persist(); this.notify();
  }

  // Import
  addImportLog(data: Omit<ImportLog, 'id' | 'timestamp'>): ImportLog {
    const log: ImportLog = { ...data, id: uuid(), timestamp: new Date().toISOString() };
    this.importLogs.push(log);
    this.addLog('Imported', 'Data', log.id, `Imported ${data.imported} ${data.type} from ${data.fileName}`);
    this.persist(); this.notify();
    return log;
  }

  importPatients(patients: Omit<Patient, 'id' | 'patientId' | 'createdAt' | 'updatedAt'>[]) {
    let imported = 0;
    let skipped = 0;
    patients.forEach(p => {
      const exists = this.patients.find(ep => ep.mobile === p.mobile);
      if (!exists) {
        this.patients.push({
          ...p,
          id: uuid(),
          patientId: generatePatientId(this.patients.length),
          createdAt: fmt(today),
          updatedAt: fmt(today),
        });
        imported++;
      } else {
        skipped++;
      }
    });
    this.persist(); this.notify();
    return { imported, skipped };
  }

  // Dashboard stats
  getDashboardStats(): DashboardStats {
    const todayStr = fmt(today);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = fmt(tomorrow);
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

    const todayApts = this.appointments.filter(a => a.date === todayStr);
    const tomorrowApts = this.appointments.filter(a => a.date === tomorrowStr);
    // completed this month
    void this.appointments.filter(a => a.status === 'completed' && new Date(a.date) >= monthStart).length;
    const pendingFollowUps = this.appointments.filter(a => a.status === 'scheduled' && new Date(a.date) > today).length;
    const newPatientsThisMonth = this.patients.filter(p => new Date(p.createdAt) >= monthStart).length;

    const revenueToday = this.payments.filter(p => p.date === todayStr).reduce((s, p) => s + p.amount, 0);
    const revenueThisMonth = this.payments.filter(p => new Date(p.date) >= monthStart).reduce((s, p) => s + p.amount, 0);

    return {
      todayAppointments: todayApts.length,
      tomorrowAppointments: tomorrowApts.length,
      pendingFollowUps,
      newPatientsThisMonth,
      revenueToday,
      revenueThisMonth,
      totalPatients: this.patients.length,
      totalAppointments: this.appointments.length,
    };
  }

  getDoctors(): User[] {
    return this.users.filter(u => u.role === 'dentist' && u.active);
  }

  getPatientById(id: string): Patient | undefined {
    return this.patients.find(p => p.id === id);
  }

  getPatientAppointments(patientId: string): Appointment[] {
    return this.appointments.filter(a => a.patientId === patientId).sort((a, b) => b.date.localeCompare(a.date));
  }

  getPatientTreatments(patientId: string): Treatment[] {
    return this.treatments.filter(t => t.patientId === patientId).sort((a, b) => b.date.localeCompare(a.date));
  }

  getPatientInvoices(patientId: string): Invoice[] {
    return this.invoices.filter(i => i.patientId === patientId).sort((a, b) => b.date.localeCompare(a.date));
  }

  getPatientDocuments(patientId: string): Document[] {
    return this.documents.filter(d => d.patientId === patientId);
  }

  getInvoicePayments(invoiceId: string): Payment[] {
    return this.payments.filter(p => p.invoiceId === invoiceId);
  }

  // Reset (for testing)
  resetData() {
    localStorage.clear();
    const saved = this.listeners;
    const fresh = new Store();
    Object.assign(this, fresh);
    this.listeners = saved;
    this.currentPage = 'login';
    this.currentUser = null;
    this.persist();
    this.notify();
  }
}

export const store = new Store();
