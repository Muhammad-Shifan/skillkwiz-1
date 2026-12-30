'use client';

import React, { useEffect, useRef, useState } from 'react';
import EmployerDashboard from '@/component/EmployerDashboard';
import LoginCard from '@/component/services/LoginCard';
import OtpInputRow from '@/component/services/OtpInputRow';
import SuccessModal from '@/component/services/SuccessModal';
import { scrollToTop } from '@/component/services/scrollToTop';
import {
  COUNTRIES,
  DEPARTMENTS,
  EMAIL_REGEX,
  EMPLOYER_ASSESSMENTS,
  TESTING_CENTRES,
  ZIP_CODES,
} from '@/component/services/constants';
import type { ServiceStep, UserRole } from '@/component/services/types';
import {
  clearAuthSession,
  clearPendingRegistration,
  getAuthSession,
  getPendingRegistration,
  saveAuthSession,
  type SkillKwizUser,
} from '@/lib/authSession';
import { sendEmailOtp, verifyEmailOtp } from '@/lib/otpApi';
import { sendWelcomeMail } from '@/lib/mailApi';

export default function ServicesContent({
  initialView,
  initialRole,
}: {
  initialView?: 'forgot-password';
  initialRole?: UserRole;
}) {
  const [step, setStep] = useState<ServiceStep>('login');
  const [role, setRole] = useState<UserRole>(initialRole ?? 'employee');
  const [loginResetTrigger, setLoginResetTrigger] = useState(0);
  const [cameFromRegistration, setCameFromRegistration] = useState(false);
  const [isPrefilledFromHome, setIsPrefilledFromHome] = useState(false);
  const [activeSessionUser, setActiveSessionUser] = useState<SkillKwizUser | null>(null);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [regEmail, setRegEmail] = useState('');

  useEffect(() => {
    if (initialView === 'forgot-password') {
      if (initialRole === 'employer') {
        setRole('employer');
      } else {
        setRole('employee');
      }
      setStep('login');
      scrollToTop();
      return;
    }

    const pendingDraft = getPendingRegistration();
    if (pendingDraft) {
      setRole(pendingDraft.role);
      setFirstName(pendingDraft.firstName);
      setLastName(pendingDraft.lastName);
      setCompanyName(pendingDraft.companyName);
      setRegEmail(pendingDraft.email);
      setPhone(pendingDraft.phone);
      setRegPassword(pendingDraft.password);
      setRegConfirmPassword(pendingDraft.confirmPassword);
      setIsPrefilledFromHome(true);
      setCameFromRegistration(true);
      setStep('register');
      return;
    }

    const session = getAuthSession();
    if (!session) return;

    setActiveSessionUser(session);
    setRole(session.role);
    setFirstName(session.firstName);
    setLastName(session.lastName);
    setCompanyName(session.companyName ?? '');
    setRegEmail(session.email);
    setPhone(session.phone);
    setDepartment(session.department ?? '');
    if (session.authorizedToPay === 'Yes') {
      setAuthorizedToPay('yes');
    } else if (session.authorizedToPay === 'No') {
      setAuthorizedToPay('no');
    }

    if (session.role === 'employer') {
      setStep('employerDashboard');
    } else {
      setStep('schedule');
    }
  }, [initialView, initialRole]);
  const [phone, setPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegConfirmPassword, setShowRegConfirmPassword] = useState(false);
  const [authorizedToPay, setAuthorizedToPay] = useState<'' | 'yes' | 'no'>('');
  const [authorizationDetails, setAuthorizationDetails] = useState('');
  const [department, setDepartment] = useState('');
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [regErrors, setRegErrors] = useState<Record<string, string>>({});
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [emailOtp, setEmailOtp] = useState('');
  const [emailOtpVerified, setEmailOtpVerified] = useState(false);
  const [emailOtpError, setEmailOtpError] = useState('');
  const [emailOtpStatus, setEmailOtpStatus] = useState('');
  const [emailOtpSending, setEmailOtpSending] = useState(false);
  const [emailOtpVerifying, setEmailOtpVerifying] = useState(false);
  const [emailChallengeToken, setEmailChallengeToken] = useState<string | null>(null);
  const [emailPreviewMode, setEmailPreviewMode] = useState(false);
  const [emailPreviewOtp, setEmailPreviewOtp] = useState<string | null>(null);
  const [emailCooldown, setEmailCooldown] = useState(0);

  const [phoneOtpSent, setPhoneOtpSent] = useState(false);
  const [phoneOtp, setPhoneOtp] = useState('');
  const [phoneOtpVerified, setPhoneOtpVerified] = useState(false);
  const [phoneOtpError, setPhoneOtpError] = useState('');
  const [phoneOtpStatus, setPhoneOtpStatus] = useState('');
  const [phoneOtpSending, setPhoneOtpSending] = useState(false);
  const [phoneOtpVerifying, setPhoneOtpVerifying] = useState(false);
  const [phoneChallengeToken, setPhoneChallengeToken] = useState<string | null>(null);
  const [phonePreviewMode, setPhonePreviewMode] = useState(false);
  const [phonePreviewOtp, setPhonePreviewOtp] = useState<string | null>(null);
  const [phoneCooldown, setPhoneCooldown] = useState(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedEmployer, setSelectedEmployer] = useState('Microsoft');
  const [country, setCountry] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [centre, setCentre] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [scheduleErrors, setScheduleErrors] = useState<Record<string, string>>({});
  const [showRegistrationSuccess, setShowRegistrationSuccess] = useState(false);
  const [showThankYouModal, setShowThankYouModal] = useState(false);

  useEffect(() => {
    scrollToTop();
  }, [step, role]);

  useEffect(() => {
    return () => {
      if (photoPreviewUrl) {
        URL.revokeObjectURL(photoPreviewUrl);
      }
    };
  }, [photoPreviewUrl]);

  useEffect(() => {
    if (emailCooldown <= 0) return;
    const timer = setTimeout(() => setEmailCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [emailCooldown]);

  useEffect(() => {
    if (phoneCooldown <= 0) return;
    const timer = setTimeout(() => setPhoneCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [phoneCooldown]);

  useEffect(() => {
    if (!showThankYouModal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleCloseModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showThankYouModal]);

  const clearRegError = (field: string) => {
    setRegErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const clearScheduleError = (field: string) => {
    setScheduleErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const resetEmailOtpState = () => {
    setEmailOtpSent(false);
    setEmailOtp('');
    setEmailOtpVerified(false);
    setEmailOtpError('');
    setEmailOtpStatus('');
    setEmailOtpSending(false);
    setEmailOtpVerifying(false);
    setEmailChallengeToken(null);
    setEmailPreviewMode(false);
    setEmailPreviewOtp(null);
    setEmailCooldown(0);
  };

  const resetPhoneOtpState = () => {
    setPhoneOtpSent(false);
    setPhoneOtp('');
    setPhoneOtpVerified(false);
    setPhoneOtpError('');
    setPhoneOtpStatus('');
    setPhoneOtpSending(false);
    setPhoneOtpVerifying(false);
    setPhoneChallengeToken(null);
    setPhonePreviewMode(false);
    setPhonePreviewOtp(null);
    setPhoneCooldown(0);
  };

  const handleRoleChange = (newRole: UserRole) => {
    setRole(newRole);
    setRegErrors({});
    setCompanyName('');
    setAuthorizedToPay('');
    setAuthorizationDetails('');
    setDepartment('');
    setResumeFile(null);
    if (photoPreviewUrl) {
      URL.revokeObjectURL(photoPreviewUrl);
    }
    setPhotoFile(null);
    setPhotoPreviewUrl(null);
    resetEmailOtpState();
    resetPhoneOtpState();
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    if (photoInputRef.current) {
      photoInputRef.current.value = '';
    }
  };

  const handleGetEmailOtp = async () => {
    if (emailOtpSending) return;
    if (!regEmail.trim() || !EMAIL_REGEX.test(regEmail.trim())) {
      setRegErrors((prev) => ({
        ...prev,
        email: 'Please enter a valid email address to receive OTP.',
      }));
      return;
    }
    clearRegError('email');
    setEmailOtpError('');
    setEmailOtpSending(true);
    try {
      const result = await sendEmailOtp(regEmail.trim(), 'signup');
      if (!result.success) {
        setRegErrors((prev) => ({
          ...prev,
          email: result.message || 'Failed to send email OTP.',
        }));
        return;
      }
      setEmailOtpSent(true);
      setEmailOtp('');
      setEmailChallengeToken(null);
      setEmailPreviewMode(false);
      setEmailPreviewOtp(null);
      setEmailOtpStatus(result.message || 'OTP sent to your email.');
      setEmailCooldown(60);
    } catch {
      setRegErrors((prev) => ({
        ...prev,
        email: 'Network error while sending email OTP.',
      }));
    } finally {
      setEmailOtpSending(false);
    }
  };

  const handleVerifyEmailOtp = async () => {
    if (emailOtpVerifying) return;
    if (!/^\d{6}$/.test(emailOtp)) {
      setEmailOtpError('Please enter a valid 6-digit OTP.');
      return;
    }
    setEmailOtpError('');
    setEmailOtpVerifying(true);
    try {
      const result = await verifyEmailOtp(regEmail.trim(), emailOtp, 'signup');
      if (!result.success) {
        setEmailOtpError(result.message || 'Invalid OTP. Please try again.');
        return;
      }
      setEmailOtpVerified(true);
      setEmailOtpStatus('');
      clearRegError('email');
    } catch {
      setEmailOtpError('Network error while verifying email OTP.');
    } finally {
      setEmailOtpVerifying(false);
    }
  };

  const handleGetPhoneOtp = async () => {
    if (phoneOtpSending) return;
    if (phone.replace(/\D/g, '').length < 10) {
      setRegErrors((prev) => ({
        ...prev,
        phone: 'Please enter a valid 10-digit phone number to receive OTP.',
      }));
      return;
    }
    clearRegError('phone');
    setPhoneOtpError('');
    setPhoneOtpSending(true);
    try {
      const res = await fetch('/api/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channel: 'phone', target: phone.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setRegErrors((prev) => ({
          ...prev,
          phone: data.message || 'Failed to send phone OTP.',
        }));
        return;
      }
      setPhoneOtpSent(true);
      setPhoneOtp('');
      setPhoneChallengeToken(data.challengeToken ?? null);
      setPhonePreviewMode(data.mode === 'preview');
      setPhonePreviewOtp(data.previewOtp ?? null);
      setPhoneOtpStatus(data.message || 'OTP sent to your phone.');
      setPhoneCooldown(30);
    } catch {
      setRegErrors((prev) => ({
        ...prev,
        phone: 'Network error while sending phone OTP.',
      }));
    } finally {
      setPhoneOtpSending(false);
    }
  };

  const handleVerifyPhoneOtp = async () => {
    if (phoneOtpVerifying) return;
    if (!/^\d{6}$/.test(phoneOtp)) {
      setPhoneOtpError('Please enter a valid 6-digit OTP.');
      return;
    }
    setPhoneOtpError('');
    setPhoneOtpVerifying(true);
    try {
      const res = await fetch('/api/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          channel: 'phone',
          target: phone.trim(),
          otp: phoneOtp,
          challengeToken: phoneChallengeToken,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.verified) {
        setPhoneOtpError(data.message || 'Invalid OTP. Please try again.');
        return;
      }
      setPhoneOtpVerified(true);
      setPhoneOtpStatus('');
      clearRegError('phone');
    } catch {
      setPhoneOtpError('Network error while verifying phone OTP.');
    } finally {
      setPhoneOtpVerifying(false);
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};

    if (!firstName.trim()) {
      errors.firstName = 'First Name is required.';
    }
    if (!lastName.trim()) {
      errors.lastName = 'Last Name is required.';
    }
    if (role === 'employer' && !companyName.trim()) {
      errors.companyName = 'Company Name is required.';
    }
    if (!regEmail.trim()) {
      errors.email = 'Email is required.';
    } else if (!EMAIL_REGEX.test(regEmail.trim())) {
      errors.email = 'Please enter a valid email address.';
    } else if (!emailOtpVerified) {
      errors.email = emailOtpSent
        ? 'Please verify your email OTP.'
        : 'Please request and verify your email OTP.';
    }
    if (!phone.trim()) {
      errors.phone = 'Phone number is required.';
    } else if (phone.replace(/\D/g, '').length < 10) {
      errors.phone = 'Please enter a valid phone number.';
    } else if (!phoneOtpVerified) {
      errors.phone = phoneOtpSent
        ? 'Please verify your phone OTP.'
        : 'Please request and verify your phone OTP.';
    }
    if (!regPassword) {
      errors.password = 'Password is required.';
    } else if (regPassword.length < 8) {
      errors.password = 'Password must be at least 8 characters.';
    }
    if (!regConfirmPassword) {
      errors.confirmPassword = 'Confirm Password is required.';
    } else if (regPassword !== regConfirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    if (role === 'employee') {
      if (!resumeFile) {
        errors.resume = 'Please upload your resume.';
      }
    } else {
      if (!authorizedToPay) {
        errors.authorizedToPay = 'Please select Yes or No.';
      }
      if (authorizedToPay === 'yes' && !authorizationDetails.trim()) {
        errors.authorizationDetails = 'Authorization Details is required.';
      }
      if (!department) {
        errors.department = 'Please select a department.';
      }
      if (!photoFile) {
        errors.photo = 'Please upload your photo.';
      }
    }

    setRegErrors(errors);

    if (Object.keys(errors).length === 0) {
      const trimmedFirst = firstName.trim();
      const trimmedLast = lastName.trim();
      const registeredUser: SkillKwizUser = {
        role,
        fullName: `${trimmedFirst} ${trimmedLast}`.trim(),
        firstName: trimmedFirst,
        lastName: trimmedLast,
        email: regEmail.trim(),
        phone: phone.trim(),
        companyName: role === 'employer' ? companyName.trim() : undefined,
        department: role === 'employer' ? department : undefined,
        authorizedToPay:
          role === 'employer'
            ? authorizedToPay === 'yes'
              ? 'Yes'
              : authorizedToPay === 'no'
                ? 'No'
                : ''
            : undefined,
        resumeName: role === 'employee' ? resumeFile?.name : undefined,
        photoName: role === 'employer' ? photoFile?.name : undefined,
        emailVerified: emailOtpVerified,
        phoneVerified: phoneOtpVerified,
        profileCompleted: true,
        authSource: 'services',
      };
      clearPendingRegistration();
      setIsPrefilledFromHome(false);
      saveAuthSession(registeredUser);
      setActiveSessionUser(registeredUser);
      void sendWelcomeMail({
        email: registeredUser.email,
        name: registeredUser.fullName,
        role: registeredUser.role,
      });
      setShowRegistrationSuccess(true);
    }
  };

  const handleRegisterReset = () => {
    clearPendingRegistration();
    setIsPrefilledFromHome(false);
    setFirstName('');
    setLastName('');
    setCompanyName('');
    setRegEmail('');
    setPhone('');
    setRegPassword('');
    setRegConfirmPassword('');
    setShowRegPassword(false);
    setShowRegConfirmPassword(false);
    setAuthorizedToPay('');
    setAuthorizationDetails('');
    setDepartment('');
    setResumeFile(null);
    if (photoPreviewUrl) {
      URL.revokeObjectURL(photoPreviewUrl);
    }
    setPhotoFile(null);
    setPhotoPreviewUrl(null);
    setRegErrors({});
    resetEmailOtpState();
    resetPhoneOtpState();
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    if (photoInputRef.current) {
      photoInputRef.current.value = '';
    }
  };

  const handleSwitchRoleLogin = (targetRole: UserRole) => {
    clearPendingRegistration();
    setIsPrefilledFromHome(false);
    clearAuthSession();
    setActiveSessionUser(null);
    handleRegisterReset();
    setFirstName('');
    setLastName('');
    setCountry('');
    setZipCode('');
    setCentre('');
    setDate('');
    setTime('');
    setScheduleErrors({});
    setShowRegistrationSuccess(false);
    setShowThankYouModal(false);
    setRole(targetRole);
    setLoginResetTrigger((n) => n + 1);
    setStep('login');
    scrollToTop();
  };

  const handleResumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (file) {
      setResumeFile(file);
      clearRegError('resume');
    }
  };

  const handleRemoveResume = () => {
    setResumeFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (file) {
      if (photoPreviewUrl) {
        URL.revokeObjectURL(photoPreviewUrl);
      }
      setPhotoFile(file);
      setPhotoPreviewUrl(URL.createObjectURL(file));
      clearRegError('photo');
    }
  };

  const handleRemovePhoto = () => {
    if (photoPreviewUrl) {
      URL.revokeObjectURL(photoPreviewUrl);
    }
    setPhotoFile(null);
    setPhotoPreviewUrl(null);
    if (photoInputRef.current) {
      photoInputRef.current.value = '';
    }
  };

  const handleScheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};

    if (!country) {
      errors.country = 'Please select a country.';
    }
    if (!zipCode) {
      errors.zipCode = 'Please select a zip code.';
    }
    if (!centre) {
      errors.centre = 'Please select a testing centre.';
    }
    if (!date) {
      errors.date = 'Please select a date.';
    }
    if (!time) {
      errors.time = 'Please select a time.';
    }

    setScheduleErrors(errors);

    if (Object.keys(errors).length === 0) {
      setShowThankYouModal(true);
    }
  };

  const handleCloseModal = () => {
    setShowThankYouModal(false);
    setCountry('');
    setZipCode('');
    setCentre('');
    setDate('');
    setTime('');
    setScheduleErrors({});
    scrollToTop();
  };

  const handleContinueFromRegistrationSuccess = () => {
    setShowRegistrationSuccess(false);
    setStep(role === 'employer' ? 'employerDashboard' : 'schedule');
    scrollToTop();
  };

  return (
    <>
      <main className="min-h-[calc(100vh-96px)] w-full flex flex-col items-center justify-start bg-[#F6F9FE] px-4 sm:px-6 pt-8 sm:pt-12 pb-20">
        {step === 'login' && (
          <LoginCard
            role={role}
            initialAuthMode={
              initialView === 'forgot-password' ? 'forgot-email' : 'login'
            }
            resetTrigger={loginResetTrigger}
            onRoleChange={handleRoleChange}
            onLoginSuccess={(email) => {
              const existing = getAuthSession();
              if (
                existing &&
                existing.role === role &&
                existing.email.toLowerCase() === email.toLowerCase()
              ) {
                setActiveSessionUser(existing);
                setFirstName(existing.firstName);
                setLastName(existing.lastName);
                setCompanyName(existing.companyName ?? '');
                setRegEmail(existing.email);
                setPhone(existing.phone);
                setDepartment(existing.department ?? '');
              } else {
                const loggedInUser: SkillKwizUser = {
                  role,
                  fullName: '',
                  firstName: '',
                  lastName: '',
                  email,
                  phone: '',
                  profileCompleted: true,
                  authSource: 'services',
                };
                saveAuthSession(loggedInUser);
                setActiveSessionUser(loggedInUser);
                setRegEmail(email);
              }
              setCameFromRegistration(false);
              setStep(role === 'employer' ? 'employerDashboard' : 'schedule');
              scrollToTop();
            }}
            onGoToSignUp={() => {
              setCameFromRegistration(true);
              setStep('register');
              scrollToTop();
            }}
          />
        )}

        {step === 'register' && (
          <div className="w-full max-w-[820px] rounded-2xl bg-white border border-[#C8DAF5] p-5 sm:p-10 shadow-[0_18px_45px_rgba(11,59,140,0.10)] text-[#1E293B]">
            <div className="flex justify-end mb-4">
              <button
                type="button"
                onClick={() =>
                  handleSwitchRoleLogin(
                    role === 'employer' ? 'employee' : 'employer'
                  )
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F6F9FE] hover:bg-[#0B3B8C] border border-[#E2E8F0] hover:border-[#0B3B8C] text-xs font-medium text-black hover:text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                {role === 'employer'
                  ? 'Switch to Employee Login'
                  : 'Switch to Employer Login'}
              </button>
            </div>

            <h1
              className={`text-2xl sm:text-[28px] font-bold text-center text-black ${
                isPrefilledFromHome ? 'mb-3' : 'mb-7'
              }`}
            >
              {role === 'employee'
                ? 'Employee Registration'
                : 'Employer Registration'}
            </h1>

            {isPrefilledFromHome && (
              <div className="bg-[#EDF3FC] border border-[#BFDBFE] rounded-lg px-3.5 py-2 text-xs sm:text-sm text-[#0B3B8C] text-center mb-6">
                Your details from Sign Up are pre-filled. Complete verification and remaining fields to finish registration.
              </div>
            )}

            <form onSubmit={handleRegisterSubmit} noValidate className="space-y-5">
              <div>
                <label className="block text-xs sm:text-sm font-medium text-black mb-2">
                  Name <span className="text-[#F73C5C]">*</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <input
                      type="text"
                      placeholder="First Name"
                      aria-label="First Name"
                      value={firstName}
                      onChange={(e) => {
                        setFirstName(e.target.value);
                        clearRegError('firstName');
                      }}
                      className="w-full px-4 py-3 rounded-md bg-[#F6F9FE] border border-[#CBD5E1] text-black placeholder-[#64748B] text-xs sm:text-sm outline-none focus:border-[#0B3B8C] focus:ring-2 focus:ring-[#0B3B8C]/20 transition-colors"
                    />
                    {regErrors.firstName && (
                      <p role="alert" className="text-xs text-red-600 mt-1.5">
                        {regErrors.firstName}
                      </p>
                    )}
                  </div>
                  <div>
                    <input
                      type="text"
                      placeholder="Last Name"
                      aria-label="Last Name"
                      value={lastName}
                      onChange={(e) => {
                        setLastName(e.target.value);
                        clearRegError('lastName');
                      }}
                      className="w-full px-4 py-3 rounded-md bg-[#F6F9FE] border border-[#CBD5E1] text-black placeholder-[#64748B] text-xs sm:text-sm outline-none focus:border-[#0B3B8C] focus:ring-2 focus:ring-[#0B3B8C]/20 transition-colors"
                    />
                    {regErrors.lastName && (
                      <p role="alert" className="text-xs text-red-600 mt-1.5">
                        {regErrors.lastName}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {role === 'employer' && (
                <div>
                  <label htmlFor="reg-company" className="block text-xs sm:text-sm font-medium text-black mb-2">
                    Company <span className="text-[#F73C5C]">*</span>
                  </label>
                  <input
                    id="reg-company"
                    type="text"
                    placeholder="Enter Company Name"
                    aria-label="Company Name"
                    value={companyName}
                    onChange={(e) => {
                      setCompanyName(e.target.value);
                      clearRegError('companyName');
                    }}
                    className="w-full px-4 py-3 rounded-md bg-[#F6F9FE] border border-[#CBD5E1] text-black placeholder-[#64748B] text-xs sm:text-sm outline-none focus:border-[#0B3B8C] focus:ring-2 focus:ring-[#0B3B8C]/20 transition-colors"
                  />
                  {regErrors.companyName && (
                    <p role="alert" className="text-xs text-red-600 mt-1.5">
                      {regErrors.companyName}
                    </p>
                  )}
                </div>
              )}

              <div>
                <label htmlFor="reg-email" className="block text-xs sm:text-sm font-medium text-black mb-2">
                  Email <span className="text-[#F73C5C]">*</span>
                </label>
                <div className="flex rounded-md overflow-hidden bg-[#F6F9FE] border border-[#CBD5E1] focus-within:border-[#0B3B8C] focus-within:ring-2 focus-within:ring-[#0B3B8C]/20 transition-colors">
                  <input
                    id="reg-email"
                    type="email"
                    placeholder="Enter Email"
                    aria-label="Registration Email"
                    value={regEmail}
                    onChange={(e) => {
                      setRegEmail(e.target.value);
                      resetEmailOtpState();
                      clearRegError('email');
                    }}
                    className="min-w-0 flex-1 px-4 py-3 bg-transparent text-black placeholder-[#64748B] text-xs sm:text-sm outline-none"
                  />
                  <button
                    type="button"
                    disabled={emailOtpSending}
                    onClick={handleGetEmailOtp}
                    className="px-3.5 sm:px-4 bg-[#F73C5C] text-xs sm:text-sm font-semibold text-white disabled:opacity-60 transition-transform duration-200 ease-out hover:scale-[1.03] cursor-pointer disabled:cursor-not-allowed whitespace-nowrap flex-shrink-0"
                  >
                    {emailOtpSending
                      ? 'Sending...'
                      : emailOtpVerified
                        ? 'Verified'
                        : emailOtpSent
                          ? 'OTP Sent'
                          : 'Get OTP'}
                  </button>
                </div>
                {emailOtpSent && (
                  <OtpInputRow
                    id="reg-email-otp"
                    label="Email OTP"
                    value={emailOtp}
                    isVerified={emailOtpVerified}
                    isVerifying={emailOtpVerifying}
                    isResending={emailOtpSending}
                    cooldown={emailCooldown}
                    statusMessage={emailOtpStatus}
                    previewMode={emailPreviewMode}
                    previewOtp={emailPreviewOtp}
                    error={emailOtpError}
                    onChange={(digits) => {
                      setEmailOtp(digits);
                      setEmailOtpError('');
                    }}
                    onVerify={handleVerifyEmailOtp}
                    onResend={handleGetEmailOtp}
                  />
                )}
                {regErrors.email && (
                  <p role="alert" className="text-xs text-red-600 mt-1.5">
                    {regErrors.email}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="reg-phone" className="block text-xs sm:text-sm font-medium text-black mb-2">
                  Phone <span className="text-[#F73C5C]">*</span>
                </label>
                <div className="flex rounded-md overflow-hidden bg-[#F6F9FE] border border-[#CBD5E1] focus-within:border-[#0B3B8C] focus-within:ring-2 focus-within:ring-[#0B3B8C]/20 transition-colors">
                  <input
                    id="reg-phone"
                    type="tel"
                    maxLength={12}
                    placeholder="Enter Phone No."
                    aria-label="Phone Number"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value.replace(/[^\d+]/g, ''));
                      resetPhoneOtpState();
                      clearRegError('phone');
                    }}
                    className="min-w-0 flex-1 px-4 py-3 bg-transparent text-black placeholder-[#64748B] text-xs sm:text-sm outline-none"
                  />
                  <button
                    type="button"
                    disabled={phoneOtpSending}
                    onClick={handleGetPhoneOtp}
                    className="px-3.5 sm:px-4 bg-[#F73C5C] text-xs sm:text-sm font-semibold text-white disabled:opacity-60 transition-transform duration-200 ease-out hover:scale-[1.03] cursor-pointer disabled:cursor-not-allowed whitespace-nowrap flex-shrink-0"
                  >
                    {phoneOtpSending
                      ? 'Sending...'
                      : phoneOtpVerified
                        ? 'Verified'
                        : phoneOtpSent
                          ? 'OTP Sent'
                          : 'Get OTP'}
                  </button>
                </div>
                {phoneOtpSent && (
                  <OtpInputRow
                    id="reg-phone-otp"
                    label="Phone OTP"
                    value={phoneOtp}
                    isVerified={phoneOtpVerified}
                    isVerifying={phoneOtpVerifying}
                    isResending={phoneOtpSending}
                    cooldown={phoneCooldown}
                    statusMessage={phoneOtpStatus}
                    previewMode={phonePreviewMode}
                    previewOtp={phonePreviewOtp}
                    error={phoneOtpError}
                    onChange={(digits) => {
                      setPhoneOtp(digits);
                      setPhoneOtpError('');
                    }}
                    onVerify={handleVerifyPhoneOtp}
                    onResend={handleGetPhoneOtp}
                  />
                )}
                {regErrors.phone && (
                  <p role="alert" className="text-xs text-red-600 mt-1.5">
                    {regErrors.phone}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reg-password" className="block text-xs sm:text-sm font-medium text-black mb-2">
                    Password <span className="text-[#F73C5C]">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="reg-password"
                      type={showRegPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder="Create password"
                      aria-label="Password"
                      value={regPassword}
                      onChange={(e) => {
                        setRegPassword(e.target.value);
                        clearRegError('password');
                        if (regConfirmPassword && e.target.value === regConfirmPassword) {
                          clearRegError('confirmPassword');
                        }
                      }}
                      className="w-full px-4 py-3 pr-10 rounded-md bg-[#F6F9FE] border border-[#CBD5E1] text-black placeholder-[#64748B] text-xs sm:text-sm outline-none focus:border-[#0B3B8C] focus:ring-2 focus:ring-[#0B3B8C]/20 transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPassword((s) => !s)}
                      aria-label={showRegPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-black cursor-pointer"
                    >
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    </button>
                  </div>
                  {regErrors.password && (
                    <p role="alert" className="text-xs text-red-600 mt-1.5">
                      {regErrors.password}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="reg-confirm-password" className="block text-xs sm:text-sm font-medium text-black mb-2">
                    Confirm Password <span className="text-[#F73C5C]">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="reg-confirm-password"
                      type={showRegConfirmPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder="Re-enter password"
                      aria-label="Confirm Password"
                      value={regConfirmPassword}
                      onChange={(e) => {
                        setRegConfirmPassword(e.target.value);
                        clearRegError('confirmPassword');
                      }}
                      className="w-full px-4 py-3 pr-10 rounded-md bg-[#F6F9FE] border border-[#CBD5E1] text-black placeholder-[#64748B] text-xs sm:text-sm outline-none focus:border-[#0B3B8C] focus:ring-2 focus:ring-[#0B3B8C]/20 transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegConfirmPassword((s) => !s)}
                      aria-label={showRegConfirmPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-black cursor-pointer"
                    >
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    </button>
                  </div>
                  {regErrors.confirmPassword && (
                    <p role="alert" className="text-xs text-red-600 mt-1.5">
                      {regErrors.confirmPassword}
                    </p>
                  )}
                </div>
              </div>

              {role === 'employer' && (
                <>
                  <div>
                    <label className="block text-xs sm:text-sm font-medium text-black mb-2.5">
                      Are you Authorized to Pay ?{' '}
                      <span className="text-[#F73C5C]">*</span>
                    </label>
                    <div className="flex items-center gap-6">
                      <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-black cursor-pointer">
                        <input
                          type="radio"
                          name="authorizedToPay"
                          value="yes"
                          checked={authorizedToPay === 'yes'}
                          onChange={() => {
                            setAuthorizedToPay('yes');
                            clearRegError('authorizedToPay');
                          }}
                          className="w-3.5 h-3.5 accent-[#0B3B8C] cursor-pointer"
                        />
                        <span>Yes</span>
                      </label>

                      <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-black cursor-pointer">
                        <input
                          type="radio"
                          name="authorizedToPay"
                          value="no"
                          checked={authorizedToPay === 'no'}
                          onChange={() => {
                            setAuthorizedToPay('no');
                            setAuthorizationDetails('');
                            clearRegError('authorizedToPay');
                            clearRegError('authorizationDetails');
                          }}
                          className="w-3.5 h-3.5 accent-[#0B3B8C] cursor-pointer"
                        />
                        <span>No</span>
                      </label>
                    </div>
                    {regErrors.authorizedToPay && (
                      <p role="alert" className="text-xs text-red-600 mt-1.5">
                        {regErrors.authorizedToPay}
                      </p>
                    )}

                    {authorizedToPay === 'yes' && (
                      <div className="mt-3.5">
                        <input
                          type="text"
                          placeholder="Authorization Details"
                          aria-label="Authorization Details"
                          value={authorizationDetails}
                          onChange={(e) => {
                            setAuthorizationDetails(e.target.value);
                            clearRegError('authorizationDetails');
                          }}
                          className="w-full px-4 py-3 rounded-md bg-[#F6F9FE] border border-[#CBD5E1] text-black placeholder-[#64748B] text-xs sm:text-sm outline-none focus:border-[#0B3B8C] focus:ring-2 focus:ring-[#0B3B8C]/20 transition-colors"
                        />
                        {regErrors.authorizationDetails && (
                          <p role="alert" className="text-xs text-red-600 mt-1.5">
                            {regErrors.authorizationDetails}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  <div>
                    <label htmlFor="reg-department" className="block text-xs sm:text-sm font-medium text-black mb-2">
                      Department <span className="text-[#F73C5C]">*</span>
                    </label>
                    <select
                      id="reg-department"
                      aria-label="Department"
                      value={department}
                      onChange={(e) => {
                        setDepartment(e.target.value);
                        clearRegError('department');
                      }}
                      className="w-full px-4 py-3 rounded-md bg-[#F6F9FE] border border-[#CBD5E1] text-black text-xs sm:text-sm outline-none focus:border-[#0B3B8C] focus:ring-2 focus:ring-[#0B3B8C]/20 transition-colors"
                    >
                      <option value="">Select Department</option>
                      {DEPARTMENTS.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                    {regErrors.department && (
                      <p role="alert" className="text-xs text-red-600 mt-1.5">
                        {regErrors.department}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs sm:text-sm font-medium text-black mb-2">
                      Upload Photo <span className="text-[#F73C5C]">*</span>
                    </label>
                    <input
                      ref={photoInputRef}
                      type="file"
                      accept="image/*"
                      aria-label="Upload Photo"
                      onChange={handlePhotoChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => photoInputRef.current?.click()}
                      className="w-full px-4 py-3 rounded-md bg-[#F6F9FE] hover:bg-[#EDF3FC] border border-[#CBD5E1] hover:border-[#0B3B8C] text-black text-xs sm:text-sm flex items-center gap-2.5 transition-colors cursor-pointer text-left"
                    >
                      <svg className="w-4 h-4 text-[#0B3B8C] flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="17 8 12 3 7 8" />
                        <line x1="12" y1="3" x2="12" y2="15" />
                      </svg>
                      <span>{photoFile ? 'Change Photo' : 'Upload your Photo'}</span>
                    </button>

                    {photoFile && photoPreviewUrl && (
                      <div className="mt-2.5 px-4 py-2.5 rounded-md bg-[#EDF3FC] border border-[#C8DAF5] flex items-center justify-between gap-3 text-xs text-black">
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <img
                            src={photoPreviewUrl}
                            alt="Uploaded preview"
                            className="w-8 h-8 rounded-full object-cover flex-shrink-0 border border-[#C8DAF5]"
                          />
                          <span className="truncate font-medium">{photoFile.name}</span>
                        </div>
                        <button
                          type="button"
                          onClick={handleRemovePhoto}
                          aria-label="Remove uploaded photo"
                          className="text-[#64748B] hover:text-[#F73C5C] flex-shrink-0 cursor-pointer font-medium"
                        >
                          × Remove
                        </button>
                      </div>
                    )}

                    {regErrors.photo && (
                      <p role="alert" className="text-xs text-red-600 mt-1.5">
                        {regErrors.photo}
                      </p>
                    )}
                  </div>
                </>
              )}

              {role === 'employee' && (
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-black mb-2">
                    Upload Resume <span className="text-[#F73C5C]">*</span>
                  </label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx"
                    aria-label="Upload Resume"
                    onChange={handleResumeChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full px-4 py-3 rounded-md bg-[#F6F9FE] hover:bg-[#EDF3FC] border border-[#CBD5E1] hover:border-[#0B3B8C] text-black text-xs sm:text-sm flex items-center gap-2.5 transition-colors cursor-pointer text-left"
                  >
                    <svg className="w-4 h-4 text-[#0B3B8C] flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="17 8 12 3 7 8" />
                      <line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                    <span>{resumeFile ? 'Change Resume' : 'Upload your Resume'}</span>
                  </button>

                  {resumeFile && (
                    <div className="mt-2.5 px-4 py-2.5 rounded-md bg-[#EDF3FC] border border-[#C8DAF5] flex items-center justify-between gap-3 text-xs text-black">
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <svg className="w-4 h-4 text-[#0B3B8C] flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <circle cx="12" cy="12" r="9" />
                          <path d="m9 12 2 2 4-4" />
                        </svg>
                        <span className="truncate font-medium">{resumeFile.name}</span>
                      </div>
                      <button
                        type="button"
                        onClick={handleRemoveResume}
                        aria-label="Remove uploaded resume"
                        className="text-[#64748B] hover:text-[#F73C5C] flex-shrink-0 cursor-pointer font-medium"
                      >
                        × Remove
                      </button>
                    </div>
                  )}

                  {regErrors.resume && (
                    <p role="alert" className="text-xs text-red-600 mt-1.5">
                      {regErrors.resume}
                    </p>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-center gap-4 pt-3">
                <button
                  type="submit"
                  className="px-8 py-2.5 rounded-md bg-[#F73C5C] text-white font-semibold text-sm transition-transform duration-200 ease-out hover:scale-[1.03] cursor-pointer shadow-md"
                >
                  Submit
                </button>
                <button
                  type="button"
                  onClick={handleRegisterReset}
                  className="px-8 py-2.5 rounded-md bg-[#F1F5F9] hover:bg-slate-200 border border-[#CBD5E1] text-black font-semibold text-sm transition-colors cursor-pointer"
                >
                  Reset
                </button>
              </div>

              <p className="pt-2 text-center text-xs sm:text-sm text-[#64748B]">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => handleSwitchRoleLogin(role)}
                  className="text-[#0B3B8C] hover:text-[#1565C0] font-semibold cursor-pointer transition-colors"
                >
                  Login
                </button>
              </p>
            </form>
          </div>
        )}

        {step === 'employerDashboard' && (
          <EmployerDashboard
            initialProfile={{
              firstName,
              lastName,
              companyName,
              email: regEmail,
              department,
              phone,
              authorizedToPay:
                authorizedToPay === 'yes'
                  ? 'Yes'
                  : authorizedToPay === 'no'
                    ? 'No'
                    : activeSessionUser?.authorizedToPay ?? '',
              photoName: photoFile?.name ?? activeSessionUser?.photoName ?? '',
              photoPreviewUrl,
            }}
            profileCompleted={activeSessionUser?.profileCompleted ?? true}
            onProfileCompleted={(updated) => {
              setActiveSessionUser(updated);
              setFirstName(updated.firstName);
              setLastName(updated.lastName);
              setCompanyName(updated.companyName ?? '');
              setRegEmail(updated.email);
              setPhone(updated.phone);
              setDepartment(updated.department ?? '');
              if (updated.authorizedToPay === 'Yes') {
                setAuthorizedToPay('yes');
              } else if (updated.authorizedToPay === 'No') {
                setAuthorizedToPay('no');
              }
            }}
            onSwitchToEmployeeLogin={() => handleSwitchRoleLogin('employee')}
          />
        )}

        {step === 'schedule' && (
          <div className="w-full max-w-[820px]">
            <div className="flex items-center justify-between gap-3 mb-3">
              <button
                type="button"
                onClick={() => {
                  setStep(cameFromRegistration ? 'register' : 'login');
                  scrollToTop();
                }}
                aria-label={cameFromRegistration ? 'Go back to registration' : 'Go back to login'}
                className="text-black hover:text-[#0B3B8C] text-xl font-semibold inline-flex items-center cursor-pointer transition-colors"
              >
                &#10094;
              </button>
              <button
                type="button"
                onClick={() => handleSwitchRoleLogin('employer')}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white text-slate-700 border border-slate-200 hover:border-[#0B3B8C] hover:text-[#0B3B8C] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shadow-sm"
              >
                Switch to Employer Login
              </button>
            </div>

            <div className="w-full rounded-2xl bg-white border border-[#C8DAF5] p-5 sm:p-10 shadow-[0_18px_45px_rgba(11,59,140,0.10)] text-black">
              <h1 className="text-2xl sm:text-[28px] font-bold text-center text-black mb-1.5">
                Schedule Assessment
              </h1>
              <p className="text-xs sm:text-[13px] text-[#64748B] text-center mb-5">
                Register for your preferred skill assessment slot
              </p>

              <p className="text-xs sm:text-sm text-black text-center max-w-2xl mx-auto leading-relaxed mb-6">
                Great! Multiple employers have authorized you to take a skill
                assessment with SkillKwiz. Choose one below—you can revisit this
                page anytime to schedule for others.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-5" role="group" aria-label="Authorized employers">
                {Object.keys(EMPLOYER_ASSESSMENTS).map((company) => {
                  const isSelected = selectedEmployer === company;
                  return (
                    <button
                      key={company}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setSelectedEmployer(company)}
                      className={`py-3.5 px-4 rounded-md flex items-center justify-center gap-2.5 text-xs sm:text-sm font-medium transition-all cursor-pointer border ${isSelected
                        ? 'bg-[#EDF3FC] border-[#0B3B8C] text-[#0B3B8C] font-semibold'
                        : 'bg-[#F6F9FE] border-[#E2E8F0] text-black hover:border-[#0B3B8C]'
                        }`}
                    >
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${isSelected ? 'bg-[#0B3B8C]' : 'bg-slate-300'
                          }`}
                      />
                      <span>{company}</span>
                    </button>
                  );
                })}
              </div>

              <div className="w-full px-4 py-3.5 rounded-md bg-[#EDF3FC] border border-[#C8DAF5] border-l-4 border-l-[#0B3B8C] flex items-center gap-3 text-xs sm:text-[13px] text-black mb-6">
                <svg className="w-4 h-4 flex-shrink-0 text-[#0B3B8C]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="16" x2="12" y2="12" />
                  <line x1="12" y1="8" x2="12.01" y2="8" />
                </svg>
                <span>{EMPLOYER_ASSESSMENTS[selectedEmployer]}</span>
              </div>

              <form onSubmit={handleScheduleSubmit} noValidate className="space-y-4">
                <div>
                  <label htmlFor="schedule-country" className="block text-xs sm:text-sm font-medium text-black mb-1.5">
                    Select Country <span className="text-[#F73C5C]">*</span>
                  </label>
                  <select
                    id="schedule-country"
                    aria-label="Select Country"
                    value={country}
                    onChange={(e) => {
                      setCountry(e.target.value);
                      clearScheduleError('country');
                    }}
                    className="w-full px-4 py-3 rounded-md bg-[#F6F9FE] border border-[#CBD5E1] text-black text-xs sm:text-sm outline-none focus:border-[#0B3B8C] focus:ring-2 focus:ring-[#0B3B8C]/20 transition-colors"
                  >
                    <option value="">Select Country</option>
                    {COUNTRIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  {scheduleErrors.country && (
                    <p role="alert" className="text-xs text-red-600 mt-1">
                      {scheduleErrors.country}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="schedule-zip" className="block text-xs sm:text-sm font-medium text-black mb-1.5">
                    Select Zip Code <span className="text-[#F73C5C]">*</span>
                  </label>
                  <select
                    id="schedule-zip"
                    aria-label="Select Zip Code"
                    value={zipCode}
                    onChange={(e) => {
                      setZipCode(e.target.value);
                      clearScheduleError('zipCode');
                    }}
                    className="w-full px-4 py-3 rounded-md bg-[#F6F9FE] border border-[#CBD5E1] text-black text-xs sm:text-sm outline-none focus:border-[#0B3B8C] focus:ring-2 focus:ring-[#0B3B8C]/20 transition-colors"
                  >
                    <option value="">Enter your area&apos;s Zip code</option>
                    {ZIP_CODES.map((z) => (
                      <option key={z} value={z}>
                        {z}
                      </option>
                    ))}
                  </select>
                  {scheduleErrors.zipCode && (
                    <p role="alert" className="text-xs text-red-600 mt-1">
                      {scheduleErrors.zipCode}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="schedule-centre" className="block text-xs sm:text-sm font-medium text-black mb-1.5">
                    Select Testing Centre <span className="text-[#F73C5C]">*</span>
                  </label>
                  <select
                    id="schedule-centre"
                    aria-label="Select Testing Centre"
                    value={centre}
                    onChange={(e) => {
                      setCentre(e.target.value);
                      clearScheduleError('centre');
                    }}
                    className="w-full px-4 py-3 rounded-md bg-[#F6F9FE] border border-[#CBD5E1] text-black text-xs sm:text-sm outline-none focus:border-[#0B3B8C] focus:ring-2 focus:ring-[#0B3B8C]/20 transition-colors"
                  >
                    <option value="">Enter your Centre</option>
                    {TESTING_CENTRES.map((tc) => (
                      <option key={tc} value={tc}>
                        {tc}
                      </option>
                    ))}
                  </select>
                  {scheduleErrors.centre && (
                    <p role="alert" className="text-xs text-red-600 mt-1">
                      {scheduleErrors.centre}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="schedule-date" className="block text-xs sm:text-sm font-medium text-black mb-1.5">
                      Select a Date <span className="text-[#F73C5C]">*</span>
                    </label>
                    <input
                      id="schedule-date"
                      type="date"
                      aria-label="Select a Date"
                      value={date}
                      onChange={(e) => {
                        setDate(e.target.value);
                        clearScheduleError('date');
                      }}
                      className="w-full px-4 py-3 rounded-md bg-[#F6F9FE] border border-[#CBD5E1] text-black text-xs sm:text-sm outline-none focus:border-[#0B3B8C] focus:ring-2 focus:ring-[#0B3B8C]/20 transition-colors [color-scheme:light]"
                    />
                    {scheduleErrors.date && (
                      <p role="alert" className="text-xs text-red-600 mt-1">
                        {scheduleErrors.date}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="schedule-time" className="block text-xs sm:text-sm font-medium text-black mb-1.5">
                      Select Time <span className="text-[#F73C5C]">*</span>
                    </label>
                    <input
                      id="schedule-time"
                      type="time"
                      aria-label="Select Time"
                      value={time}
                      onChange={(e) => {
                        setTime(e.target.value);
                        clearScheduleError('time');
                      }}
                      className="w-full px-4 py-3 rounded-md bg-[#F6F9FE] border border-[#CBD5E1] text-black text-xs sm:text-sm outline-none focus:border-[#0B3B8C] focus:ring-2 focus:ring-[#0B3B8C]/20 transition-colors [color-scheme:light]"
                    />
                    {scheduleErrors.time && (
                      <p role="alert" className="text-xs text-red-600 mt-1">
                        {scheduleErrors.time}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex justify-center pt-4">
                  <button
                    type="submit"
                    className="px-12 py-2.5 rounded-md bg-[#F73C5C] text-white font-semibold text-sm transition-transform duration-200 ease-out hover:scale-[1.03] cursor-pointer shadow-md"
                  >
                    Submit
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>

      <SuccessModal
        isOpen={showRegistrationSuccess}
        titleId="registration-success-modal-title"
        title="Registration Successful!"
        message={
          role === 'employer'
            ? 'Your employer account has been created successfully. You can now access all employer features.'
            : 'Your employee account has been created successfully. You can now proceed to schedule your assessment.'
        }
        primaryLabel={
          role === 'employer'
            ? 'Continue to Profile'
            : 'Continue to Assessment'
        }
        onPrimary={handleContinueFromRegistrationSuccess}
        secondaryLabel={
          role === 'employer'
            ? 'Switch to Employee Login'
            : 'Switch to Employer Login'
        }
        onSecondary={() =>
          handleSwitchRoleLogin(role === 'employer' ? 'employee' : 'employer')
        }
        onClose={handleContinueFromRegistrationSuccess}
      />

      <SuccessModal
        isOpen={showThankYouModal}
        titleId="thank-you-modal-title"
        title="Thank You!"
        message="Your assessment has been scheduled successfully."
        primaryLabel="Close"
        onPrimary={handleCloseModal}
        onClose={handleCloseModal}
      />
    </>
  );
}
