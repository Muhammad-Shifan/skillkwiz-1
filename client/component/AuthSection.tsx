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

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [authError, setAuthError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const clearMessages = () => {
    setErrors({});
    setAuthError('');
    setSuccessMessage('');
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
      setSuccessMessage('Signed in successfully! Welcome back to SkillKwiz.');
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

    setSuccessMessage('Account created successfully! Welcome to SkillKwiz.');
  };

  return (
    <section className="w-full bg-[#06183b] py-16 px-4 sm:px-6">
      <div className="max-w-[960px] mx-auto rounded-lg overflow-hidden grid grid-cols-1 md:grid-cols-2 shadow-2xl">
        <div className="bg-white flex items-center justify-center p-8 sm:p-10">
          <img
            src="/left-sign-page.svg"
            alt="Skill Kwiz Dashboard"
            className="w-full max-w-[340px] h-auto object-contain"
          />
        </div>

        <div className="bg-[#00408c] p-6 sm:p-10 flex flex-col justify-center text-white">
          <div className="flex bg-[#002f6c] rounded-md p-0.5 mb-6 overflow-hidden">
            <button
              type="button"
              onClick={() => handleModeSwitch('signin')}
              className={`flex-1 py-2.5 text-sm font-semibold rounded transition-colors cursor-pointer text-center ${
                mode === 'signin'
                  ? 'bg-[#ef4460] text-white'
                  : 'text-white/90 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch('signup')}
              className={`flex-1 py-2.5 text-sm font-semibold rounded transition-colors cursor-pointer text-center ${
                mode === 'signup'
                  ? 'bg-[#ef4460] text-white'
                  : 'text-white/90 hover:text-white'
              }`}
            >
              Sign Up
            </button>
          </div>

          <h2 className="text-xl sm:text-[22px] font-bold text-left mb-4">
            {mode === 'signin' ? 'Sign in to Skill Kwiz' : 'Sign up for SkillKwiz'}
          </h2>

          {mode === 'signup' && (
            <div className="flex bg-[#002f6c] rounded-md p-0.5 mb-4 overflow-hidden">
              <button
                type="button"
                onClick={() => handleRoleSwitch('employee')}
                className={`flex-1 py-2 text-xs sm:text-sm font-semibold rounded transition-colors cursor-pointer text-center ${
                  role === 'employee'
                    ? 'bg-[#0099e5] text-white'
                    : 'text-white/90 hover:text-white'
                }`}
              >
                Employee
              </button>
              <button
                type="button"
                onClick={() => handleRoleSwitch('employer')}
                className={`flex-1 py-2 text-xs sm:text-sm font-semibold rounded transition-colors cursor-pointer text-center ${
                  role === 'employer'
                    ? 'bg-[#0099e5] text-white'
                    : 'text-white/90 hover:text-white'
                }`}
              >
                Employer
              </button>
            </div>
          )}

          {authError && (
            <div className="w-full px-4 py-3 mb-4 rounded-md bg-red-500/20 border border-red-400 text-red-200 text-xs sm:text-sm">
              {authError}
            </div>
          )}

          {successMessage && (
            <div className="w-full px-4 py-3 mb-4 rounded-md bg-[#0a4668] border border-[#00a896] text-white text-xs sm:text-sm">
              {successMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            {mode === 'signup' && (
              <>
                <div>
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-4 py-3.5 rounded-md bg-[#eef2f6] text-gray-800 placeholder-gray-500 text-[15px] outline-none focus:ring-2 focus:ring-[#ef4460]"
                  />
                  {errors.fullName && (
                    <p className="text-xs text-red-400 mt-1">{errors.fullName}</p>
                  )}
                </div>

                {role === 'employer' && (
                  <div>
                    <input
                      type="text"
                      placeholder="Company Name"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="w-full px-4 py-3.5 rounded-md bg-[#eef2f6] text-gray-800 placeholder-gray-500 text-[15px] outline-none focus:ring-2 focus:ring-[#ef4460]"
                    />
                    {errors.companyName && (
                      <p className="text-xs text-red-400 mt-1">{errors.companyName}</p>
                    )}
                  </div>
                )}
              </>
            )}

            <div>
              <input
                type="email"
                placeholder={
                  mode === 'signup' && role === 'employer' ? 'Work Email' : 'Email'
                }
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3.5 rounded-md bg-[#eef2f6] text-gray-800 placeholder-gray-500 text-[15px] outline-none focus:ring-2 focus:ring-[#ef4460]"
              />
              {mode === 'signup' && errors.email && (
                <p className="text-xs text-red-400 mt-1">{errors.email}</p>
              )}
            </div>

            {mode === 'signup' && (
              <div>
                <input
                  type="tel"
                  maxLength={10}
                  placeholder="Contact Number (10 digits)"
                  value={contact}
                  onChange={(e) => setContact(e.target.value.replace(/\D/g, ''))}
                  className="w-full px-4 py-3.5 rounded-md bg-[#eef2f6] text-gray-800 placeholder-gray-500 text-[15px] outline-none focus:ring-2 focus:ring-[#ef4460]"
                />
                {errors.contact && (
                  <p className="text-xs text-red-400 mt-1">{errors.contact}</p>
                )}
              </div>
            )}

            <div>
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3.5 rounded-md bg-[#eef2f6] text-gray-800 placeholder-gray-500 text-[15px] outline-none focus:ring-2 focus:ring-[#ef4460]"
              />
              {mode === 'signup' && errors.password && (
                <p className="text-xs text-red-400 mt-1">{errors.password}</p>
              )}
            </div>

            {mode === 'signup' && (
              <div>
                <input
                  type="password"
                  placeholder="Confirm Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-3.5 rounded-md bg-[#eef2f6] text-gray-800 placeholder-gray-500 text-[15px] outline-none focus:ring-2 focus:ring-[#ef4460]"
                />
                {errors.confirmPassword && (
                  <p className="text-xs text-red-400 mt-1">{errors.confirmPassword}</p>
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
              className="w-full bg-[#ef4460] hover:bg-[#dc3551] text-white font-semibold py-3 rounded-md transition-colors cursor-pointer mt-1.5 text-[15px]"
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
    </section>
  );
}