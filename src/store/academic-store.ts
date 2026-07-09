import { create } from 'zustand';
import type { Department, Program, ProgramLevel, ProgramStatus, ShiftType, MeritCalculation } from '@/types';

/* ------------------------------------------------------------------ */
/*  Seed data — will be persisted to localStorage so admins can edit  */
/* ------------------------------------------------------------------ */

const SEED_DEPARTMENTS: Department[] = [
  {
    id: 'dept-1',
    name: 'Computer Science',
    shortName: 'BSCS',
    code: 'CS',
    description: 'The Department of Computer Science offers programs in computing, software development, and information technology.',
    headName: 'Roshan Ali Umrani',
    headEmail: 'chairman.cs@salu.edu.pk',
    contactNumber: '+92-747-660201',
    officeLocation: 'Admin Block, Room 101',
    displayOrder: 1,
    isActive: true,
    createdAt: '2025-01-15T08:00:00.000Z',
    updatedAt: '2026-06-01T10:00:00.000Z',
  },
  {
    id: 'dept-2',
    name: 'English',
    shortName: 'ENG',
    code: 'ENG',
    description: 'The Department of English focuses on literature, linguistics, and language teaching with undergraduate programs.',
    headName: 'Dr. Abdul Rasool',
    headEmail: 'chairman.eng@salu.edu.pk',
    contactNumber: '+92-747-660202',
    officeLocation: 'Arts Block, Room 201',
    displayOrder: 2,
    isActive: true,
    createdAt: '2025-01-15T08:00:00.000Z',
    updatedAt: '2026-06-02T10:00:00.000Z',
  },
  {
    id: 'dept-3',
    name: 'Business Administration',
    shortName: 'BBA',
    code: 'BBA',
    description: 'The Department of Business Administration prepares future business leaders with programs in management, marketing, finance, and entrepreneurship.',
    headName: 'Dr. Muhammad Yousuf',
    headEmail: 'chairman.bba@salu.edu.pk',
    contactNumber: '+92-747-660203',
    officeLocation: 'Commerce Block, Room 105',
    displayOrder: 3,
    isActive: true,
    createdAt: '2025-01-15T08:00:00.000Z',
    updatedAt: '2026-06-03T10:00:00.000Z',
  },
];

const DEFAULT_MERIT: MeritCalculation = {
  matricWeight: 20,
  intermediateWeight: 50,
  bachelorWeight: 0,
  masterWeight: 0,
  entryTestWeight: 30,
  interviewWeight: 0,
};

const SEED_PROGRAMS: Program[] = [
  {
    id: 'prog-1', name: 'BS Computer Science', code: 'BSCS', departmentId: 'dept-1',
    level: 'Undergraduate', duration: '4 Years', totalSeats: 60, admissionFee: 25000,
    eligibility: 'Intermediate (Pre-Engineering / General Science / ICS) with minimum 50% marks',
    admissionStartDate: '2026-06-01', admissionEndDate: '2026-08-15',
    shifts: 'Morning', status: 'open', meritCalculation: { ...DEFAULT_MERIT },
    description: 'A comprehensive 4-year program covering algorithms, programming, databases, AI, and software engineering.',
    displayOrder: 1, isActive: true,
    createdAt: '2025-01-15T08:00:00.000Z', updatedAt: '2026-07-01T10:00:00.000Z',
    seats: 60, fee: 25000,
  },
  {
    id: 'prog-2', name: 'BS English', code: 'BSENG', departmentId: 'dept-2',
    level: 'Undergraduate', duration: '4 Years', totalSeats: 40, admissionFee: 20000,
    eligibility: 'Intermediate (any discipline) with minimum 50% marks',
    admissionStartDate: '2026-06-01', admissionEndDate: '2026-08-15',
    shifts: 'Morning', status: 'open', meritCalculation: { ...DEFAULT_MERIT },
    description: 'A 4-year program covering English literature, linguistics, and language teaching methodologies.',
    displayOrder: 1, isActive: true,
    createdAt: '2025-01-15T08:00:00.000Z', updatedAt: '2026-07-01T10:00:00.000Z',
    seats: 40, fee: 20000,
  },
  {
    id: 'prog-3', name: 'BS Business Administration', code: 'BBA', departmentId: 'dept-3',
    level: 'Undergraduate', duration: '4 Years', totalSeats: 50, admissionFee: 25000,
    eligibility: 'Intermediate (any discipline) with minimum 50% marks',
    admissionStartDate: '2026-06-01', admissionEndDate: '2026-08-15',
    shifts: 'Both', status: 'open', meritCalculation: { ...DEFAULT_MERIT },
    description: 'Develops business acumen in management, finance, marketing, and human resources.',
    displayOrder: 1, isActive: true,
    createdAt: '2025-01-15T08:00:00.000Z', updatedAt: '2026-07-01T10:00:00.000Z',
    seats: 50, fee: 25000,
  },
];

