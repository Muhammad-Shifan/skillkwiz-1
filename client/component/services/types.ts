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
  email?: string;
  department: string;
  phone: string;
  authorizedToPay?: 'Yes' | 'No' | '';
  photoName?: string;
  photoPreviewUrl: string | null;
}

export interface EmployerProfileState {
  firstName: string;
  lastName: string;
  name: string;
  company: string;
  email: string;
  department: string;
  contactNo: string;
  authorizedToPay: 'Yes' | 'No' | '';
  photoName: string;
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
