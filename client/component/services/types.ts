export type ServiceStep =
  | 'login'
  | 'register'
  | 'success'
  | 'schedule'
  | 'employerDashboard';

export type UserRole = 'employee' | 'employer';

export type DashboardTab = 'profile' | 'assessment' | 'candidates';

export interface EmployerProfileData {
  firstName: string;
  lastName: string;
  companyName: string;
  department: string;
  phone: string;
  photoPreviewUrl: string | null;
}

export interface EmployerProfileState {
  name: string;
  company: string;
  department: string;
  contactNo: string;
  photoUrl: string | null;
}

export interface Candidate {
  id: number;
  name: string;
  company: string;
  email: string;
  phone: string;
  skills: string[];
  percentile: number;
  location: string;
  gender: 'Male' | 'Female';
  jobFamily: string;
  avatarLetter: string;
  avatarBg: string;
}
