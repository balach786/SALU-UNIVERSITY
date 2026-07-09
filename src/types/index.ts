export interface User {
  id: string;
  email: string;
  password: string;
  role: 'applicant' | 'admin';
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
}

export interface Applicant {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  cnic: string;
  dob: string;
  gender: 'male' | 'female' | 'other';
  phone: string;
  email: string;
  address: string;
  city: string;
  province: string;
  country: string;
  profilePicture?: string;
  fatherName: string;
  fatherCnic: string;
  fatherPhone: string;
  fatherOccupation: string;
  domicile: string;
  religion: string;
  bloodGroup: string;
  disability: string;
  isProfileComplete: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Department {
  id: string;
  name: string;
  shortName: string;
  code: string;
  description: string;
  headName: string;
  headEmail: string;
  contactNumber: string;
  officeLocation: string;
  displayOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ProgramLevel = 'Undergraduate' | 'Graduate' | 'Postgraduate' | 'PhD';
export type ProgramStatus = 'open' | 'closed';
export type ShiftType = 'Morning' | 'Evening' | 'Both';

export interface MeritCalculation {
  matricWeight: number;   // percentage 0-100
  intermediateWeight: number;
  bachelorWeight: number;
  masterWeight: number;
  entryTestWeight: number;
  interviewWeight: number;
}

export interface Program {
  id: string;
  name: string;
  code: string;
  departmentId: string;
  level: ProgramLevel;
  duration: string;
  totalSeats: number;
  admissionFee: number;
  eligibility: string;
  admissionStartDate: string;
  admissionEndDate: string;
  shifts: ShiftType;
  status: ProgramStatus;
  meritCalculation: MeritCalculation;
  description: string;
  displayOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;

  // Legacy compat aliases used by some existing pages
  seats: number;
  fee: number;
}

export interface Application {
  id: string;
  applicantId: string;
  programId: string;
  departmentId: string;
  status: 'draft' | 'submitted' | 'under_review' | 'documents_verified' | 'fee_pending' | 'fee_paid' | 'merit_listed' | 'admitted' | 'rejected';
  applicationNumber: string;
  shift: 'Morning' | 'Evening';
  isSelfFinanced: boolean;
  previousQualification: Qualification[];
  documents: DocumentRecord[];
  paymentId?: string;
  meritScore?: number;
  meritRank?: number;
  remarks?: string;
  submittedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Qualification {
  id: string;
  applicationId: string;
  degree: string;
  board: string;
  passingYear: string;
  obtainedMarks: number;
  totalMarks: number;
  percentage: number;
  grade: string;
}

export interface DocumentRecord {
  id: string;
  applicationId: string;
  documentType: DocumentType;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  mimeType: string;
  uploadedAt: string;
  verifiedAt?: string;
  verifiedBy?: string;
  status: 'pending' | 'verified' | 'rejected';
  remarks?: string;
}

export type DocumentType =
  | 'cnic'
  | 'domicile'
  | 'matric_certificate'
  | 'intermediate_certificate'
  | 'bachelor_degree'
  | 'master_degree'
  | 'passport_photo'
  | 'father_cnic'
  | 'domicile_certificate'
  | 'migration_certificate'
  | 'character_certificate'
  | 'equivalence_certificate'
  | 'other';

export interface Payment {
  id: string;
  applicationId: string;
  applicantId: string;
  challanNumber: string;
  amount: number;
  bankName: string;
  accountNumber: string;
  status: 'pending' | 'paid' | 'failed' | 'expired';
  paidAt?: string;
  createdAt: string;
  expiresAt: string;
  verifiedAt?: string;
  verifiedBy?: string;
}

export interface MeritListEntry {
  id: string;
  programId: string;
  applicantId: string;
  applicationId: string;
  meritScore: number;
  meritRank: number;
  listNumber: number;
  status: 'selected' | 'waitlisted' | 'not_selected';
  createdAt: string;
}

export interface NotificationRecord {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  isRead: boolean;
  link?: string;
  createdAt: string;
}

export interface AppSettings {
  id: string;
  key: string;
  value: string;
  updatedAt: string;
}

export interface LogEntry {
  id: string;
  userId: string;
  action: string;
  details: string;
  ip: string;
  createdAt: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  confirmPassword: string;
  role: 'applicant';
}

export interface AuthResponse {
  success: boolean;
  token: string;
  user: Pick<User, 'id' | 'email' | 'role'>;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface DashboardStats {
  totalApplicants: number;
  totalApplications: number;
  pendingVerifications: number;
  totalPrograms: number;
  activePrograms: number;
  closedPrograms: number;
  totalDepartments: number;
  activeDepartments: number;
  paidFees: number;
  meritListed: number;
  admitted: number;
  revenue: number;
  applicationsPerDepartment: { departmentId: string; departmentName: string; count: number }[];
  applicationsPerProgram: { programId: string; programName: string; count: number }[];
}

export type SortDirection = 'asc' | 'desc';

export interface PaginationParams {
  page: number;
  limit: number;
  search?: string;
  sortBy?: string;
  sortDirection?: SortDirection;
}
