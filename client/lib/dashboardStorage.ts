import {
  DEFAULT_DASHBOARD_DATA,
  type CandidateScorecardRecord,
  type DashboardData,
  type DashboardStatus,
  type EmployerRequestRecord,
  type RegistrationRecord,
  type ScheduledAssessmentRecord,
} from '@/lib/mockDashboardData';

const DASHBOARD_STORAGE_KEY = 'skillkwiz_dashboard_data_v6';

export type DashboardSectionKey =
  | 'registrations'
  | 'scheduledAssessments'
  | 'employerRequests'
  | 'scorecards';

function cloneDefaultData(): DashboardData {
  return {
    registrations: [...DEFAULT_DASHBOARD_DATA.registrations],
    scheduledAssessments: [...DEFAULT_DASHBOARD_DATA.scheduledAssessments],
    employerRequests: [...DEFAULT_DASHBOARD_DATA.employerRequests],
    scorecards: [...DEFAULT_DASHBOARD_DATA.scorecards],
  };
}

function formatTimestamp(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

function safeField(value?: string): string {
  if (!value) {
    return 'Not provided';
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return 'Not provided';
  }
  return trimmed;
}

export function loadDashboardData(): DashboardData {
  if (typeof window === 'undefined') {
    return cloneDefaultData();
  }
  try {
    const raw = window.localStorage.getItem(DASHBOARD_STORAGE_KEY);
    if (!raw) {
      return cloneDefaultData();
    }

    const parsed = JSON.parse(raw) as Partial<DashboardData>;
    return {
      registrations: Array.isArray(parsed.registrations)
        ? parsed.registrations
        : [...DEFAULT_DASHBOARD_DATA.registrations],
      scheduledAssessments: Array.isArray(parsed.scheduledAssessments)
        ? parsed.scheduledAssessments
        : [...DEFAULT_DASHBOARD_DATA.scheduledAssessments],
      employerRequests: Array.isArray(parsed.employerRequests)
        ? parsed.employerRequests
        : [...DEFAULT_DASHBOARD_DATA.employerRequests],
      scorecards: Array.isArray(parsed.scorecards)
        ? parsed.scorecards
        : [...DEFAULT_DASHBOARD_DATA.scorecards],
    };
  } catch {
    return cloneDefaultData();
  }
}

export function saveDashboardData(data: DashboardData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DASHBOARD_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or access errors
  }
}

export function resetDashboardData(): DashboardData {
  const defaults = cloneDefaultData();
  saveDashboardData(defaults);
  return defaults;
}

export function appendRegistration(input: {
  name: string;
  email: string;
  role: 'employee' | 'employer';
  company?: string;
  department?: string;
  phone?: string;
  resumeId?: string;
  resumeFileName?: string;
}): void {
  const current = loadDashboardData();
  const cleanEmail = safeField(input.email);
  const cleanPhone = safeField(input.phone);

  const newRecord: RegistrationRecord = {
    id: `reg-${Date.now()}`,
    name: safeField(input.name),
    email: cleanEmail,
    role: input.role,
    company: safeField(input.company),
    department: safeField(input.department),
    phone: cleanPhone,
    resumeId: input.resumeId,
    resumeFileName: input.resumeFileName,
    submittedAt: formatTimestamp(),
    status: 'Pending',
  };

  let updatedScorecards = current.scorecards;
  if (input.role === 'employee') {
    const normalizedEmail = cleanEmail.toLowerCase();
    const existingIndex = current.scorecards.findIndex(
      (sc) => sc.email.trim().toLowerCase() === normalizedEmail
    );

    if (existingIndex >= 0) {
      updatedScorecards = current.scorecards.map((sc, idx) => {
        if (idx !== existingIndex) {
          return sc;
        }
        return {
          ...sc,
          phone: cleanPhone !== 'Not provided' ? cleanPhone : sc.phone,
          resumeId: input.resumeId || sc.resumeId,
          resumeFileName: input.resumeFileName || sc.resumeFileName,
        };
      });
    } else {
      const newScorecard: CandidateScorecardRecord = {
        id: `sc-reg-${Date.now()}`,
        candidateName: safeField(input.name),
        email: cleanEmail,
        phone: cleanPhone,
        company: safeField(input.company),
        location: 'Not provided',
        jobFamily: 'Not provided',
        assessedSkills: [],
        resumeId: input.resumeId,
        resumeFileName: input.resumeFileName,
        status: 'Pending',
      };
      updatedScorecards = [newScorecard, ...current.scorecards];
    }
  }

  saveDashboardData({
    ...current,
    registrations: [newRecord, ...current.registrations],
    scorecards: updatedScorecards,
  });
}