/* ------------------------------------------------------------------ */
/*  Demo applications for per-department / per-program counting        */
/* ------------------------------------------------------------------ */

const SEED_APP_COUNTS: Record<string, number> = {
  'dept-1': 87,
  'dept-2': 64,
  'dept-3': 73,
  'prog-1': 87,
  'prog-2': 64,
  'prog-3': 73,
};

/* ------------------------------------------------------------------ */
/*  Store                                                              */
/* ------------------------------------------------------------------ */

const STORAGE_KEY_DEPTS = 'uap_departments';
const STORAGE_KEY_PROGS = 'uap_programs';
const STORAGE_KEY_COUNTS = 'uap_app_counts';

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch { /* ignore */ }
  return fallback;
}

function saveToStorage<T>(key: string, data: T) {
  try { localStorage.setItem(key, JSON.stringify(data)); } catch { /* ignore */ }
}

interface AcademicState {
  departments: Department[];
  programs: Program[];
  applicationCounts: Record<string, number>;

  // Department actions
  addDepartment: (dept: Omit<Department, 'id' | 'createdAt' | 'updatedAt'>) => Department;
  updateDepartment: (id: string, data: Partial<Department>) => void;
  deleteDepartment: (id: string) => void;
  toggleDepartmentStatus: (id: string) => void;
  getActiveDepartments: () => Department[];
  getDepartmentById: (id: string) => Department | undefined;
  getApplicantCountForDept: (deptId: string) => number;

  // Program actions
  addProgram: (prog: Omit<Program, 'id' | 'createdAt' | 'updatedAt' | 'seats' | 'fee'>) => Program;
  updateProgram: (id: string, data: Partial<Program>) => void;
  deleteProgram: (id: string) => void;
  toggleProgramStatus: (id: string) => void;
  openAdmissions: (id: string) => void;
  closeAdmissions: (id: string) => void;
  getProgramsByDepartment: (deptId: string) => Program[];
  getOpenProgramsByDepartment: (deptId: string) => Program[];
  getProgramById: (id: string) => Program | undefined;
  getApplicantCountForProgram: (progId: string) => number;

  // Validation
  isDepartmentNameDuplicate: (name: string, excludeId?: string) => boolean;
  isDepartmentCodeDuplicate: (code: string, excludeId?: string) => boolean;
  isProgramCodeDuplicate: (code: string, excludeId?: string) => boolean;
  departmentHasLinkedPrograms: (deptId: string) => boolean;
  departmentHasLinkedApplications: (deptId: string) => boolean;

  // Hydrate
  hydrate: () => void;
}

