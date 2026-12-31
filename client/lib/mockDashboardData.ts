import { CANDIDATE_SEED_DATA } from '@/lib/candidateSeedData';

export type DashboardStatus =
  | 'Pending'
  | 'Scheduled'
  | 'Approved'
  | 'Reviewed'
  | 'Completed';

export interface RegistrationRecord {
  id: string;
  name: string;
  email: string;
  role: 'employee' | 'employer';
  company: string;
  department: string;
  phone: string;
  resumeId?: string;
  resumeFileName?: string;
  submittedAt: string;
  status: DashboardStatus;
}

export interface ScheduledAssessmentRecord {
  id: string;
  candidateName: string;
  candidateEmail: string;
  employer: string;
  authorizedSkills: string;
  country: string;
  zipCode: string;
  testingCentre: string;
  date: string;
  time: string;
  status: DashboardStatus;
}

export interface EmployerRequestRecord {
  id: string;
  candidateName: string;
  candidateEmail: string;
  candidatePhone: string;
  idType: string;
  maskedId: string;
  resumeId?: string;
  resumeFileName: string;
  selectedSkills: string;
  employerEmail: string;
  submittedAt: string;
  status: DashboardStatus;
}

export interface CandidateScorecardRecord {
  id: string;
  candidateName: string;
  email: string;
  phone: string;
  company: string;
  location: string;
  jobFamily: string;
  percentileScore?: number;
  assessedSkills: string[];
  resumeId?: string;
  resumeFileName?: string;
  status: DashboardStatus;
}

export interface DashboardData {
  registrations: RegistrationRecord[];
  scheduledAssessments: ScheduledAssessmentRecord[];
  employerRequests: EmployerRequestRecord[];
  scorecards: CandidateScorecardRecord[];
}

function resolveSeedScorecardStatus(percentile: number): DashboardStatus {
  if (percentile >= 90) {
    return 'Completed';
  }
  if (percentile >= 86) {
    return 'Approved';
  }
  return 'Reviewed';
}

const SEED_SCORECARDS: CandidateScorecardRecord[] = CANDIDATE_SEED_DATA.map(
  (candidate) => ({
    id: `sc-${candidate.id}`,
    candidateName: candidate.name,
    email: candidate.email,
    phone: candidate.phone,
    company: candidate.company,
    location: candidate.location,
    jobFamily: candidate.jobFamily,
    percentileScore: candidate.percentile,
    assessedSkills: [...candidate.skills],
    status: resolveSeedScorecardStatus(candidate.percentile),
  })
);

const SEED_CANDIDATE_REGISTRATIONS: RegistrationRecord[] =
  CANDIDATE_SEED_DATA.map((candidate, index) => ({
    id: `reg-cand-${candidate.id}`,
    name: candidate.name,
    email: candidate.email,
    role: 'employee',
    company: candidate.company,
    department: candidate.jobFamily,
    phone: candidate.phone,
    submittedAt: `2026-12-${String(30 - Math.floor(index / 2)).padStart(2, '0')} 09:${String(15 + index * 5).padStart(2, '0')}`,
    status: index === 4 ? 'Pending' : 'Approved',
  }));

const SEED_EMPLOYER_REGISTRATIONS: RegistrationRecord[] = [
  {
    id: 'reg-emp-1',
    name: 'SkillKwiz Talent Team',
    email: 'talent@skillkwizz.com',
    role: 'employer',
    company: 'SkillKwiz',
    department: 'Human Resources',
    phone: '9845001101',
    submittedAt: '2026-12-28 11:00',
    status: 'Approved',
  },
  {
    id: 'reg-emp-2',
    name: 'TechNova Hiring',
    email: 'hiring@technova.com',
    role: 'employer',
    company: 'TechNova',
    department: 'Engineering',
    phone: '9845001102',
    submittedAt: '2026-12-28 14:30',
    status: 'Approved',
  },
  {
    id: 'reg-emp-3',
    name: 'CloudCore Recruitment',
    email: 'careers@cloudcore.com',
    role: 'employer',
    company: 'CloudCore',
    department: 'Engineering',
    phone: '9845001103',
    submittedAt: '2026-12-27 16:15',
    status: 'Approved',
  },
  {
    id: 'reg-emp-4',
    name: 'PixelCraft Studio HR',
    email: 'hr@pixelcraft.com',
    role: 'employer',
    company: 'PixelCraft',
    department: 'Product',
    phone: '9845001104',
    submittedAt: '2026-12-27 10:45',
    status: 'Reviewed',
  },
  {
    id: 'reg-emp-5',
    name: 'DataPulse Talent',
    email: 'talent@datapulse.com',
    role: 'employer',
    company: 'DataPulse',
    department: 'Engineering',
    phone: '9845001105',
    submittedAt: '2026-12-26 15:20',
    status: 'Approved',
  },
];

