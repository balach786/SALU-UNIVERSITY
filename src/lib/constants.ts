export const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec';

export const APP_NAME = 'Shah Abdul Latif University Admission Portal';
export const APP_SHORT_NAME = 'SALU';
export const UNIVERSITY_NAME = 'Shah Abdul Latif University, Shahdadkot Campus';
export const UNIVERSITY_CHAIRMAN = 'Roshan Ali Umrani';
export const UNIVERSITY_LOGO = '/logo.svg';

export const SESSION_TIMEOUT = 30 * 60 * 1000; // 30 minutes

export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
export const ALLOWED_FILE_TYPES = [
  'image/jpeg',
  'image/png',
  'application/pdf',
  'image/webp',
];

export const DOCUMENT_TYPE_LABELS: Record<string, string> = {
  cnic: 'CNIC / Smart Card',
  domicile: 'Domicile',
  matric_certificate: 'Matric Certificate',
  intermediate_certificate: 'Intermediate Certificate',
  bachelor_degree: "Bachelor's Degree",
  master_degree: "Master's Degree",
  passport_photo: 'Passport Size Photo',
  father_cnic: "Father's CNIC",
  domicile_certificate: 'Domicile Certificate',
  migration_certificate: 'Migration Certificate',
  character_certificate: 'Character Certificate',
  equivalence_certificate: 'Equivalence Certificate',
  other: 'Other Document',
};

export const APPLICATION_STEPS = [
  { id: 1, label: 'Personal Info', path: '/apply/personal' },
  { id: 2, label: 'Program Selection', path: '/apply/program' },
  { id: 3, label: 'Qualifications', path: '/apply/qualifications' },
  { id: 4, label: 'Documents', path: '/apply/documents' },
  { id: 5, label: 'Preview', path: '/apply/preview' },
  { id: 6, label: 'Submit', path: '/apply/submit' },
] as const;

export const PROVINCES = [
  'Punjab',
  'Sindh',
  'Khyber Pakhtunkhwa',
  'Balochistan',
  'Islamabad Capital Territory',
  'Gilgit-Baltistan',
  'Azad Jammu and Kashmir',
] as const;

export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as const;

export const RELIGIONS = ['Islam', 'Christianity', 'Hinduism', 'Sikhism', 'Other'] as const;

export const DEGREE_LEVELS = ['Undergraduate', 'Graduate', 'Postgraduate', 'PhD'] as const;
