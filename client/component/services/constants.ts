import type { Candidate } from './types';

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const EMPLOYER_ASSESSMENTS: Record<string, string> = {
  Microsoft:
    'Microsoft has authorized you to take an assessment for C#, SQL Server, Web2.0, and React.',
  Google:
    'Google has authorized you to take an assessment for Python, Go, Cloud Architecture, and Angular.',
  Amazon:
    'Amazon has authorized you to take an assessment for Java, AWS, Distributed Systems, and Node.js.',
  Facebook:
    'Facebook has authorized you to take an assessment for React, GraphQL, TypeScript, and System Design.',
};

export const COUNTRIES = ['India', 'United States', 'United Kingdom'];

export const ZIP_CODES = ['110001', '110002'];

export const TESTING_CENTRES = ['Centre 1', 'Centre 2', 'Centre 3'];

export const DEPARTMENTS = [
  'Engineering',
  'Human Resources',
  'Finance',
  'Marketing',
  'Sales',
  'Operations',
  'Product',
  'Management',
];

export const JOB_FAMILIES = [
  'IT',
  'Accounting',
  'Finance',
  'Law',
  'Pharmacy',
  'Architecture',
];

export const SKILLS_FAMILY_MAP: Record<string, string[]> = {
  'Programming Languages': ['C++', 'Python', 'Java', 'C#'],
  Frameworks: ['React', 'Next.js', 'Angular', 'Node.js'],
  Databases: ['SQL', 'MongoDB', 'PostgreSQL', 'MySQL'],
};

export const CANDIDATE_ID_TYPES = [
  'PAN Card',
  'Aadhaar Card',
  'Passport',
  'Driving License',
];

export const COST_UNIT_GROUPS = ['HR', 'IT', 'Finance', 'Operations'];

export const COST_UNIT_TEAMS = [
  'Talent Acquisition',
  'Engineering',
  'Payroll',
  'Learning & Development',
];

export const COST_UNIT_CODES = ['TA-BU1', 'TA-BU2', 'ENG-BU1', 'FIN-BU1'];

export const CREDIT_CARD_OPTIONS = [
  'ICIC Card',
  'HDFC Card',
  'SBI Card',
  'Axis Card',
];

export const FILTER_GENDERS = ['Male', 'Female'] as const;

export const FILTER_SKILLS = ['C#', 'Java', 'SQL', 'Python'];

export const INITIAL_CANDIDATES: Candidate[] = [
  {
    id: 1,
    name: 'K. Pradeep Kishor',
    company: 'SkillKwizz',
    email: 'pradeep.kishor@skillkwizz.com',
    phone: '9845012341',
    skills: ['C#', 'Java', 'SQL'],
    percentile: 85,
    location: 'Bangalore',
    gender: 'Male',
    jobFamily: 'IT',
    avatarLetter: 'P',
    avatarBg: 'bg-[#2cb84b]',
  },
  {
    id: 2,
    name: 'Ananya Sharma',
    company: 'TechNova',
    email: 'ananya.sharma@technova.com',
    phone: '9845012342',
    skills: ['Python', 'SQL'],
    percentile: 92,
    location: 'Hyderabad',
    gender: 'Female',
    jobFamily: 'IT',
    avatarLetter: 'A',
    avatarBg: 'bg-[#8e44ad]',
  },
  {
    id: 3,
    name: 'Manoj Verma',
    company: 'SkillKwizz',
    email: 'manoj.verma@skillkwizz.com',
    phone: '9845012343',
    skills: ['C#', 'Python', 'SQL'],
    percentile: 88,
    location: 'Pune',
    gender: 'Male',
    jobFamily: 'IT',
    avatarLetter: 'M',
    avatarBg: 'bg-[#e6a100]',
  },
  {
    id: 4,
    name: 'Priya Nair',
    company: 'CloudCore',
    email: 'priya.nair@cloudcore.com',
    phone: '9845012344',
    skills: ['Java', 'SQL'],
    percentile: 90,
    location: 'Bangalore',
    gender: 'Female',
    jobFamily: 'IT',
    avatarLetter: 'P',
    avatarBg: 'bg-[#16a085]',
  },
  {
    id: 5,
    name: 'Sneha Reddy',
    company: 'PixelCraft',
    email: 'sneha.reddy@pixelcraft.com',
    phone: '9845012345',
    skills: ['Python', 'Java'],
    percentile: 84,
    location: 'Mumbai',
    gender: 'Female',
    jobFamily: 'IT',
    avatarLetter: 'S',
    avatarBg: 'bg-[#e91e63]',
  },
  {
    id: 6,
    name: 'Ravi Kumar',
    company: 'DataPulse',
    email: 'ravi.kumar@datapulse.com',
    phone: '9845012346',
    skills: ['C#', 'Java', 'Python', 'SQL'],
    percentile: 91,
    location: 'Chennai',
    gender: 'Male',
    jobFamily: 'IT',
    avatarLetter: 'R',
    avatarBg: 'bg-[#2c3e80]',
  },
];