export function appendScheduledAssessment(input: {
  candidateName?: string;
  candidateEmail?: string;
  employer: string;
  authorizedSkills?: string;
  country: string;
  zipCode: string;
  testingCentre: string;
  date: string;
  time: string;
}): void {
  const current = loadDashboardData();
  const newRecord: ScheduledAssessmentRecord = {
    id: `sa-${Date.now()}`,
    candidateName: safeField(input.candidateName),
    candidateEmail: safeField(input.candidateEmail),
    employer: safeField(input.employer),
    authorizedSkills: safeField(input.authorizedSkills),
    country: safeField(input.country),
    zipCode: safeField(input.zipCode),
    testingCentre: safeField(input.testingCentre),
    date: safeField(input.date),
    time: safeField(input.time),
    status: 'Scheduled',
  };
  saveDashboardData({
    ...current,
    scheduledAssessments: [newRecord, ...current.scheduledAssessments],
  });
}

export function appendEmployerRequest(input: {
  candidateName: string;
  candidateEmail: string;
  candidatePhone: string;
  idType: string;
  maskedId?: string;
  resumeId?: string;
  resumeFileName?: string;
  selectedSkills: string;
  employerEmail?: string;
}): void {
  const current = loadDashboardData();
  const cleanEmail = safeField(input.candidateEmail);

  const newRecord: EmployerRequestRecord = {
    id: `er-${Date.now()}`,
    candidateName: safeField(input.candidateName),
    candidateEmail: cleanEmail,
    candidatePhone: safeField(input.candidatePhone),
    idType: safeField(input.idType),
    maskedId: safeField(input.maskedId),
    resumeId: input.resumeId,
    resumeFileName: safeField(input.resumeFileName),
    selectedSkills: safeField(input.selectedSkills),
    employerEmail: safeField(input.employerEmail),
    submittedAt: formatTimestamp(),
    status: 'Pending',
  };

  let updatedScorecards = current.scorecards;
  if (input.resumeId) {
    const normalizedEmail = cleanEmail.toLowerCase();
    updatedScorecards = current.scorecards.map((sc) => {
      if (sc.email.trim().toLowerCase() === normalizedEmail && !sc.resumeId) {
        return {
          ...sc,
          resumeId: input.resumeId,
          resumeFileName: safeField(input.resumeFileName),
        };
      }
      return sc;
    });
  }

  saveDashboardData({
    ...current,
    employerRequests: [newRecord, ...current.employerRequests],
    scorecards: updatedScorecards,
  });
}

export function updateRecordStatus(
  section: DashboardSectionKey,
  id: string,
  status: DashboardStatus
): DashboardData {
  const current = loadDashboardData();
  const updated: DashboardData = { ...current };

  if (section === 'registrations') {
    updated.registrations = current.registrations.map((item) =>
      item.id === id ? { ...item, status } : item
    );
  } else if (section === 'scheduledAssessments') {
    updated.scheduledAssessments = current.scheduledAssessments.map((item) =>
      item.id === id ? { ...item, status } : item
    );
  } else if (section === 'employerRequests') {
    updated.employerRequests = current.employerRequests.map((item) =>
      item.id === id ? { ...item, status } : item
    );
  } else if (section === 'scorecards') {
    updated.scorecards = current.scorecards.map((item) =>
      item.id === id ? { ...item, status } : item
    );
  }

  saveDashboardData(updated);
  return updated;
}