export const DEFAULT_DASHBOARD_DATA: DashboardData = {
  registrations: [
    ...SEED_CANDIDATE_REGISTRATIONS,
    ...SEED_EMPLOYER_REGISTRATIONS,
  ],
  scheduledAssessments: [
    {
      id: 'sa-301',
      candidateName: CANDIDATE_SEED_DATA[0].name,
      candidateEmail: CANDIDATE_SEED_DATA[0].email,
      employer: CANDIDATE_SEED_DATA[0].company,
      authorizedSkills: CANDIDATE_SEED_DATA[0].skills.join(', '),
      country: 'India',
      zipCode: '110001',
      testingCentre: 'Centre 1',
      date: '2027-01-05',
      time: '10:30',
      status: 'Scheduled',
    },
    {
      id: 'sa-302',
      candidateName: CANDIDATE_SEED_DATA[1].name,
      candidateEmail: CANDIDATE_SEED_DATA[1].email,
      employer: CANDIDATE_SEED_DATA[1].company,
      authorizedSkills: CANDIDATE_SEED_DATA[1].skills.join(', '),
      country: 'India',
      zipCode: '110002',
      testingCentre: 'Centre 2',
      date: '2027-01-06',
      time: '14:00',
      status: 'Scheduled',
    },
    {
      id: 'sa-303',
      candidateName: CANDIDATE_SEED_DATA[2].name,
      candidateEmail: CANDIDATE_SEED_DATA[2].email,
      employer: CANDIDATE_SEED_DATA[2].company,
      authorizedSkills: CANDIDATE_SEED_DATA[2].skills.join(', '),
      country: 'India',
      zipCode: '110001',
      testingCentre: 'Centre 3',
      date: '2026-12-28',
      time: '11:00',
      status: 'Completed',
    },
    {
      id: 'sa-304',
      candidateName: CANDIDATE_SEED_DATA[3].name,
      candidateEmail: CANDIDATE_SEED_DATA[3].email,
      employer: CANDIDATE_SEED_DATA[3].company,
      authorizedSkills: CANDIDATE_SEED_DATA[3].skills.join(', '),
      country: 'India',
      zipCode: '110002',
      testingCentre: 'Centre 1',
      date: '2027-01-08',
      time: '15:30',
      status: 'Pending',
    },
  ],
  employerRequests: [
    {
      id: 'er-401',
      candidateName: CANDIDATE_SEED_DATA[12].name,
      candidateEmail: CANDIDATE_SEED_DATA[12].email,
      candidatePhone: CANDIDATE_SEED_DATA[12].phone,
      idType: 'PAN Card',
      maskedId: 'XXXXXX4321',
      resumeFileName: 'sneha_reddy_resume.pdf',
      selectedSkills: `Job Family: ${CANDIDATE_SEED_DATA[12].jobFamily} | Skills: ${CANDIDATE_SEED_DATA[12].skills.join(', ')}`,
      employerEmail: 'hr@pixelcraft.com',
      submittedAt: '2026-12-30 11:05',
      status: 'Pending',
    },
    {
      id: 'er-402',
      candidateName: CANDIDATE_SEED_DATA[6].name,
      candidateEmail: CANDIDATE_SEED_DATA[6].email,
      candidatePhone: CANDIDATE_SEED_DATA[6].phone,
      idType: 'Aadhaar Card',
      maskedId: 'XXXXXXXX7890',
      resumeFileName: 'ravi_kumar_cv.docx',
      selectedSkills: `Job Family: ${CANDIDATE_SEED_DATA[6].jobFamily} | Skills: ${CANDIDATE_SEED_DATA[6].skills.join(', ')}`,
      employerEmail: 'talent@datapulse.com',
      submittedAt: '2026-12-29 15:45',
      status: 'Approved',
    },
    {
      id: 'er-403',
      candidateName: CANDIDATE_SEED_DATA[1].name,
      candidateEmail: CANDIDATE_SEED_DATA[1].email,
      candidatePhone: CANDIDATE_SEED_DATA[1].phone,
      idType: 'Passport',
      maskedId: 'XXXX9012',
      resumeFileName: 'ananya_sharma_resume.pdf',
      selectedSkills: `Job Family: ${CANDIDATE_SEED_DATA[1].jobFamily} | Skills: ${CANDIDATE_SEED_DATA[1].skills.join(', ')}`,
      employerEmail: 'hiring@technova.com',
      submittedAt: '2026-12-28 12:30',
      status: 'Completed',
    },
  ],
  scorecards: SEED_SCORECARDS,
};
