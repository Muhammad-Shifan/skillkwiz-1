'use client';

import React, { useEffect, useRef, useState } from 'react';
import EmployerDashboard from '@/component/EmployerDashboard';
import LoginCard from '@/component/services/LoginCard';
import OtpInputRow from '@/component/services/OtpInputRow';
import {
  COUNTRIES,
  DEPARTMENTS,
  EMAIL_REGEX,
  EMPLOYER_ASSESSMENTS,
  TESTING_CENTRES,
  ZIP_CODES,
} from '@/component/services/constants';
import type { ServiceStep, UserRole } from '@/component/services/types';

export default function ServicesContent() {
  const [step, setStep] = useState<ServiceStep>('login');
  const [role, setRole] = useState<UserRole>('employee');

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [phone, setPhone] = useState('');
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
  const [emailCooldown, setEmailCooldown] = useState(0);

  const [phoneOtpSent, setPhoneOtpSent] = useState(false);
  const [phoneOtp, setPhoneOtp] = useState('');
  const [phoneOtpVerified, setPhoneOtpVerified] = useState(false);
  const [phoneOtpError, setPhoneOtpError] = useState('');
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
  const [showThankYouModal, setShowThankYouModal] = useState(false);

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

  const handleRoleChange = (newRole: UserRole) => {
    setRole(newRole);
    setRegErrors({});
  };

  const handleGetEmailOtp = () => {
    if (!regEmail.trim() || !EMAIL_REGEX.test(regEmail.trim())) {
      setRegErrors((prev) => ({
        ...prev,
        email: 'Please enter a valid email address to receive OTP.',
      }));
      return;
    }
    clearRegError('email');
    setEmailOtpSent(true);
    setEmailOtpError('');
    setEmailCooldown(30);
  };

  const handleVerifyEmailOtp = () => {
    if (!/^\d{6}$/.test(emailOtp)) {
      setEmailOtpError('Please enter a valid 6-digit OTP.');
      return;
    }
    setEmailOtpError('');
    setEmailOtpVerified(true);
    clearRegError('email');
  };

  const handleGetPhoneOtp = () => {
    if (phone.replace(/\D/g, '').length < 10) {
      setRegErrors((prev) => ({
        ...prev,
        phone: 'Please enter a valid 10-digit phone number to receive OTP.',
      }));
      return;
    }
    clearRegError('phone');
    setPhoneOtpSent(true);
    setPhoneOtpError('');
    setPhoneCooldown(30);
  };

  const handleVerifyPhoneOtp = () => {
    if (!/^\d{6}$/.test(phoneOtp)) {
      setPhoneOtpError('Please enter a valid 6-digit OTP.');
      return;
    }
    setPhoneOtpError('');
    setPhoneOtpVerified(true);
    clearRegError('phone');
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
      setStep('success');
    }
  };

  const handleRegisterReset = () => {
    setFirstName('');
    setLastName('');
    setCompanyName('');
    setRegEmail('');
    setPhone('');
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
    setEmailOtpSent(false);
    setEmailOtp('');
    setEmailOtpVerified(false);
    setEmailOtpError('');
    setEmailCooldown(0);
    setPhoneOtpSent(false);
    setPhoneOtp('');
    setPhoneOtpVerified(false);
    setPhoneOtpError('');
    setPhoneCooldown(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    if (photoInputRef.current) {
      photoInputRef.current.value = '';
    }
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
  };

  return (
    <>
      <main className="min-h-[calc(100vh-96px)] w-full flex flex-col items-center justify-start px-4 pt-6 pb-24">
        {step === 'login' && (
          <LoginCard
            role={role}
            onRoleChange={handleRoleChange}
            onLoginSuccess={() => setStep('register')}
            onGoToSignUp={() => setStep('register')}
          />
        )}

        {step === 'register' && (
          <div className="w-full max-w-[820px] rounded-lg bg-gradient-to-br from-[#374672] via-[#536084] to-[#878ea4] p-5 sm:p-10 shadow-2xl text-white">
            <h1 className="text-2xl sm:text-[28px] font-bold text-center mb-7">
              {role === 'employee'
                ? 'Employee Registration'
                : 'Employer Registration'}
            </h1>

            <form onSubmit={handleRegisterSubmit} noValidate className="space-y-5">
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-white mb-2">
                  Name <span className="text-red-400">*</span>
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
                      className="w-full px-4 py-3 rounded-md bg-[#353535] text-white placeholder-gray-400 text-xs sm:text-sm outline-none focus:ring-2 focus:ring-[#50e3c2]"
                    />
                    {regErrors.firstName && (
                      <p role="alert" className="text-xs text-[#ff8a8a] mt-1.5">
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
                      className="w-full px-4 py-3 rounded-md bg-[#353535] text-white placeholder-gray-400 text-xs sm:text-sm outline-none focus:ring-2 focus:ring-[#50e3c2]"
                    />
                    {regErrors.lastName && (
                      <p role="alert" className="text-xs text-[#ff8a8a] mt-1.5">
                        {regErrors.lastName}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {role === 'employer' && (
                <div>
                  <label htmlFor="reg-company" className="block text-xs sm:text-sm font-semibold text-white mb-2">
                    Company <span className="text-red-400">*</span>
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
                    className="w-full px-4 py-3 rounded-md bg-[#353535] text-white placeholder-gray-400 text-xs sm:text-sm outline-none focus:ring-2 focus:ring-[#50e3c2]"
                  />
                  {regErrors.companyName && (
                    <p role="alert" className="text-xs text-[#ff8a8a] mt-1.5">
                      {regErrors.companyName}
                    </p>
                  )}
                </div>
              )}

              <div>
                <label htmlFor="reg-email" className="block text-xs sm:text-sm font-semibold text-white mb-2">
                  Email <span className="text-red-400">*</span>
                </label>
                <div className="flex rounded-md overflow-hidden bg-[#353535] focus-within:ring-2 focus-within:ring-[#50e3c2]">
                  <input
                    id="reg-email"
                    type="email"
                    placeholder="Enter Email"
                    aria-label="Registration Email"
                    value={regEmail}
                    onChange={(e) => {
                      setRegEmail(e.target.value);
                      setEmailOtpSent(false);
                      setEmailOtp('');
                      setEmailOtpVerified(false);
                      setEmailOtpError('');
                      setEmailCooldown(0);
                      clearRegError('email');
                    }}
                    className="min-w-0 flex-1 px-4 py-3 bg-transparent text-white placeholder-gray-400 text-xs sm:text-sm outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleGetEmailOtp}
                    className="px-3.5 sm:px-4 text-xs sm:text-sm font-medium text-white hover:text-[#50e3c2] transition-colors cursor-pointer whitespace-nowrap flex-shrink-0"
                  >
                    {emailOtpVerified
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
                    cooldown={emailCooldown}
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
                  <p role="alert" className="text-xs text-[#ff8a8a] mt-1.5">
                    {regErrors.email}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="reg-phone" className="block text-xs sm:text-sm font-semibold text-white mb-2">
                  Phone <span className="text-red-400">*</span>
                </label>
                <div className="flex rounded-md overflow-hidden bg-[#353535] focus-within:ring-2 focus-within:ring-[#50e3c2]">
                  <input
                    id="reg-phone"
                    type="tel"
                    maxLength={12}
                    placeholder="Enter Phone No."
                    aria-label="Phone Number"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value.replace(/[^\d+]/g, ''));
                      setPhoneOtpSent(false);
                      setPhoneOtp('');
                      setPhoneOtpVerified(false);
                      setPhoneOtpError('');
                      setPhoneCooldown(0);
                      clearRegError('phone');
                    }}
                    className="min-w-0 flex-1 px-4 py-3 bg-transparent text-white placeholder-gray-400 text-xs sm:text-sm outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleGetPhoneOtp}
                    className="px-3.5 sm:px-4 text-xs sm:text-sm font-medium text-white hover:text-[#50e3c2] transition-colors cursor-pointer whitespace-nowrap flex-shrink-0"
                  >
                    {phoneOtpVerified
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
                    cooldown={phoneCooldown}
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
                  <p role="alert" className="text-xs text-[#ff8a8a] mt-1.5">
                    {regErrors.phone}
                  </p>
                )}
              </div>

              {role === 'employer' && (
                <>
                  <div>
                    <label className="block text-xs sm:text-sm font-semibold text-white mb-2.5">
                      Are you Authorized to Pay ?{' '}
                      <span className="text-red-400">*</span>
                    </label>
                    <div className="flex items-center gap-6">
                      <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-white cursor-pointer">
                        <input
                          type="radio"
                          name="authorizedToPay"
                          value="yes"
                          checked={authorizedToPay === 'yes'}
                          onChange={() => {
                            setAuthorizedToPay('yes');
                            clearRegError('authorizedToPay');
                          }}
                          className="w-3.5 h-3.5 accent-[#327cf6] cursor-pointer"
                        />
                        <span>Yes</span>
                      </label>

                      <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-white cursor-pointer">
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
                          className="w-3.5 h-3.5 accent-[#327cf6] cursor-pointer"
                        />
                        <span>No</span>
                      </label>
                    </div>
                    {regErrors.authorizedToPay && (
                      <p role="alert" className="text-xs text-[#ff8a8a] mt-1.5">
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
                          className="w-full px-4 py-3 rounded-md bg-[#353535] text-white placeholder-gray-400 text-xs sm:text-sm outline-none focus:ring-2 focus:ring-[#50e3c2]"
                        />
                        {regErrors.authorizationDetails && (
                          <p role="alert" className="text-xs text-[#ff8a8a] mt-1.5">
                            {regErrors.authorizationDetails}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  <div>
                    <label htmlFor="reg-department" className="block text-xs sm:text-sm font-semibold text-white mb-2">
                      Department <span className="text-red-400">*</span>
                    </label>
                    <select
                      id="reg-department"
                      aria-label="Department"
                      value={department}
                      onChange={(e) => {
                        setDepartment(e.target.value);
                        clearRegError('department');
                      }}
                      className="w-full px-4 py-3 rounded-md bg-[#353535] text-white text-xs sm:text-sm outline-none focus:ring-2 focus:ring-[#50e3c2]"
                    >
                      <option value="">Select Department</option>
                      {DEPARTMENTS.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                    {regErrors.department && (
                      <p role="alert" className="text-xs text-[#ff8a8a] mt-1.5">
                        {regErrors.department}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs sm:text-sm font-semibold text-white mb-2">
                      Upload Photo <span className="text-red-400">*</span>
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
                      className="w-full px-4 py-3 rounded-md bg-[#353535] hover:bg-[#404040] text-white text-xs sm:text-sm flex items-center gap-2.5 transition-colors cursor-pointer text-left"
                    >
                      <svg className="w-4 h-4 text-white/90 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="17 8 12 3 7 8" />
                        <line x1="12" y1="3" x2="12" y2="15" />
                      </svg>
                      <span>{photoFile ? 'Change Photo' : 'Upload your Photo'}</span>
                    </button>

                    {photoFile && photoPreviewUrl && (
                      <div className="mt-2.5 px-4 py-2.5 rounded-md bg-[#3c5686]/80 border border-white/10 flex items-center justify-between gap-3 text-xs text-white">
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <img
                            src={photoPreviewUrl}
                            alt="Uploaded preview"
                            className="w-8 h-8 rounded-full object-cover flex-shrink-0 border border-white/25"
                          />
                          <span className="truncate">{photoFile.name}</span>
                        </div>
                        <button
                          type="button"
                          onClick={handleRemovePhoto}
                          aria-label="Remove uploaded photo"
                          className="text-white/80 hover:text-white flex-shrink-0 cursor-pointer"
                        >
                          × Remove
                        </button>
                      </div>
                    )}

                    {regErrors.photo && (
                      <p role="alert" className="text-xs text-[#ff8a8a] mt-1.5">
                        {regErrors.photo}
                      </p>
                    )}
                  </div>
                </>
              )}

              {role === 'employee' && (
                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-white mb-2">
                    Upload Resume <span className="text-red-400">*</span>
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
                    className="w-full px-4 py-3 rounded-md bg-[#353535] hover:bg-[#404040] text-white text-xs sm:text-sm flex items-center gap-2.5 transition-colors cursor-pointer text-left"
                  >
                    <svg className="w-4 h-4 text-white/90 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="17 8 12 3 7 8" />
                      <line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                    <span>{resumeFile ? 'Change Resume' : 'Upload your Resume'}</span>
                  </button>

                  {resumeFile && (
                    <div className="mt-2.5 px-4 py-2.5 rounded-md bg-[#3c5686]/80 border border-white/10 flex items-center justify-between gap-3 text-xs text-white">
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <svg className="w-4 h-4 text-[#4ade80] flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <circle cx="12" cy="12" r="9" />
                          <path d="m9 12 2 2 4-4" />
                        </svg>
                        <span className="truncate">{resumeFile.name}</span>
                      </div>
                      <button
                        type="button"
                        onClick={handleRemoveResume}
                        aria-label="Remove uploaded resume"
                        className="text-white/80 hover:text-white flex-shrink-0 cursor-pointer"
                      >
                        × Remove
                      </button>
                    </div>
                  )}

                  {regErrors.resume && (
                    <p role="alert" className="text-xs text-[#ff8a8a] mt-1.5">
                      {regErrors.resume}
                    </p>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-center gap-4 pt-3">
                <button
                  type="submit"
                  className="px-8 py-2.5 rounded-md bg-gradient-to-r from-[#50e3c2] to-[#2c8a7e] hover:opacity-95 text-white font-semibold text-sm transition-opacity cursor-pointer shadow"
                >
                  Submit
                </button>
                <button
                  type="button"
                  onClick={handleRegisterReset}
                  className="px-8 py-2.5 rounded-md bg-[#353535] hover:bg-[#444444] text-white font-semibold text-sm transition-colors cursor-pointer"
                >
                  Reset
                </button>
              </div>
            </form>
          </div>
        )}

        {step === 'success' && (
          <div className="w-full max-w-[820px] rounded-lg bg-gradient-to-br from-[#374672] via-[#536084] to-[#878ea4] py-14 px-6 sm:px-8 shadow-2xl text-white flex flex-col items-center text-center">
            <div className="w-16 h-16 rounded-full bg-[#3a7c7a]/60 flex items-center justify-center mb-5">
              <svg className="w-9 h-9 text-[#34d399]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="m9 12 2 2 4-4" />
              </svg>
            </div>

            <h1 className="text-2xl sm:text-[28px] font-bold mb-3">
              Registration Successful!
            </h1>
            <p className="text-xs sm:text-sm text-white/85 max-w-md leading-relaxed mb-7">
              {role === 'employer'
                ? 'Your employer account has been created successfully. You can now access all employer features.'
                : 'Your employee account has been created successfully. You can now proceed to schedule your assessment.'}
            </p>

            <button
              type="button"
              onClick={() =>
                setStep(role === 'employer' ? 'employerDashboard' : 'schedule')
              }
              className="px-7 py-3 rounded-md bg-gradient-to-r from-[#50e3c2] to-[#2c8a7e] hover:opacity-95 text-white font-semibold text-sm transition-opacity cursor-pointer shadow"
            >
              {role === 'employer'
                ? 'Continue to Profile'
                : 'Continue to Assessment'}
            </button>
          </div>
        )}

        {step === 'employerDashboard' && (
          <EmployerDashboard
            initialProfile={{
              firstName,
              lastName,
              companyName,
              department,
              phone,
              photoPreviewUrl,
            }}
          />
        )}

        {step === 'schedule' && (
          <div className="w-full max-w-[820px]">
            <button
              type="button"
              onClick={() => setStep('register')}
              aria-label="Go back to registration"
              className="text-white hover:text-[#50e3c2] text-xl font-semibold mb-3 inline-flex items-center cursor-pointer transition-colors"
            >
              &#10094;
            </button>

            <div className="w-full rounded-lg bg-gradient-to-br from-[#374672] via-[#536084] to-[#878ea4] p-5 sm:p-10 shadow-2xl text-white">
              <h1 className="text-2xl sm:text-[28px] font-bold text-center mb-1.5">
                Schedule Assessment
              </h1>
              <p className="text-xs sm:text-[13px] text-white/80 text-center mb-5">
                Register for your preferred skill assessment slot
              </p>

              <p className="text-xs sm:text-sm text-white/95 text-center max-w-2xl mx-auto leading-relaxed mb-6">
                Great!! multiple employers have authorised you to take a skill
                assessment with SkillKwizz . Choose one. You can revisit this
                page to schedule for others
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
                      className={`py-3.5 px-4 rounded-md bg-[#353535] flex items-center justify-center gap-2.5 text-xs sm:text-sm font-medium transition-all cursor-pointer border ${
                        isSelected
                          ? 'border-[#34d399] text-white'
                          : 'border-transparent text-white/90 hover:bg-[#3f3f3f]'
                      }`}
                    >
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${
                          isSelected ? 'bg-[#34d399]' : 'bg-gray-400'
                        }`}
                      />
                      <span>{company}</span>
                    </button>
                  );
                })}
              </div>

              <div className="w-full px-4 py-3.5 rounded-md bg-[#3b5b92]/80 border border-white/10 flex items-center gap-3 text-xs sm:text-[13px] text-white mb-6">
                <svg className="w-4 h-4 flex-shrink-0 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="16" x2="12" y2="12" />
                  <line x1="12" y1="8" x2="12.01" y2="8" />
                </svg>
                <span>{EMPLOYER_ASSESSMENTS[selectedEmployer]}</span>
              </div>

              <form onSubmit={handleScheduleSubmit} noValidate className="space-y-4">
                <div>
                  <label htmlFor="schedule-country" className="block text-xs sm:text-sm font-semibold text-white mb-1.5">
                    Select Country <span className="text-red-400">*</span>
                  </label>
                  <select
                    id="schedule-country"
                    aria-label="Select Country"
                    value={country}
                    onChange={(e) => {
                      setCountry(e.target.value);
                      clearScheduleError('country');
                    }}
                    className="w-full px-4 py-3 rounded-md bg-[#353535] text-white text-xs sm:text-sm outline-none focus:ring-2 focus:ring-[#50e3c2]"
                  >
                    <option value="">Select Country</option>
                    {COUNTRIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  {scheduleErrors.country && (
                    <p role="alert" className="text-xs text-[#ff8a8a] mt-1">
                      {scheduleErrors.country}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="schedule-zip" className="block text-xs sm:text-sm font-semibold text-white mb-1.5">
                    Select Zip Code <span className="text-red-400">*</span>
                  </label>
                  <select
                    id="schedule-zip"
                    aria-label="Select Zip Code"
                    value={zipCode}
                    onChange={(e) => {
                      setZipCode(e.target.value);
                      clearScheduleError('zipCode');
                    }}
                    className="w-full px-4 py-3 rounded-md bg-[#353535] text-white text-xs sm:text-sm outline-none focus:ring-2 focus:ring-[#50e3c2]"
                  >
                    <option value="">Enter your area&apos;s Zip code</option>
                    {ZIP_CODES.map((z) => (
                      <option key={z} value={z}>
                        {z}
                      </option>
                    ))}
                  </select>
                  {scheduleErrors.zipCode && (
                    <p role="alert" className="text-xs text-[#ff8a8a] mt-1">
                      {scheduleErrors.zipCode}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="schedule-centre" className="block text-xs sm:text-sm font-semibold text-white mb-1.5">
                    Select Testing Centre <span className="text-red-400">*</span>
                  </label>
                  <select
                    id="schedule-centre"
                    aria-label="Select Testing Centre"
                    value={centre}
                    onChange={(e) => {
                      setCentre(e.target.value);
                      clearScheduleError('centre');
                    }}
                    className="w-full px-4 py-3 rounded-md bg-[#353535] text-white text-xs sm:text-sm outline-none focus:ring-2 focus:ring-[#50e3c2]"
                  >
                    <option value="">Enter your Centre</option>
                    {TESTING_CENTRES.map((tc) => (
                      <option key={tc} value={tc}>
                        {tc}
                      </option>
                    ))}
                  </select>
                  {scheduleErrors.centre && (
                    <p role="alert" className="text-xs text-[#ff8a8a] mt-1">
                      {scheduleErrors.centre}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="schedule-date" className="block text-xs sm:text-sm font-semibold text-white mb-1.5">
                      Select a Date <span className="text-red-400">*</span>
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
                      className="w-full px-4 py-3 rounded-md bg-[#353535] text-white text-xs sm:text-sm outline-none focus:ring-2 focus:ring-[#50e3c2] [color-scheme:dark]"
                    />
                    {scheduleErrors.date && (
                      <p role="alert" className="text-xs text-[#ff8a8a] mt-1">
                        {scheduleErrors.date}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="schedule-time" className="block text-xs sm:text-sm font-semibold text-white mb-1.5">
                      Select Time <span className="text-red-400">*</span>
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
                      className="w-full px-4 py-3 rounded-md bg-[#353535] text-white text-xs sm:text-sm outline-none focus:ring-2 focus:ring-[#50e3c2] [color-scheme:dark]"
                    />
                    {scheduleErrors.time && (
                      <p role="alert" className="text-xs text-[#ff8a8a] mt-1">
                        {scheduleErrors.time}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex justify-center pt-4">
                  <button
                    type="submit"
                    className="px-12 py-2.5 rounded-md bg-gradient-to-r from-[#50e3c2] to-[#2c8a7e] hover:opacity-95 text-white font-semibold text-sm transition-opacity cursor-pointer shadow"
                  >
                    Submit
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>

      {showThankYouModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="thank-you-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4"
        >
          <div className="w-full max-w-[380px] max-h-[90vh] overflow-y-auto rounded-xl bg-white px-6 py-8 sm:px-8 sm:py-9 text-center shadow-2xl">
            <div className="w-14 h-14 rounded-full bg-green-100 mx-auto flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-green-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="m9 12 2 2 4-4" />
              </svg>
            </div>

            <h2 id="thank-you-modal-title" className="text-2xl font-bold text-[#003b82] mb-2">
              Thank You!
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mb-6">
              Your assessment has been scheduled successfully.
            </p>

            <button
              type="button"
              onClick={handleCloseModal}
              className="px-8 py-2.5 rounded-md bg-gradient-to-r from-[#50e3c2] to-[#2c8a7e] hover:opacity-95 text-white font-semibold text-sm transition-opacity cursor-pointer shadow"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}
