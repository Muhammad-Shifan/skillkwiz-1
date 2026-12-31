import type { Candidate } from './types';
import { CANDIDATE_SEED_DATA } from '@/lib/candidateSeedData';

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

export const JOB_FAMILY_SKILLS_MAP: Record<string, Record<string, string[]>> = {
  IT: {
    'Programming Languages': [
      'C++',
      'Python',
      'Java',
      'JavaScript',
      'TypeScript',
      'Go',
    ],
    Frameworks: ['React', 'Next.js', 'Node.js', 'Spring Boot', 'Django'],
    Databases: ['MySQL', 'PostgreSQL', 'MongoDB', 'Redis'],
    'Cloud & DevOps': ['AWS', 'Docker', 'Kubernetes', 'CI/CD'],
  },
  Accounting: {
    'Financial Accounting': [
      'Tally',
      'General Ledger',
      'Reconciliation',
      'IFRS',
    ],
    'Taxation & Compliance': ['GST', 'Income Tax', 'TDS', 'Filing'],
    Auditing: ['Internal Audit', 'Statutory Audit', 'Risk Assessment'],
  },
  Finance: {
    'Financial Analysis': [
      'Financial Modeling',
      'Valuation',
      'Budgeting',
      'Forecasting',
    ],
    'Corporate Finance': ['M&A', 'Capital Markets', 'Treasury'],
    Tools: ['Excel Advanced', 'Bloomberg', 'SAP FICO', 'Power BI'],
  },
  Law: {
    'Corporate Law': ['Contract Drafting', 'M&A Compliance', 'Company Law'],
    'Litigation & Research': ['Legal Research', 'Case Briefing', 'Arbitration'],
    'IP & Privacy': ['Data Privacy', 'Patents', 'Trademarks'],
  },
  Pharmacy: {
    'Clinical & Regulatory': [
      'Pharmacovigilance',
      'Clinical Trials',
      'Regulatory Affairs',
    ],
    'Pharmaceutical Science': [
      'Formulation',
      'Quality Assurance',
      'GMP Compliance',
    ],
  },
  Architecture: {
    'Design & Modeling': ['AutoCAD', 'Revit', 'SketchUp', 'BIM'],
    'Planning & Execution': [
      'Urban Planning',
      'Structural Coordination',
      'Sustainable Design',
    ],
  },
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
  'ICICI Card',
  'HDFC Card',
  'SBI Card',
  'Axis Card',
];

export const FILTER_GENDERS = ['Male', 'Female'] as const;

export const FILTER_SKILLS = ['C#', 'Java', 'SQL', 'Python'];

export const INITIAL_CANDIDATES: Candidate[] = CANDIDATE_SEED_DATA;
