import { EMAIL_REGEX } from './constants';
import type { UserRole } from './types';

export type AuthMode =
  | 'login'
  | 'forgot-email'
  | 'forgot-reset'
  | 'forgot-success';

export interface ValidateRecoveryEmailParams {
  email: string;
  role: UserRole;
}

export interface ResetPasswordParams {
  email: string;
  role: UserRole;
  newPassword: string;
}

export interface AuthRecoveryResult {
  ok: boolean;
  message?: string;
}

export function validateRecoveryEmail({
  email,
  role,
}: ValidateRecoveryEmailParams): AuthRecoveryResult {
  const normalized = email.trim().toLowerCase();
  if (!normalized || !EMAIL_REGEX.test(normalized)) {
    return { ok: false, message: 'Please enter a valid email address.' };
  }

  if (
    normalized.endsWith('.invalid') ||
    normalized.startsWith('unregistered@') ||
    normalized.startsWith('unknown@')
  ) {
    return {
      ok: false,
      message: `No ${role} account found for this email address.`,
    };
  }

  return { ok: true };
}

export async function resetPassword({
  email,
  newPassword,
}: ResetPasswordParams): Promise<AuthRecoveryResult> {
  if (!email.trim() || !EMAIL_REGEX.test(email.trim())) {
    return {
      ok: false,
      message: 'Please enter a valid email address.',
    };
  }

  if (newPassword.length < 8) {
    return {
      ok: false,
      message: 'Password must be at least 8 characters long.',
    };
  }

  return { ok: true };
}
