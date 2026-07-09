import { apiClient } from './client';
import type {
  Applicant,
  Application,
  Qualification,
  DocumentRecord,
  DocumentType,
  Payment,
  DashboardStats,
  Program,
  Department,
  MeritListEntry,
  NotificationRecord,
  AppSettings,
  LogEntry,
} from '@/types';

function toRecord(params?: Record<string, unknown>): Record<string, string> | undefined {
  if (!params) return undefined;
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) {
      result[key] = String(value);
    }
  }
  return result;
}

export const applicantApi = {
  getProfile: () =>
    apiClient.get<Applicant>('/applicants/profile'),

  updateProfile: (data: Partial<Applicant>) =>
    apiClient.put<Applicant>('/applicants/profile', data),

  getApplications: () =>
    apiClient.get<Application[]>('/applicants/applications'),

  getApplication: (id: string) =>
    apiClient.get<Application>(`/applicants/applications/${id}`),

  createApplication: (data: Partial<Application>) =>
    apiClient.post<Application>('/applicants/applications', data),

  updateApplication: (id: string, data: Partial<Application>) =>
    apiClient.put<Application>(`/applicants/applications/${id}`, data),

  submitApplication: (id: string) =>
    apiClient.post<Application>(`/applicants/applications/${id}/submit`),

  addQualification: (applicationId: string, data: Omit<Qualification, 'id' | 'applicationId'>) =>
    apiClient.post<Qualification>(`/applicants/applications/${applicationId}/qualifications`, data),

  updateQualification: (applicationId: string, qualificationId: string, data: Partial<Qualification>) =>
    apiClient.put<Qualification>(`/applicants/applications/${applicationId}/qualifications/${qualificationId}`, data),

  deleteQualification: (applicationId: string, qualificationId: string) =>
    apiClient.delete<Qualification>(`/applicants/applications/${applicationId}/qualifications/${qualificationId}`),

  uploadDocument: (applicationId: string, file: File, documentType: DocumentType) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('documentType', documentType);
    return apiClient.upload<DocumentRecord>(`/applicants/applications/${applicationId}/documents`, formData);
  },

  deleteDocument: (applicationId: string, documentId: string) =>
    apiClient.delete<DocumentRecord>(`/applicants/applications/${applicationId}/documents/${documentId}`),

  getFeeChallan: (applicationId: string) =>
    apiClient.get<Payment>(`/applicants/applications/${applicationId}/challan`),

  getPayments: () =>
    apiClient.get<Payment[]>('/applicants/payments'),

  getMeritStatus: (applicationId: string) =>
    apiClient.get<{ rank: number; score: number; status: string }>(`/applicants/applications/${applicationId}/merit`),
};

export const adminApi = {
  getDashboardStats: () =>
    apiClient.get<DashboardStats>('/admin/dashboard'),

  getApplicants: (params?: Record<string, unknown>) =>
    apiClient.get<Applicant[]>('/admin/applicants', toRecord(params)),

  getApplicant: (id: string) =>
    apiClient.get<Applicant>(`/admin/applicants/${id}`),

  getApplications: (params?: Record<string, unknown>) =>
    apiClient.get<Application[]>('/admin/applications', toRecord(params)),

  getApplication: (id: string) =>
    apiClient.get<Application>(`/admin/applications/${id}/application`),

  updateApplicationStatus: (id: string, status: string, remarks?: string) =>
    apiClient.put(`/admin/applications/${id}/status`, { status, remarks }),

  verifyDocument: (applicationId: string, documentId: string, status: 'verified' | 'rejected', remarks?: string) =>
    apiClient.put(`/admin/applications/${applicationId}/documents/${documentId}/verify`, { status, remarks }),

  verifyPayment: (paymentId: string) =>
    apiClient.put(`/admin/payments/${paymentId}/verify`),

  getPrograms: () =>
    apiClient.get<Program[]>('/admin/programs'),

  createProgram: (data: Partial<Program>) =>
    apiClient.post<Program>('/admin/programs', data),

  updateProgram: (id: string, data: Partial<Program>) =>
    apiClient.put<Program>(`/admin/programs/${id}`, data),

  deleteProgram: (id: string) =>
    apiClient.delete(`/admin/programs/${id}`),

  getDepartments: () =>
    apiClient.get<Department[]>('/admin/departments'),

  createDepartment: (data: Partial<Department>) =>
    apiClient.post<Department>('/admin/departments', data),

  updateDepartment: (id: string, data: Partial<Department>) =>
    apiClient.put<Department>(`/admin/departments/${id}`, data),

  deleteDepartment: (id: string) =>
    apiClient.delete(`/admin/departments/${id}`),

  generateMeritList: (programId: string, listNumber: number) =>
    apiClient.post<MeritListEntry[]>('/admin/merit-lists/generate', { programId, listNumber }),

  getMeritLists: (programId?: string) =>
    apiClient.get<MeritListEntry[]>('/admin/merit-lists', programId ? { programId } : undefined),

  getPayments: (params?: Record<string, unknown>) =>
    apiClient.get<Payment[]>('/admin/payments', toRecord(params)),

  getNotifications: () =>
    apiClient.get<NotificationRecord[]>('/admin/notifications'),

  createNotification: (data: Partial<NotificationRecord>) =>
    apiClient.post<NotificationRecord>('/admin/notifications', data),

  exportReport: (type: 'applicants' | 'applications' | 'payments' | 'merit', format: 'pdf' | 'excel' | 'csv') =>
    apiClient.get<Blob>(`/admin/reports/${type}`, { format }),

  getSettings: () =>
    apiClient.get<AppSettings[]>('/admin/settings'),

  updateSetting: (key: string, value: string) =>
    apiClient.put('/admin/settings', { key, value }),

  getLogs: (params?: Record<string, unknown>) =>
    apiClient.get<LogEntry[]>('/admin/logs', toRecord(params)),
};

export const publicApi = {
  getPrograms: () =>
    apiClient.get<Program[]>('/public/programs'),

  getDepartments: () =>
    apiClient.get<Department[]>('/public/departments'),

  getMeritLists: (programId?: string) =>
    apiClient.get<MeritListEntry[]>('/public/merit-lists', programId ? { programId } : undefined),

  getNotifications: () =>
    apiClient.get<NotificationRecord[]>('/public/announcements'),

  getFAQs: () =>
    apiClient.get<{ question: string; answer: string }[]>('/public/faqs'),

  submitContact: (data: { name: string; email: string; subject: string; message: string }) =>
    apiClient.post<{ message: string }>('/public/contact', data),
};
