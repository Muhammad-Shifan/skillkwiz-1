'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  maskEmail,
  requestPasswordOtp,
  resetPassword,
  verifyPasswordOtp,
  type AuthMode,
} from '@/component/services/authRecovery';
import { EMAIL_REGEX } from '@/component/services/constants';
import type { UserRole } from '@/component/services/types';

interface LoginCardProps {
  role: UserRole;
  resetTrigger?: number;
  onRoleChange: (newRole: UserRole) => void;
  onLoginSuccess: () => void;
  onGoToSignUp: () => void;
}

const ALLOWED_OTP_CONTROL_KEYS = new Set([
  'Backspace',
  'Delete',
  'Tab',
  'Escape',
  'ArrowLeft',
  'ArrowRight',
  'Home',
  'End',
]);

function EyeIcon() {
  return (
    <svg
      className="w-4 h-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export default function LoginCard({
  role,
  resetTrigger = 0,
  onRoleChange,
  onLoginSuccess,
  onGoToSignUp,
}: LoginCardProps) {
  const [authMode, setAuthMode] = useState<AuthMode>('login');

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoveryOtp, setRecoveryOtp] = useState('');
  const [previewMode, setPreviewMode] = useState(false);
  const [previewOtp, setPreviewOtp] = useState<string | null>(null);
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [recoveryError, setRecoveryError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [otpCooldown, setOtpCooldown] = useState(0);

  const otpInputRef = useRef<HTMLInputElement | null>(null);

  const clearRecoveryState = () => {
    setRecoveryEmail('');
    setRecoveryOtp('');
    setPreviewMode(false);
    setPreviewOtp(null);
    setResetToken('');
    setNewPassword('');
    setConfirmNewPassword('');
    setShowNewPassword(false);
    setShowConfirmPassword(false);
    setRecoveryError('');
    setIsSubmitting(false);
    setOtpCooldown(0);
  };

  useEffect(() => {
    if (resetTrigger === 0) return;
    setLoginEmail('');
    setLoginPassword('');
    setShowPassword(false);
    setLoginError('');
    clearRecoveryState();
    setAuthMode('login');
  }, [resetTrigger]);

  useEffect(() => {
    if (otpCooldown <= 0) return;
    const timer = setTimeout(() => setOtpCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [otpCooldown]);

  useEffect(() => {
    if (authMode === 'forgot-otp') {
      otpInputRef.current?.focus();
    }
  }, [authMode]);

  useEffect(() => {
    if (authMode === 'login') return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        clearRecoveryState();
        setAuthMode('login');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [authMode]);

  const handleRoleSwitch = (newRole: UserRole) => {
    onRoleChange(newRole);
    setLoginEmail('');
    setLoginPassword('');
    setShowPassword(false);
    setLoginError('');
    clearRecoveryState();
    setAuthMode('login');
  };

  const handleBackToLogin = () => {
    clearRecoveryState();
    setLoginError('');
    setAuthMode('login');
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    if (!loginEmail.trim() || !loginPassword.trim()) {
      setLoginError('Please enter your email and password.');
      return;
    }
    if (!EMAIL_REGEX.test(loginEmail.trim())) {
      setLoginError('Please enter a valid email address.');
      return;
    }

    onLoginSuccess();
  };

  const handleOpenForgot = () => {
    setLoginError('');
    clearRecoveryState();
    setRecoveryEmail(loginEmail.trim());
    setAuthMode('forgot-email');
  };

  const handleRequestOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isSubmitting) return;

    setRecoveryError('');
    if (!recoveryEmail.trim() || !EMAIL_REGEX.test(recoveryEmail.trim())) {
      setRecoveryError('Please enter a valid email address.');
      return;
    }

    setIsSubmitting(true);
    const result = await requestPasswordOtp({
      email: recoveryEmail,
      role,
    });
    setIsSubmitting(false);

    if (!result.ok) {
      setRecoveryError(result.message || 'Unable to send OTP.');
      return;
    }

    setRecoveryOtp('');
    setPreviewMode(Boolean(result.previewMode));
    setPreviewOtp(result.previewOtp ?? null);
    setOtpCooldown(30);
    setAuthMode('forgot-otp');
  };

  const handleOtpKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      ALLOWED_OTP_CONTROL_KEYS.has(e.key)
    ) {
      return;
    }
    if (e.key === 'Enter') {
      return;
    }
    if (!/^[0-9]$/.test(e.key)) {
      e.preventDefault();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const digitsOnly = e.clipboardData
      .getData('text')
      .replace(/\D/g, '')
      .slice(0, 6);
    e.preventDefault();
    if (digitsOnly) {
      setRecoveryOtp(digitsOnly);
      setRecoveryError('');
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setRecoveryError('');
    if (!/^\d{6}$/.test(recoveryOtp)) {
      setRecoveryError('Please enter a valid 6-digit OTP.');
      return;
    }

    setIsSubmitting(true);
    const result = await verifyPasswordOtp({
      email: recoveryEmail,
      role,
      otp: recoveryOtp,
      expectedOtp: previewOtp ?? undefined,
    });
    setIsSubmitting(false);

    if (!result.ok || !result.resetToken) {
      setRecoveryError(result.message || 'Invalid OTP.');
      return;
    }

    setResetToken(result.resetToken);
    setAuthMode('forgot-reset');
  };

  const passwordMismatch =
    confirmNewPassword.length > 0 && newPassword !== confirmNewPassword;

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setRecoveryError('');
    if (newPassword.length < 8) {
      setRecoveryError('Password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setRecoveryError('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    const result = await resetPassword({
      email: recoveryEmail,
      role,
      resetToken,
      newPassword,
    });
    setIsSubmitting(false);

    if (!result.ok) {
      setRecoveryError(result.message || 'Unable to reset password.');
      return;
    }

    setAuthMode('forgot-success');
  };

  return (
    <div className="w-full max-w-[450px] rounded-lg bg-gradient-to-br from-[#374672] via-[#536084] to-[#878ea4] px-6 py-8 sm:px-9 sm:py-11 shadow-2xl text-white">
      <h1 className="text-[28px] sm:text-[32px] font-bold text-center mb-2">
        {authMode === 'login' ? 'Login' : 'Reset Password'}
      </h1>
      <p className="text-sm text-white/85 text-center mb-8">
        {authMode === 'login' && 'Sign in to access your account'}
        {authMode === 'forgot-email' &&
          'Enter your registered email to receive an OTP'}
        {authMode === 'forgot-otp' && 'Verify the 6-digit OTP sent to your email'}
        {authMode === 'forgot-reset' && 'Create a new password for your account'}
        {authMode === 'forgot-success' && 'Your password has been updated'}
      </p>

      <div
        className="grid grid-cols-2 gap-4 mb-7"
        role="group"
        aria-label="Select account role"
      >
        <button
          type="button"
          aria-pressed={role === 'employee'}
          onClick={() => handleRoleSwitch('employee')}
          className={`flex items-center justify-center gap-2 py-3.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
            role === 'employee'
              ? 'bg-[#327cf6] text-white shadow'
              : 'bg-[#697282] text-white/90 hover:bg-[#5c6575]'
          }`}
        >
          <svg
            className="w-4 h-4"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
          </svg>
          <span>Employee</span>
        </button>

        <button
          type="button"
          aria-pressed={role === 'employer'}
          onClick={() => handleRoleSwitch('employer')}
          className={`flex items-center justify-center gap-2 py-3.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
            role === 'employer'
              ? 'bg-[#327cf6] text-white shadow'
              : 'bg-[#697282] text-white/90 hover:bg-[#5c6575]'
          }`}
        >
          <svg
            className="w-4 h-4"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
          </svg>
          <span>Employer</span>
        </button>
      </div>

      {authMode === 'login' && (
        <>
          {loginError && (
            <div
              role="alert"
              aria-live="polite"
              className="mb-5 px-3.5 py-2.5 rounded-md bg-red-500/20 border border-red-400/60 text-xs sm:text-sm text-[#ffb4b4]"
            >
              {loginError}
            </div>
          )}

          <form onSubmit={handleLoginSubmit} noValidate className="space-y-5">
            <div>
              <label
                htmlFor="services-login-email"
                className="block text-sm font-semibold text-white mb-2"
              >
                Email
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-4 text-gray-400" aria-hidden="true">
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="m3 7 9 6 9-6" />
                  </svg>
                </span>
                <input
                  id="services-login-email"
                  type="email"
                  placeholder="Enter your email"
                  aria-label="Email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full pl-11 pr-4 py-3.5 rounded-md bg-[#353535] border border-white/10 text-white placeholder-gray-400 text-sm outline-none focus:ring-2 focus:ring-[#50e3c2]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="services-login-password"
                className="block text-sm font-semibold text-white mb-2"
              >
                Password
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-4 text-gray-400" aria-hidden="true">
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <rect x="5" y="11" width="14" height="10" rx="2" />
                    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                  </svg>
                </span>
                <input
                  id="services-login-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  aria-label="Password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full pl-11 pr-11 py-3.5 rounded-md bg-[#353535] border border-white/10 text-white placeholder-gray-400 text-sm outline-none focus:ring-2 focus:ring-[#50e3c2]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-4 text-gray-400 hover:text-white cursor-pointer"
                >
                  <EyeIcon />
                </button>
              </div>
            </div>

            <div className="text-right pt-0.5">
              <button
                type="button"
                onClick={handleOpenForgot}
                className="text-xs sm:text-[13px] text-[#5b9bf8] hover:underline cursor-pointer"
              >
                Forgot Password?
              </button>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-md bg-gradient-to-r from-[#50e3c2] to-[#2c8a7e] hover:opacity-95 text-white font-semibold text-sm sm:text-[15px] transition-opacity cursor-pointer shadow"
            >
              Login
            </button>
          </form>

          <p className="text-center text-sm text-white/90 mt-7">
            Don&apos;t have an account?{' '}
            <button
              type="button"
              onClick={() => {
                setLoginError('');
                onGoToSignUp();
              }}
              className="text-[#5b9bf8] font-semibold hover:underline cursor-pointer"
            >
              Sign Up
            </button>
          </p>
        </>
      )}

      {authMode === 'forgot-email' && (
        <form onSubmit={handleRequestOtp} noValidate className="space-y-5">
          {recoveryError && (
            <div
              role="alert"
              aria-live="polite"
              className="px-3.5 py-2.5 rounded-md bg-red-500/20 border border-red-400/60 text-xs sm:text-sm text-[#ffb4b4]"
            >
              {recoveryError}
            </div>
          )}

          <div>
            <label
              htmlFor="recovery-email"
              className="block text-sm font-semibold text-white mb-2"
            >
              Email
            </label>
            <input
              id="recovery-email"
              type="email"
              placeholder="Enter your registered email"
              aria-label="Recovery Email"
              value={recoveryEmail}
              onChange={(e) => {
                setRecoveryEmail(e.target.value);
                setRecoveryError('');
              }}
              className="w-full px-4 py-3.5 rounded-md bg-[#353535] border border-white/10 text-white placeholder-gray-400 text-sm outline-none focus:ring-2 focus:ring-[#50e3c2]"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 rounded-md bg-gradient-to-r from-[#50e3c2] to-[#2c8a7e] hover:opacity-95 disabled:opacity-60 text-white font-semibold text-sm sm:text-[15px] transition-opacity cursor-pointer disabled:cursor-not-allowed shadow"
          >
            {isSubmitting ? 'Sending OTP...' : 'Send OTP'}
          </button>

          <div className="text-center pt-1">
            <button
              type="button"
              onClick={handleBackToLogin}
              className="text-xs sm:text-sm text-[#5b9bf8] hover:underline cursor-pointer"
            >
              Back to Login
            </button>
          </div>
        </form>
      )}

      {authMode === 'forgot-otp' && (
        <form onSubmit={handleVerifyOtp} noValidate className="space-y-5">
          <div
            role="status"
            aria-live="polite"
            className="px-3.5 py-2.5 rounded-md bg-[#3b5b92]/80 border border-white/15 text-xs sm:text-sm text-white/95"
          >
            OTP sent to <span className="font-semibold">{maskEmail(recoveryEmail)}</span>
          </div>

          {previewMode && previewOtp && (
            <div
              aria-live="polite"
              className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-md bg-[#2b3445]/90 border border-white/15 text-xs text-white/90"
            >
              <span>
                Preview OTP:{' '}
                <strong className="font-mono tracking-wider text-[#50e3c2]">
                  {previewOtp}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => {
                  setRecoveryOtp(previewOtp);
                  setRecoveryError('');
                }}
                className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-[#50e3c2] font-semibold transition-colors cursor-pointer"
              >
                Fill OTP
              </button>
            </div>
          )}

          {recoveryError && (
            <div
              role="alert"
              aria-live="polite"
              className="px-3.5 py-2.5 rounded-md bg-red-500/20 border border-red-400/60 text-xs sm:text-sm text-[#ffb4b4]"
            >
              {recoveryError}
            </div>
          )}

          <div>
            <label
              htmlFor="recovery-otp"
              className="block text-sm font-semibold text-white mb-2"
            >
              6-Digit OTP
            </label>
            <input
              ref={otpInputRef}
              id="recovery-otp"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="Enter 6-digit OTP"
              aria-label="6-Digit OTP"
              value={recoveryOtp}
              onKeyDown={handleOtpKeyDown}
              onPaste={handleOtpPaste}
              onChange={(e) => {
                setRecoveryOtp(e.target.value.replace(/\D/g, '').slice(0, 6));
                setRecoveryError('');
              }}
              className="w-full px-4 py-3.5 rounded-md bg-[#353535] border border-white/10 text-white placeholder-gray-400 text-sm tracking-widest outline-none focus:ring-2 focus:ring-[#50e3c2]"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 rounded-md bg-gradient-to-r from-[#50e3c2] to-[#2c8a7e] hover:opacity-95 disabled:opacity-60 text-white font-semibold text-sm sm:text-[15px] transition-opacity cursor-pointer disabled:cursor-not-allowed shadow"
          >
            {isSubmitting ? 'Verifying...' : 'Verify OTP'}
          </button>

          <div className="flex items-center justify-between text-xs sm:text-sm pt-1">
            <button
              type="button"
              disabled={otpCooldown > 0 || isSubmitting}
              onClick={() => handleRequestOtp()}
              className="text-[#5b9bf8] hover:underline disabled:text-white/40 disabled:no-underline cursor-pointer disabled:cursor-not-allowed"
            >
              {otpCooldown > 0 ? `Resend OTP (${otpCooldown}s)` : 'Resend OTP'}
            </button>
            <button
              type="button"
              onClick={() => {
                setRecoveryOtp('');
                setRecoveryError('');
                setAuthMode('forgot-email');
              }}
              className="text-white/85 hover:text-white hover:underline cursor-pointer"
            >
              Change Email
            </button>
          </div>
        </form>
      )}

      {authMode === 'forgot-reset' && (
        <form onSubmit={handleResetPassword} noValidate className="space-y-5">
          {recoveryError && (
            <div
              role="alert"
              aria-live="polite"
              className="px-3.5 py-2.5 rounded-md bg-red-500/20 border border-red-400/60 text-xs sm:text-sm text-[#ffb4b4]"
            >
              {recoveryError}
            </div>
          )}

          <div>
            <label
              htmlFor="recovery-new-password"
              className="block text-sm font-semibold text-white mb-2"
            >
              New Password
            </label>
            <div className="relative flex items-center">
              <input
                id="recovery-new-password"
                type={showNewPassword ? 'text' : 'password'}
                placeholder="Minimum 8 characters"
                aria-label="New Password"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  setRecoveryError('');
                }}
                className="w-full pl-4 pr-11 py-3.5 rounded-md bg-[#353535] border border-white/10 text-white placeholder-gray-400 text-sm outline-none focus:ring-2 focus:ring-[#50e3c2]"
              />
              <button
                type="button"
                onClick={() => setShowNewPassword((prev) => !prev)}
                aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
                className="absolute right-4 text-gray-400 hover:text-white cursor-pointer"
              >
                <EyeIcon />
              </button>
            </div>
            {newPassword.length > 0 && newPassword.length < 8 && (
              <p className="text-xs text-[#ff8a8a] mt-1.5">
                Password must be at least 8 characters.
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="recovery-confirm-password"
              className="block text-sm font-semibold text-white mb-2"
            >
              Confirm Password
            </label>
            <div className="relative flex items-center">
              <input
                id="recovery-confirm-password"
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="Re-enter new password"
                aria-label="Confirm Password"
                value={confirmNewPassword}
                onChange={(e) => {
                  setConfirmNewPassword(e.target.value);
                  setRecoveryError('');
                }}
                className="w-full pl-4 pr-11 py-3.5 rounded-md bg-[#353535] border border-white/10 text-white placeholder-gray-400 text-sm outline-none focus:ring-2 focus:ring-[#50e3c2]"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={
                  showConfirmPassword
                    ? 'Hide confirm password'
                    : 'Show confirm password'
                }
                className="absolute right-4 text-gray-400 hover:text-white cursor-pointer"
              >
                <EyeIcon />
              </button>
            </div>
            {passwordMismatch && (
              <p role="alert" aria-live="polite" className="text-xs text-[#ff8a8a] mt-1.5">
                Passwords do not match.
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 rounded-md bg-gradient-to-r from-[#50e3c2] to-[#2c8a7e] hover:opacity-95 disabled:opacity-60 text-white font-semibold text-sm sm:text-[15px] transition-opacity cursor-pointer disabled:cursor-not-allowed shadow"
          >
            {isSubmitting ? 'Updating Password...' : 'Update Password'}
          </button>

          <div className="text-center pt-1">
            <button
              type="button"
              onClick={handleBackToLogin}
              className="text-xs sm:text-sm text-[#5b9bf8] hover:underline cursor-pointer"
            >
              Back to Login
            </button>
          </div>
        </form>
      )}

      {authMode === 'forgot-success' && (
        <div className="text-center space-y-5" aria-live="polite">
          <div className="w-14 h-14 rounded-full bg-[#3a7c7a]/60 mx-auto flex items-center justify-center">
            <svg
              className="w-8 h-8 text-[#34d399]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="m9 12 2 2 4-4" />
            </svg>
          </div>

          <p className="text-sm text-white/90 leading-relaxed">
            Your {role} password has been reset successfully. You can now sign
            in with your new password.
          </p>

          <button
            type="button"
            onClick={handleBackToLogin}
            className="w-full py-3.5 rounded-md bg-gradient-to-r from-[#50e3c2] to-[#2c8a7e] hover:opacity-95 text-white font-semibold text-sm sm:text-[15px] transition-opacity cursor-pointer shadow"
          >
            Back to Login
          </button>
        </div>
      )}
    </div>
  );
}
