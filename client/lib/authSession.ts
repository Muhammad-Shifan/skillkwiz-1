export interface SkillKwizUser {
  role: 'employee' | 'employer';
  fullName: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  companyName?: string;
  department?: string;
  authorizedToPay?: 'Yes' | 'No' | '';
  resumeName?: string;
  photoName?: string;
  emailVerified?: boolean;
  phoneVerified?: boolean;
  profileCompleted: boolean;
  authSource: 'home' | 'services';
}

export interface PendingRegistrationDraft {
  role: 'employee' | 'employer';
  firstName: string;
  lastName: string;
  companyName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

const AUTH_SESSION_STORAGE_KEY = 'skillkwiz_services_session';
const PENDING_SIGNUP_STORAGE_KEY = 'skillkwiz_pending_signup';
const USER_EMAIL_STORAGE_KEY = 'skillkwiz_user_email';
const USER_NAME_STORAGE_KEY = 'skillkwiz_user_name';
const USER_ROLE_STORAGE_KEY = 'skillkwiz_user_role';

export function splitFullName(fullName: string): {
  firstName: string;
  lastName: string;
} {
  const trimmed = fullName.trim();
  if (!trimmed) {
    return { firstName: '', lastName: '' };
  }

  const parts = trimmed.split(/\s+/);
  if (parts.length === 1) {
    return { firstName: parts[0], lastName: '' };
  } else {
    return {
      firstName: parts[0],
      lastName: parts.slice(1).join(' '),
    };
  }
}

export function saveAuthSession(user: SkillKwizUser): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(
      AUTH_SESSION_STORAGE_KEY,
      JSON.stringify(user)
    );
    window.sessionStorage.setItem(USER_EMAIL_STORAGE_KEY, user.email || '');
    window.sessionStorage.setItem(USER_NAME_STORAGE_KEY, user.fullName || '');
    window.sessionStorage.setItem(USER_ROLE_STORAGE_KEY, user.role || '');
  } catch {
    // Ignore storage quota or access errors
  }
}

export function getAuthSession(): SkillKwizUser | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(AUTH_SESSION_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<SkillKwizUser> & {
      regEmail?: string;
    };

    if (parsed.role !== 'employee' && parsed.role !== 'employer') {
      return null;
    }

    const resolvedEmail =
      typeof parsed.email === 'string'
        ? parsed.email
        : typeof parsed.regEmail === 'string'
          ? parsed.regEmail
          : '';

    const resolvedFirstName =
      typeof parsed.firstName === 'string' ? parsed.firstName : '';
    const resolvedLastName =
      typeof parsed.lastName === 'string' ? parsed.lastName : '';
    const resolvedFullName =
      typeof parsed.fullName === 'string'
        ? parsed.fullName
        : `${resolvedFirstName} ${resolvedLastName}`.trim();

    let resolvedProfileCompleted: boolean;
    if (typeof parsed.profileCompleted === 'boolean') {
      resolvedProfileCompleted = parsed.profileCompleted;
    } else {
      resolvedProfileCompleted = true;
    }

    let resolvedAuthSource: 'home' | 'services';
    if (parsed.authSource === 'home' || parsed.authSource === 'services') {
      resolvedAuthSource = parsed.authSource;
    } else {
      resolvedAuthSource = 'services';
    }

    return {
      role: parsed.role,
      fullName: resolvedFullName,
      firstName: resolvedFirstName,
      lastName: resolvedLastName,
      email: resolvedEmail,
      phone: typeof parsed.phone === 'string' ? parsed.phone : '',
      companyName:
        typeof parsed.companyName === 'string' ? parsed.companyName : undefined,
      department:
        typeof parsed.department === 'string' ? parsed.department : undefined,
      authorizedToPay:
        parsed.authorizedToPay === 'Yes' ||
        parsed.authorizedToPay === 'No' ||
        parsed.authorizedToPay === ''
          ? parsed.authorizedToPay
          : undefined,
      resumeName:
        typeof parsed.resumeName === 'string' ? parsed.resumeName : undefined,
      photoName:
        typeof parsed.photoName === 'string' ? parsed.photoName : undefined,
      emailVerified:
        typeof parsed.emailVerified === 'boolean'
          ? parsed.emailVerified
          : undefined,
      phoneVerified:
        typeof parsed.phoneVerified === 'boolean'
          ? parsed.phoneVerified
          : undefined,
      profileCompleted: resolvedProfileCompleted,
      authSource: resolvedAuthSource,
    };
  } catch {
    return null;
  }
}

export function updateAuthSession(
  partial: Partial<SkillKwizUser>
): SkillKwizUser | null {
  const existing = getAuthSession();
  if (!existing) return null;

  const updated: SkillKwizUser = {
    ...existing,
    ...partial,
  };
  saveAuthSession(updated);
  return updated;
}

export function clearAuthSession(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(AUTH_SESSION_STORAGE_KEY);
    window.sessionStorage.removeItem(USER_EMAIL_STORAGE_KEY);
    window.sessionStorage.removeItem(USER_NAME_STORAGE_KEY);
    window.sessionStorage.removeItem(USER_ROLE_STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
}

export function getStoredUserDetails(): {
  email: string;
  name: string;
  role: 'employee' | 'employer' | '';
} {
  if (typeof window === 'undefined') {
    return { email: '', name: '', role: '' };
  }
  try {
    const email = window.sessionStorage.getItem(USER_EMAIL_STORAGE_KEY) || '';
    const name = window.sessionStorage.getItem(USER_NAME_STORAGE_KEY) || '';
    const rawRole = window.sessionStorage.getItem(USER_ROLE_STORAGE_KEY) || '';

    let role: 'employee' | 'employer' | '' = '';
    if (rawRole === 'employee' || rawRole === 'employer') {
      role = rawRole;
    }

    if (email || name || role) {
      return { email, name, role };
    }

    const session = getAuthSession();
    if (session) {
      return {
        email: session.email || '',
        name: session.fullName || '',
        role: session.role,
      };
    }

    return { email: '', name: '', role: '' };
  } catch {
    return { email: '', name: '', role: '' };
  }
}

export function savePendingRegistration(draft: PendingRegistrationDraft): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(
      PENDING_SIGNUP_STORAGE_KEY,
      JSON.stringify(draft)
    );
  } catch {
    // Ignore storage quota or access errors
  }
}

export function getPendingRegistration(): PendingRegistrationDraft | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(PENDING_SIGNUP_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<PendingRegistrationDraft>;
    if (parsed.role !== 'employee' && parsed.role !== 'employer') {
      return null;
    }

    return {
      role: parsed.role,
      firstName: typeof parsed.firstName === 'string' ? parsed.firstName : '',
      lastName: typeof parsed.lastName === 'string' ? parsed.lastName : '',
      companyName:
        typeof parsed.companyName === 'string' ? parsed.companyName : '',
      email: typeof parsed.email === 'string' ? parsed.email : '',
      phone: typeof parsed.phone === 'string' ? parsed.phone : '',
      password: typeof parsed.password === 'string' ? parsed.password : '',
      confirmPassword:
        typeof parsed.confirmPassword === 'string'
          ? parsed.confirmPassword
          : '',
    };
  } catch {
    return null;
  }
}

export function clearPendingRegistration(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(PENDING_SIGNUP_STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
}
