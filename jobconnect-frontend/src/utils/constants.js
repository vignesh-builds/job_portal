export const ROLES = {
  JOB_SEEKER: 'JOB_SEEKER',
  RECRUITER: 'RECRUITER',
  ADMIN: 'ADMIN',
};

export const JOB_TYPES = [
  { value: 'FULL_TIME', label: 'Full-Time' },
  { value: 'PART_TIME', label: 'Part-Time' },
  { value: 'INTERNSHIP', label: 'Internship' },
  { value: 'CONTRACT', label: 'Contract' },
  { value: 'REMOTE', label: 'Remote' },
];

export const WORK_MODES = [
  { value: 'ON_SITE', label: 'On-site' },
  { value: 'REMOTE', label: 'Remote' },
  { value: 'HYBRID', label: 'Hybrid' },
];

export const EXPERIENCE_LEVELS = [
  { value: 'FRESHER', label: 'Fresher (0-1 yrs)' },
  { value: 'JUNIOR', label: 'Junior (1-3 yrs)' },
  { value: 'MID', label: 'Mid-Level (3-5 yrs)' },
  { value: 'SENIOR', label: 'Senior (5-8 yrs)' },
  { value: 'LEAD', label: 'Lead / Architect (8+ yrs)' },
];

export const APPLICATION_STATUSES = [
  'APPLIED',
  'UNDER_REVIEW',
  'SHORTLISTED',
  'INTERVIEW_SCHEDULED',
  'REJECTED',
  'HIRED',
  'WITHDRAWN',
];

export const BACKEND_BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8080';