export const useAcademicStore = create<AcademicState>((set, get) => ({
  departments: loadFromStorage(STORAGE_KEY_DEPTS, SEED_DEPARTMENTS),
  programs: loadFromStorage(STORAGE_KEY_PROGS, SEED_PROGRAMS),
  applicationCounts: loadFromStorage(STORAGE_KEY_COUNTS, SEED_APP_COUNTS),

  hydrate: () => {
    set({
      departments: loadFromStorage(STORAGE_KEY_DEPTS, SEED_DEPARTMENTS),
      programs: loadFromStorage(STORAGE_KEY_PROGS, SEED_PROGRAMS),
      applicationCounts: loadFromStorage(STORAGE_KEY_COUNTS, SEED_APP_COUNTS),
    });
  },

  /* ---------- Department actions ---------- */

  addDepartment: (data) => {
    const now = new Date().toISOString();
    const dept: Department = {
      ...data,
      id: `dept-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: now,
      updatedAt: now,
    };
    const departments = [...get().departments, dept];
    set({ departments });
    saveToStorage(STORAGE_KEY_DEPTS, departments);
    return dept;
  },

  updateDepartment: (id, data) => {
    const departments = get().departments.map((d) =>
      d.id === id ? { ...d, ...data, updatedAt: new Date().toISOString() } : d
    );
    set({ departments });
    saveToStorage(STORAGE_KEY_DEPTS, departments);
  },

  deleteDepartment: (id) => {
    const departments = get().departments.filter((d) => d.id !== id);
    // Also remove linked programs
    const programs = get().programs.filter((p) => p.departmentId !== id);
    set({ departments, programs });
    saveToStorage(STORAGE_KEY_DEPTS, departments);
    saveToStorage(STORAGE_KEY_PROGS, programs);
  },

  toggleDepartmentStatus: (id) => {
    const departments = get().departments.map((d) =>
      d.id === id ? { ...d, isActive: !d.isActive, updatedAt: new Date().toISOString() } : d
    );
    set({ departments });
    saveToStorage(STORAGE_KEY_DEPTS, departments);
  },

  getActiveDepartments: () => get().departments.filter((d) => d.isActive).sort((a, b) => a.displayOrder - b.displayOrder),

  getDepartmentById: (id) => get().departments.find((d) => d.id === id),

  getApplicantCountForDept: (deptId) => get().applicationCounts[deptId] || 0,

  /* ---------- Program actions ---------- */

  addProgram: (data) => {
    const now = new Date().toISOString();
    const prog: Program = {
      ...data,
      seats: data.totalSeats,
      fee: data.admissionFee,
      id: `prog-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: now,
      updatedAt: now,
    };
    const programs = [...get().programs, prog];
    set({ programs });
    saveToStorage(STORAGE_KEY_PROGS, programs);
    return prog;
  },

  updateProgram: (id, data) => {
    const programs = get().programs.map((p) => {
      if (p.id !== id) return p;
      const updated = { ...p, ...data, updatedAt: new Date().toISOString() };
      if (data.totalSeats !== undefined) updated.seats = data.totalSeats;
      if (data.admissionFee !== undefined) updated.fee = data.admissionFee;
      return updated;
    });
    set({ programs });
    saveToStorage(STORAGE_KEY_PROGS, programs);
  },

  deleteProgram: (id) => {
    const programs = get().programs.filter((p) => p.id !== id);
    set({ programs });
    saveToStorage(STORAGE_KEY_PROGS, programs);
  },

  toggleProgramStatus: (id) => {
    const programs = get().programs.map((p) => {
      if (p.id !== id) return p;
      const newStatus: ProgramStatus = p.status === 'open' ? 'closed' : 'open';
      return { ...p, status: newStatus, updatedAt: new Date().toISOString() };
    });
    set({ programs });
    saveToStorage(STORAGE_KEY_PROGS, programs);
  },

  openAdmissions: (id) => {
    get().updateProgram(id, { status: 'open' });
  },

  closeAdmissions: (id) => {
    get().updateProgram(id, { status: 'closed' });
  },

  getProgramsByDepartment: (deptId) =>
    get().programs.filter((p) => p.departmentId === deptId).sort((a, b) => a.displayOrder - b.displayOrder),

  getOpenProgramsByDepartment: (deptId) =>
    get()
      .programs.filter((p) => p.departmentId === deptId && p.isActive && p.status === 'open')
      .sort((a, b) => a.displayOrder - b.displayOrder),

  getProgramById: (id) => get().programs.find((p) => p.id === id),

  getApplicantCountForProgram: (progId) => get().applicationCounts[progId] || 0,

  /* ---------- Validation ---------- */

  isDepartmentNameDuplicate: (name, excludeId) =>
    get().departments.some((d) => d.name.toLowerCase() === name.toLowerCase() && d.id !== excludeId),

  isDepartmentCodeDuplicate: (code, excludeId) =>
    get().departments.some((d) => d.code.toLowerCase() === code.toLowerCase() && d.id !== excludeId),

  isProgramCodeDuplicate: (code, excludeId) =>
    get().programs.some((p) => p.code.toLowerCase() === code.toLowerCase() && p.id !== excludeId),

  departmentHasLinkedPrograms: (deptId) =>
    get().programs.some((p) => p.departmentId === deptId),

  departmentHasLinkedApplications: (deptId) =>
    (get().applicationCounts[deptId] || 0) > 0,
}));
