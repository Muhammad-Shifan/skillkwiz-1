import { sendEmailOtp, verifyEmailOtp } from '@/lib/otpApi';
import { EMAIL_REGEX } from './constants';
import type { UserRole } from './types';

export type AuthMode =
  | 'login'
  | 'forgot-email'
  | 'forgot-otp'
  | 'forgot-reset'
  | 'forgot-success';

export interface RequestOtpParams {
  email: string;
  role: UserRole;
}

export interface VerifyOtpParams {
  email: string;
  role: UserRole;
  otp: string;
  expectedOtp?: string;
}

export interface ResetPasswordParams {
  email: string;
  role: UserRole;
  resetToken: string;
  newPassword: string;
}

export interface AuthRecoveryResult {
  ok: boolean;
  message?: string;
  resetToken?: string;
  previewMode?: boolean;
  previewOtp?: string;
}

export function maskEmail(email: string): string {
  const trimmed = email.trim();
  const atIndex = trimmed.indexOf('@');
  if (atIndex <= 1) return trimmed;
  const local = trimmed.slice(0, atIndex);
  const domain = trimmed.slice(atIndex);
  const visible = local.slice(0, 2);
  return `${visible}${'*'.repeat(Math.max(2, local.length - 2))}${domain}`;
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function requestPasswordOtp({
  email,
  role,
}: RequestOtpParams): Promise<AuthRecoveryResult> {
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

  const result = await sendEmailOtp(normalized, 'forgot_password');
  if (!result.success) {
    return {
      ok: false,
      message: result.message || 'Unable to send OTP.',
    };
  }

  return { ok: true, previewMode: false };
}

export async function verifyPasswordOtp({
  email,
  otp,
}: VerifyOtpParams): Promise<AuthRecoveryResult> {
  if (!email.trim() || !EMAIL_REGEX.test(email.trim())) {
    return { ok: false, message: 'Invalid email address.' };
  }

  if (!/^\d{6}$/.test(otp)) {
    return { ok: false, message: 'Please enter a valid 6-digit OTP.' };
  }

  const result = await verifyEmailOtp(email.trim(), otp, 'forgot_password');
  if (!result.success) {
    return {
      ok: false,
      message: result.message || 'Incorrect OTP. Please check the code and try again.',
    };
  }

  const resetToken =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `reset_${Date.now()}`;

  return { ok: true, resetToken };
}

export async function resetPassword({
  email,
  resetToken,
  newPassword,
}: ResetPasswordParams): Promise<AuthRecoveryResult> {
  if (!email.trim() || !resetToken) {
    return {
      ok: false,
      message: 'Your reset session has expired. Please start again.',
    };
  }

  if (newPassword.length < 8) {
    return {
      ok: false,
      message: 'Password must be at least 8 characters long.',
    };
  }

  await delay(250);

  return { ok: true };
}
