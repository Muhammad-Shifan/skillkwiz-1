'use client';

import React, { useState } from 'react';
import Link from 'next/link';

export default function AuthSection() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [role, setRole] = useState<'employee' | 'employer'>('employee');

  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [contact, setContact] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [authError, setAuthError] = useState('');
  const [successModal, setSuccessModal] = useState<{
    title: string;
    message: string;
  } | null>(null);

  const clearMessages = () => {
    setErrors({});
    setAuthError('');
    setSuccessModal(null);
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  const handleModeSwitch = (newMode: 'signin' | 'signup') => {
    setMode(newMode);
    clearMessages();
  };

  const handleRoleSwitch = (newRole: 'employee' | 'employer') => {
    setRole(newRole);
    if (newRole === 'employee') {
      setCompanyName('');
    }
    clearMessages();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (mode === 'signin') {
      if (!email.trim() || !password.trim()) {
        setAuthError('Please enter your email and password.');
        return;
      }
      if (!emailRegex.test(email.trim())) {
        setAuthError('Please enter a valid email address.');
        return;
      }
      setSuccessModal({
        title: 'Welcome Back!',
        message: 'Signed in successfully! Welcome back to SkillKwiz.',
      });
      return;
    }

    const newErrors: Record<string, string> = {};

    if (!fullName.trim()) {
      newErrors.fullName = 'Full Name is required.';
    }

    if (role === 'employer' && !companyName.trim()) {
      newErrors.companyName = 'Company Name is required.';
    }

    if (!email.trim() || !emailRegex.test(email.trim())) {
      newErrors.email =
        role === 'employer'
          ? 'Please enter a valid work email address.'
          : 'Please enter a valid email address.';
    }

    const digitsOnly = contact.replace(/\D/g, '');
    if (digitsOnly.length !== 10) {
      newErrors.contact = 'Contact Number must be exactly 10 digits.';
    }

    if (password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters.';
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = 'Confirm Password is required.';
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSuccessModal({
      title: 'Account Created!',
      message: 'Account created successfully! Welcome to SkillKwiz.',
    });
  };

  return (
    <section className="w-full bg-[#F6F9FE] py-16 px-4 sm:px-6">
      <div className="max-w-[960px] mx-auto rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2 shadow-xl border border-[#C8DAF5]">
        <div className="bg-white flex items-center justify-center p-8 sm:p-10">
          <div className="w-full max-w-[340px] flex flex-col items-center justify-center text-center py-4">
            <h2 className="text-3xl sm:text-[34px] font-extrabold uppercase tracking-tight leading-[1.08] select-none">
              <span className="block text-[#E13B5A]">SKILL</span>
              <span className="block text-[#1FA2D6]">ASSESSMENT</span>
              <span className="block text-[#F2D04E]">LIBRARY</span>
            </h2>

            <div
              className="grid grid-cols-3 gap-x-7 gap-y-7 sm:gap-x-10 sm:gap-y-8 mt-9 items-center justify-items-center"
              aria-hidden="true"
            >
              {/* Row 1, Col 1: Target / Bullseye */}
              <svg
                className="w-12 h-12 sm:w-14 sm:h-14"
                viewBox="0 0 48 48"
                fill="none"
              >
                <circle cx="24" cy="24" r="18" stroke="#E13B5A" strokeWidth="2.6" />
                <circle cx="24" cy="24" r="11" stroke="#E13B5A" strokeWidth="2.6" />
                <circle cx="24" cy="24" r="4.5" stroke="#1FA2D6" strokeWidth="2.6" />
              </svg>

              {/* Row 1, Col 2: Bar Chart (short, tall, medium) */}
              <svg
                className="w-12 h-12 sm:w-14 sm:h-14"
                viewBox="0 0 48 48"
                fill="none"
              >
                <rect x="8" y="25" width="7" height="15" rx="2.5" fill="#1FA2D6" />
                <rect x="20.5" y="10" width="7" height="30" rx="2.5" fill="#1FA2D6" />
                <rect x="33" y="18" width="7" height="22" rx="2.5" fill="#1FA2D6" />
              </svg>

              {/* Row 1, Col 3: Play Button */}
              <svg
                className="w-12 h-12 sm:w-14 sm:h-14"
                viewBox="0 0 48 48"
                fill="none"
              >
                <circle cx="24" cy="24" r="19" fill="#E5E7EB" />
                <polygon
                  points="20,16 33,24 20,32"
                  stroke="#374151"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                  fill="none"
                />
              </svg>

              {/* Row 2, Col 1: Magnifying Glass */}
              <svg
                className="w-12 h-12 sm:w-14 sm:h-14"
                viewBox="0 0 48 48"
                fill="none"
              >
                <circle cx="21" cy="21" r="12" stroke="#1FA2D6" strokeWidth="2.8" />
                <line
                  x1="30"
                  y1="30"
                  x2="40"
                  y2="40"
                  stroke="#1FA2D6"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
              </svg>

              {/* Row 2, Col 2: Users / Team */}
              <svg
                className="w-12 h-12 sm:w-14 sm:h-14"
                viewBox="0 0 48 48"
                fill="none"
              >
                <circle cx="18" cy="17" r="5.5" stroke="#1FA2D6" strokeWidth="2.5" />
                <path
                  d="M8.5 36c0-5.2 4.3-9 9.5-9s9.5 3.8 9.5 9"
                  stroke="#1FA2D6"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <circle cx="32" cy="19" r="4.5" stroke="#1FA2D6" strokeWidth="2.5" />
                <path
                  d="M29 27.5c4.8.4 8.5 3.8 8.5 8.5"
                  stroke="#1FA2D6"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>

              {/* Row 2, Col 3: Document / File */}
              <svg
                className="w-12 h-12 sm:w-14 sm:h-14"
                viewBox="0 0 48 48"
                fill="none"
              >
                <rect
                  x="11"
                  y="7"
                  width="26"
                  height="34"
                  rx="4"
                  stroke="#F2D04E"
                  strokeWidth="2.6"
                />
                <line
                  x1="17"
                  y1="16"
                  x2="31"
                  y2="16"
                  stroke="#F2D04E"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
                <line
                  x1="17"
                  y1="23"
                  x2="31"
                  y2="23"
                  stroke="#F2D04E"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
                <line
                  x1="17"
                  y1="30"
                  x2="26"
                  y2="30"
                  stroke="#F2D04E"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-[#0B3B8C] to-[#072459] p-6 sm:p-10 flex flex-col justify-center text-white">
          <div className="flex bg-white/10 rounded-xl p-1 mb-6 overflow-hidden">
            <button
              type="button"
              onClick={() => handleModeSwitch('signin')}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-colors cursor-pointer text-center ${
                mode === 'signin'
                  ? 'bg-white/20 text-white shadow-sm'
                  : 'text-blue-100 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch('signup')}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-colors cursor-pointer text-center ${
                mode === 'signup'
                  ? 'bg-white/20 text-white shadow-sm'
                  : 'text-blue-100 hover:text-white'
              }`}
            >
              Sign Up
            </button>
          </div>

          <h2 className="text-xl sm:text-[22px] font-bold text-left mb-4">
            {mode === 'signin' ? 'Sign in to SkillKwiz' : 'Sign up for SkillKwiz'}
          </h2>

          {mode === 'signup' && (
            <div className="flex bg-white/10 rounded-xl p-1 mb-4 overflow-hidden">
              <button
                type="button"
                onClick={() => handleRoleSwitch('employee')}
                className={`flex-1 py-2 text-xs sm:text-sm rounded-lg transition-colors cursor-pointer text-center ${
                  role === 'employee'
                    ? 'bg-white text-[#0B3B8C] font-semibold shadow-sm'
                    : 'text-blue-100 font-medium hover:text-white'
                }`}
              >
                Employee
              </button>
              <button
                type="button"
                onClick={() => handleRoleSwitch('employer')}
                className={`flex-1 py-2 text-xs sm:text-sm rounded-lg transition-colors cursor-pointer text-center ${
                  role === 'employer'
                    ? 'bg-white text-[#0B3B8C] font-semibold shadow-sm'
                    : 'text-blue-100 font-medium hover:text-white'
                }`}
              >
                Employer
              </button>
            </div>
          )}

          {authError && (
            <div role="alert" className="w-full px-4 py-3 mb-4 rounded-md bg-red-500/20 border border-red-400 text-red-200 text-xs sm:text-sm">
              {authError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
            {mode === 'signup' && (
              <>
                <div>
                  <label htmlFor="auth-full-name" className="text-xs font-medium text-blue-100/90 mb-1 block">
                    Full Name
                  </label>
                  <input
                    id="auth-full-name"
                    type="text"
                    placeholder="Full Name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-4 py-3 rounded-md bg-[#eef2f6] text-gray-800 placeholder-gray-500 text-[15px] outline-none focus:ring-2 focus:ring-[#4FC3F7]"
                  />
                  {errors.fullName && (
                    <p className="text-xs text-red-300 mt-1">{errors.fullName}</p>
                  )}
                </div>

                {role === 'employer' && (
                  <div>
                    <label htmlFor="auth-company-name" className="text-xs font-medium text-blue-100/90 mb-1 block">
                      Company Name
                    </label>
                    <input
                      id="auth-company-name"
                      type="text"
                      placeholder="Company Name"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="w-full px-4 py-3 rounded-md bg-[#eef2f6] text-gray-800 placeholder-gray-500 text-[15px] outline-none focus:ring-2 focus:ring-[#4FC3F7]"
                    />
                    {errors.companyName && (
                      <p className="text-xs text-red-300 mt-1">{errors.companyName}</p>
                    )}
                  </div>
                )}
              </>
            )}

            <div>
              <label htmlFor="auth-email" className="text-xs font-medium text-blue-100/90 mb-1 block">
                {mode === 'signup' && role === 'employer' ? 'Work Email' : 'Email'}
              </label>
              <input
                id="auth-email"
                type="email"
                placeholder={
                  mode === 'signup' && role === 'employer' ? 'Work Email' : 'Email'
                }
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-md bg-[#eef2f6] text-gray-800 placeholder-gray-500 text-[15px] outline-none focus:ring-2 focus:ring-[#4FC3F7]"
              />
              {mode === 'signup' && errors.email && (
                <p className="text-xs text-red-300 mt-1">{errors.email}</p>
              )}
            </div>

            {mode === 'signup' && (
              <div>
                <label htmlFor="auth-phone" className="text-xs font-medium text-blue-100/90 mb-1 block">
                  Phone Number
                </label>
                <input
                  id="auth-phone"
                  type="tel"
                  maxLength={10}
                  placeholder="Contact Number (10 digits)"
                  value={contact}
                  onChange={(e) => setContact(e.target.value.replace(/\D/g, ''))}
                  className="w-full px-4 py-3 rounded-md bg-[#eef2f6] text-gray-800 placeholder-gray-500 text-[15px] outline-none focus:ring-2 focus:ring-[#4FC3F7]"
                />
                {errors.contact && (
                  <p className="text-xs text-red-300 mt-1">{errors.contact}</p>
                )}
              </div>
            )}

            <div>
              <label htmlFor="auth-password" className="text-xs font-medium text-blue-100/90 mb-1 block">
                Password
              </label>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 pr-10 rounded-md bg-[#eef2f6] text-gray-800 placeholder-gray-500 text-[15px] outline-none focus:ring-2 focus:ring-[#4FC3F7]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-800 cursor-pointer"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                </button>
              </div>
              {mode === 'signup' && errors.password && (
                <p className="text-xs text-red-300 mt-1">{errors.password}</p>
              )}
            </div>

            {mode === 'signup' && (
              <div>
                <label htmlFor="auth-confirm-password" className="text-xs font-medium text-blue-100/90 mb-1 block">
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    id="auth-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="Confirm Password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-4 py-3 pr-10 rounded-md bg-[#eef2f6] text-gray-800 placeholder-gray-500 text-[15px] outline-none focus:ring-2 focus:ring-[#4FC3F7]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((s) => !s)}
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-800 cursor-pointer"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="text-xs text-red-300 mt-1">{errors.confirmPassword}</p>
                )}
              </div>
            )}

            {mode === 'signin' && (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs mt-0.5">
                <label className="flex items-center gap-2 cursor-pointer text-white/95">
                  <input
                    type="checkbox"
                    className="w-3.5 h-3.5 accent-[#ef4460] rounded"
                  />
                  <span>Remember me</span>
                </label>
                <Link
                  href="/forgot-password"
                  className="text-white/95 hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-[#F73C5C] text-white font-semibold py-3 rounded-md transition-transform duration-200 ease-out hover:scale-[1.03] cursor-pointer mt-1.5 text-[15px]"
            >
              {mode === 'signin' ? 'Sign In' : 'Sign Up'}
            </button>
          </form>

          <div className="text-center text-xs text-white/90 my-4">
            {mode === 'signin' ? '— Or Login with —' : '— Or Sign Up with —'}
          </div>

          <div className="flex items-center justify-center gap-4 mb-5">
            <button
              type="button"
              className="w-9 h-9 bg-white rounded-full flex items-center justify-center hover:scale-105 transition-transform cursor-pointer shadow-sm"
            >
              <img
                src="/google-icon.svg"
                alt="Google"
                className="w-5 h-5 object-contain"
              />
            </button>
            <button
              type="button"
              className="w-9 h-9 bg-white rounded-full flex items-center justify-center hover:scale-105 transition-transform cursor-pointer shadow-sm"
            >
              <img
                src="/apple-icon.svg"
                alt="Apple"
                className="w-5 h-5 object-contain"
              />
            </button>
          </div>

          <p className="text-center text-xs text-white/90">
            {mode === 'signin' ? (
              <>
                Don&apos;t have an account?{' '}
                <button
                  type="button"
                  onClick={() => handleModeSwitch('signup')}
                  className="underline font-semibold hover:text-white cursor-pointer"
                >
                  Sign Up
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => handleModeSwitch('signin')}
                  className="underline font-semibold hover:text-white cursor-pointer"
                >
                  Sign In
                </button>
              </>
            )}
          </p>
        </div>
      </div>

      {successModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-md p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="home-auth-success-title"
          onClick={() => setSuccessModal(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-md px-8 py-9 text-center border border-[#E2E8F0]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-[#EDF3FC] border border-[#C8DAF5] flex items-center justify-center">
              <svg
                className="w-6 h-6 text-[#0B3B8C]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="m9 12 2 2 4-4" />
              </svg>
            </div>
            <h3
              id="home-auth-success-title"
              className="text-xl sm:text-2xl font-bold text-black mb-2"
            >
              {successModal.title}
            </h3>
            <p className="text-sm text-[#475569] leading-relaxed mb-6">
              {successModal.message}
            </p>
            <button
              type="button"
              onClick={() => setSuccessModal(null)}
              className="px-8 py-2.5 rounded-md bg-[#F73C5C] text-white font-semibold text-sm transition-transform duration-200 ease-out hover:scale-[1.03] cursor-pointer shadow-md"
            >
              Continue
            </button>
          </div>
        </div>
      )}
    </section>
  );
}