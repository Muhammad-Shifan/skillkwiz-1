'use client';

import React, { useEffect, useRef, useState } from 'react';
import CandidateList from '@/component/services/CandidateList';
import SuccessModal from '@/component/services/SuccessModal';
import { scrollToTop } from '@/component/services/scrollToTop';
import {
  CANDIDATE_ID_TYPES,
  COST_UNIT_CODES,
  COST_UNIT_GROUPS,
  COST_UNIT_TEAMS,
  CREDIT_CARD_OPTIONS,
  DEPARTMENTS,
  EMAIL_REGEX,
  INITIAL_CANDIDATES,
  JOB_FAMILIES,
  JOB_FAMILY_SKILLS_MAP,
} from '@/component/services/constants';
import {
  getStoredUserDetails,
  updateAuthSession,
  type SkillKwizUser,
} from '@/lib/authSession';
import { sendEmployerAssessmentRequestMail } from '@/lib/mailApi';
import { appendEmployerRequest } from '@/lib/dashboardStorage';
import { generateResumeId, saveResumeFile } from '@/lib/resumeFileStore';
import type {
  Candidate,
  DashboardTab,
  EmployerProfileData,
  EmployerProfileState,
} from '@/component/services/types';

function buildInitialEmployerProfile(
  initialProfile: EmployerProfileData,
  profileCompleted: boolean
): EmployerProfileState {
  const hasExplicitName =
    Boolean(initialProfile.firstName.trim()) ||
    Boolean(initialProfile.lastName.trim());
  const firstName = hasExplicitName
    ? initialProfile.firstName.trim()
    : profileCompleted
      ? 'Robert'
      : '';
  const lastName = hasExplicitName
    ? initialProfile.lastName.trim()
    : profileCompleted
      ? 'Jane'
      : '';
  const fullName = `${firstName} ${lastName}`.trim() || 'Robert Jane';

  return {
    firstName,
    lastName,
    name: fullName,
    company: initialProfile.companyName.trim() || 'Amazon',
    email: initialProfile.email?.trim() || '',
    department:
      initialProfile.department || (profileCompleted ? 'Human Resources' : ''),
    contactNo: initialProfile.phone.trim() || '6380101407',
    authorizedToPay: initialProfile.authorizedToPay ?? '',
    photoName: initialProfile.photoName ?? '',
    photoUrl: initialProfile.photoPreviewUrl,
  };
}

export default function EmployerDashboard({
  initialProfile,
  profileCompleted = true,
  onProfileCompleted,
  onSwitchToEmployeeLogin,
}: {
  initialProfile: EmployerProfileData;
  profileCompleted?: boolean;
  onProfileCompleted?: (updated: SkillKwizUser) => void;
  onSwitchToEmployeeLogin?: () => void;
}) {
  const [activeTab, setActiveTab] = useState<DashboardTab>('profile');

  const [profile, setProfile] = useState<EmployerProfileState>(() =>
    buildInitialEmployerProfile(initialProfile, profileCompleted)
  );
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editProfileDraft, setEditProfileDraft] =
    useState<EmployerProfileState>(profile);
  const [profileSaveError, setProfileSaveError] = useState('');
  const profilePhotoInputRef = useRef<HTMLInputElement | null>(null);

  const [candFirstName, setCandFirstName] = useState('');
  const [candLastName, setCandLastName] = useState('');
  const [candEmail, setCandEmail] = useState('');
  const [candPhone, setCandPhone] = useState('');
  const [candIdType, setCandIdType] = useState('PAN Card');
  const [candResume, setCandResume] = useState<File | null>(null);
  const [jobFamily, setJobFamily] = useState('');
  const [skillsFamily, setSkillsFamily] = useState('');
  const [selectedSkillOption, setSelectedSkillOption] = useState('');
  const [customSkillInput, setCustomSkillInput] = useState('');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [costUnitGroup, setCostUnitGroup] = useState('HR');
  const [costUnitTeam, setCostUnitTeam] = useState('Talent Acquisition');
  const [costUnitCode, setCostUnitCode] = useState('TA-BU1');
  const [creditCard, setCreditCard] = useState('ICICI Card');
  const [cardholderName, setCardholderName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [billingAddress, setBillingAddress] = useState('');
  const [billingZip, setBillingZip] = useState('');
  const [authorizePayment, setAuthorizePayment] = useState(false);
  const [assessmentErrors, setAssessmentErrors] = useState<Record<string, string>>({});
  const [isAssessmentSubmitting, setIsAssessmentSubmitting] = useState(false);
  const [assessmentSubmitError, setAssessmentSubmitError] = useState('');
  const [showRequestSuccess, setShowRequestSuccess] = useState(false);
  const resumeInputRef = useRef<HTMLInputElement | null>(null);

  const [candidates, setCandidates] = useState<Candidate[]>(INITIAL_CANDIDATES);

  useEffect(() => {
    const nextProfile = buildInitialEmployerProfile(
      initialProfile,
      profileCompleted
    );
    setProfile(nextProfile);
    setEditProfileDraft(nextProfile);
  }, [
    initialProfile.firstName,
    initialProfile.lastName,
    initialProfile.companyName,
    initialProfile.email,
    initialProfile.department,
    initialProfile.phone,
    initialProfile.authorizedToPay,
    initialProfile.photoName,
    initialProfile.photoPreviewUrl,
    profileCompleted,
  ]);

  useEffect(() => {
    scrollToTop();
  }, [activeTab]);

  const clearAssessmentError = (field: string) => {
    setAssessmentErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleProfilePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (!file) return;

    const previewUrl = URL.createObjectURL(file);
    setEditProfileDraft((prev) => ({
      ...prev,
      photoName: file.name,
      photoUrl: previewUrl,
    }));
    setProfileSaveError('');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaveError('');

    const nextFirstName = editProfileDraft.firstName.trim() || profile.firstName;
    const nextLastName = editProfileDraft.lastName.trim() || profile.lastName;
    const nextFullName = `${nextFirstName} ${nextLastName}`.trim() || profile.name;
    const nextCompany = editProfileDraft.company.trim() || profile.company;
    const nextEmail = editProfileDraft.email.trim() || profile.email;
    const nextDepartment = editProfileDraft.department.trim();
    const nextContactNo = editProfileDraft.contactNo.trim() || profile.contactNo;
    const nextAuthorizedToPay = editProfileDraft.authorizedToPay;
    const nextPhotoName = editProfileDraft.photoName || profile.photoName;
    const nextPhotoUrl = editProfileDraft.photoUrl || profile.photoUrl;

    const hasCompletedOnboardingFields =
      Boolean(nextDepartment) &&
      (nextAuthorizedToPay === 'Yes' || nextAuthorizedToPay === 'No') &&
      Boolean(nextPhotoName || nextPhotoUrl);

    if (!profileCompleted && !hasCompletedOnboardingFields) {
      setProfileSaveError(
        'Please select a Department, Payment Authorization, and upload a Photo to finish setup.'
      );
      return;
    }

    const updatedProfile: EmployerProfileState = {
      firstName: nextFirstName,
      lastName: nextLastName,
      name: nextFullName,
      company: nextCompany,
      email: nextEmail,
      department: nextDepartment || profile.department,
      contactNo: nextContactNo,
      authorizedToPay: nextAuthorizedToPay,
      photoName: nextPhotoName,
      photoUrl: nextPhotoUrl,
    };

    setProfile(updatedProfile);
    setIsEditingProfile(false);

    const updatedSession = updateAuthSession({
      firstName: updatedProfile.firstName,
      lastName: updatedProfile.lastName,
      fullName: updatedProfile.name,
      companyName: updatedProfile.company,
      email: updatedProfile.email,
      phone: updatedProfile.contactNo,
      department: updatedProfile.department,
      authorizedToPay: updatedProfile.authorizedToPay,
      photoName: updatedProfile.photoName || undefined,
      profileCompleted: profileCompleted || hasCompletedOnboardingFields,
    });

    if (updatedSession && onProfileCompleted) {
      onProfileCompleted(updatedSession);
    }
  };

  const MAX_RESUME_SIZE_BYTES = 3 * 1024 * 1024;
  const ALLOWED_RESUME_EXTENSIONS = ['.pdf', '.doc', '.docx'];

  const validateResumeFile = (file: File): string | null => {
    const lowerName = file.name.toLowerCase();
    const hasAllowedExtension = ALLOWED_RESUME_EXTENSIONS.some((ext) =>
      lowerName.endsWith(ext)
    );
    if (!hasAllowedExtension) {
      return 'Only PDF, DOC, and DOCX resume files are allowed.';
    }
    if (file.size > MAX_RESUME_SIZE_BYTES) {
      return 'Resume file must be 3 MB or smaller.';
    }
    return null;
  };

  const handleCandResumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (!file) return;

    const validationError = validateResumeFile(file);
    if (validationError) {
      setCandResume(null);
      if (resumeInputRef.current) {
        resumeInputRef.current.value = '';
      }
      setAssessmentErrors((prev) => ({
        ...prev,
        candResume: validationError,
      }));
      return;
    }

    setCandResume(file);
    clearAssessmentError('candResume');
  };

  const handleRemoveCandResume = () => {
    setCandResume(null);
    if (resumeInputRef.current) {
      resumeInputRef.current.value = '';
    }
  };

  const availableSkillsFamilies = jobFamily
    ? Object.keys(JOB_FAMILY_SKILLS_MAP[jobFamily] ?? {})
    : [];

  const availableFamilySkills =
    jobFamily && skillsFamily
      ? JOB_FAMILY_SKILLS_MAP[jobFamily]?.[skillsFamily] ?? []
      : [];

  const handleJobFamilyChange = (nextJobFamily: string) => {
    setJobFamily(nextJobFamily);
    setSkillsFamily('');
    setSelectedSkillOption('');
  };

  const handleSkillsFamilyChange = (family: string) => {
    setSkillsFamily(family);
    setSelectedSkillOption('');
  };

  const handleAddSkill = (skill: string) => {
    const trimmed = skill.trim();
    if (!trimmed) return;
    setSelectedSkills((prev) =>
      prev.some((item) => item.toLowerCase() === trimmed.toLowerCase())
        ? prev
        : [...prev, trimmed]
    );
  };

  const handleCustomSkillKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddSkill(customSkillInput);
      setCustomSkillInput('');
    }
  };

  const handleRemoveSkillPill = (skill: string) => {
    setSelectedSkills((prev) => prev.filter((item) => item !== skill));
  };

  const formatCardNumber = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const formatExpiry = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) {
      return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    }
    return digits;
  };

  const handleAssessmentReset = () => {
    setCandFirstName('');
    setCandLastName('');
    setCandEmail('');
    setCandPhone('');
    setCandIdType('PAN Card');
    setCandResume(null);
    setJobFamily('');
    setSkillsFamily('');
    setSelectedSkillOption('');
    setCustomSkillInput('');
    setSelectedSkills([]);
    setCostUnitGroup('HR');
    setCostUnitTeam('Talent Acquisition');
    setCostUnitCode('TA-BU1');
    setCreditCard('ICICI Card');
    setCardholderName('');
    setCardNumber('');
    setExpiryDate('');
    setCvv('');
    setBillingAddress('');
    setBillingZip('');
    setAuthorizePayment(false);
    setAssessmentErrors({});
    setAssessmentSubmitError('');
    if (resumeInputRef.current) {
      resumeInputRef.current.value = '';
    }
  };

  const handleAssessmentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isAssessmentSubmitting) return;

    setAssessmentSubmitError('');
    const errors: Record<string, string> = {};

    if (!candFirstName.trim()) {
      errors.candFirstName = 'First Name is required.';
    }
    if (!candLastName.trim()) {
      errors.candLastName = 'Last Name is required.';
    }
    if (!candEmail.trim() || !EMAIL_REGEX.test(candEmail.trim())) {
      errors.candEmail = 'Please enter a valid email address.';
    }
    if (!candPhone.trim() || candPhone.replace(/\D/g, '').length < 10) {
      errors.candPhone = 'Please enter a valid phone number.';
    }
    if (!candResume) {
      errors.candResume = 'Please upload candidate resume.';
    } else {
      const resumeError = validateResumeFile(candResume);
      if (resumeError) {
        errors.candResume = resumeError;
      }
    }
    if (!cardholderName.trim()) {
      errors.cardholderName = 'Cardholder Name is required.';
    }
    if (cardNumber.replace(/\D/g, '').length < 16) {
      errors.cardNumber = 'Please enter a valid 16-digit card number.';
    }
    if (!/^\d{2}\/\d{2}$/.test(expiryDate)) {
      errors.expiryDate = 'Enter expiry as MM/YY.';
    }
    if (cvv.replace(/\D/g, '').length < 3) {
      errors.cvv = 'Enter valid CVV.';
    }
    if (!billingAddress.trim()) {
      errors.billingAddress = 'Billing Address is required.';
    }
    if (!billingZip.trim()) {
      errors.billingZip = 'Zip/Postal Code is required.';
    }
    if (!authorizePayment) {
      errors.authorizePayment = 'Please authorize the payment to proceed.';
    }

    setAssessmentErrors(errors);

    if (Object.keys(errors).length === 0) {
      const fullName = `${candFirstName.trim()} ${candLastName.trim()}`;
      const storedUser = getStoredUserDetails();
      const employerEmail = storedUser.email || profile.email.trim();
      const employerName =
        storedUser.name || profile.name.trim() || profile.company.trim();

      if (!employerEmail) {
        console.warn(
          'Employer Assessment Request: No stored employer email found; proceeding without employer confirmation email.'
        );
      }

      setIsAssessmentSubmitting(true);
      const result = await sendEmployerAssessmentRequestMail({
        candidateName: fullName,
        candidateEmail: candEmail.trim(),
        candidatePhone: candPhone.trim(),
        idType: candIdType,
        resumeName: candResume?.name,
        resumeFile: candResume,
        jobFamily,
        skillsFamily,
        selectedSkills,
        employerName,
        employerEmail,
      });
      setIsAssessmentSubmitting(false);

      if (!result.success) {
        setAssessmentSubmitError(
          result.message || 'Failed to submit assessment request. Please try again.'
        );
        return;
      }

      try {
        const skillParts: string[] = [];
        if (jobFamily.trim()) skillParts.push(`Job Family: ${jobFamily.trim()}`);
        if (skillsFamily.trim()) skillParts.push(`Skills Family: ${skillsFamily.trim()}`);
        if (selectedSkills.length > 0) skillParts.push(`Skills: ${selectedSkills.join(', ')}`);

        let resumeId: string | undefined;
        if (candResume) {
          resumeId = generateResumeId();
          void saveResumeFile(resumeId, candResume);
        }

        appendEmployerRequest({
          candidateName: fullName,
          candidateEmail: candEmail.trim(),
          candidatePhone: candPhone.trim(),
          idType: candIdType,
          resumeId,
          resumeFileName: candResume?.name,
          selectedSkills: skillParts.length > 0 ? skillParts.join(' | ') : 'Not provided',
          employerEmail: employerEmail || 'Not provided',
        });
      } catch {
        // Non-blocking demo storage write
      }

      const newCandidate: Candidate = {
        id: Date.now(),
        name: fullName,
        company: profile.company,
        email: candEmail.trim(),
        phone: candPhone.trim(),
        skills: selectedSkills.length > 0 ? selectedSkills : ['C++', 'Python'],
        percentile: 86,
        location: 'Bangalore',
        gender: 'Male',
        jobFamily: jobFamily || 'IT',
        avatarLetter: fullName.charAt(0).toUpperCase(),
        avatarBg: 'bg-[#2cb84b]',
      };
      setCandidates((prev) => [newCandidate, ...prev]);
      setShowRequestSuccess(true);
    }
  };

  return (
    <div className="w-full max-w-[880px]">
      {onSwitchToEmployeeLogin && (
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3 px-1">
          <span className="text-xs sm:text-sm font-medium text-slate-700">
            Signed in as Employer
          </span>
          <button
            type="button"
            onClick={onSwitchToEmployeeLogin}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white text-slate-700 border border-slate-200 hover:border-[#0B3B8C] hover:text-[#0B3B8C] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shadow-sm"
          >
            <svg
              className="w-3.5 h-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            <span>Switch to Employee Login</span>
          </button>
        </div>
      )}

      <div
        role="tablist"
        aria-label="Employer dashboard sections"
        className="w-full rounded-2xl bg-white border border-[#C8DAF5] p-1.5 grid grid-cols-3 mb-4 shadow-[0_8px_24px_rgba(11,59,140,0.07)]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'profile'}
          onClick={() => {
            setActiveTab('profile');
            scrollToTop();
          }}
          className={`py-2.5 px-1.5 sm:px-2 text-xs sm:text-sm font-semibold leading-tight transition-colors cursor-pointer rounded-xl ${activeTab === 'profile'
            ? 'bg-[#0B3B8C] text-white shadow-sm'
            : 'text-slate-700 hover:text-[#0B3B8C] hover:bg-[#F6F9FE]'
            }`}
        >
          Profile
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'assessment'}
          onClick={() => {
            setActiveTab('assessment');
            scrollToTop();
          }}
          className={`py-2.5 px-1.5 sm:px-2 text-xs sm:text-sm font-semibold leading-tight transition-colors cursor-pointer rounded-xl ${activeTab === 'assessment'
            ? 'bg-[#0B3B8C] text-white shadow-sm'
            : 'text-slate-700 hover:text-[#0B3B8C] hover:bg-[#F6F9FE]'
            }`}
        >
          Assessment Request
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'candidates'}
          onClick={() => {
            setActiveTab('candidates');
            scrollToTop();
          }}
          className={`py-2.5 px-1.5 sm:px-2 text-xs sm:text-sm font-semibold leading-tight transition-colors cursor-pointer rounded-xl ${activeTab === 'candidates'
            ? 'bg-[#0B3B8C] text-white shadow-sm'
            : 'text-slate-700 hover:text-[#0B3B8C] hover:bg-[#F6F9FE]'
            }`}
        >
          Candidate List
        </button>
      </div>

      {activeTab === 'profile' && (
        <div
          role="tabpanel"
          aria-label="Employer Profile"
          className="w-full rounded-2xl bg-white border border-[#C8DAF5] p-5 sm:p-8 shadow-[0_18px_45px_rgba(11,59,140,0.10)] text-[#1E293B]"
        >
          <div className="relative w-full rounded-xl bg-[#F6F9FE] border border-[#E2E8F0] p-6 sm:p-8 flex flex-col sm:flex-row items-center sm:items-start gap-6 sm:gap-8">
            <button
              type="button"
              onClick={() => {
                setEditProfileDraft(profile);
                setProfileSaveError('');
                setIsEditingProfile((prev) => !prev);
              }}
              aria-label="Edit Profile"
              className="absolute top-5 right-5 text-[#0B3B8C] hover:text-black cursor-pointer transition-colors"
            >
              <svg
                className="w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
            </button>

            <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-[#EDF3FC] border-2 border-[#C8DAF5] overflow-hidden flex-shrink-0 flex items-center justify-center shadow-inner">
              {profile.photoUrl ? (
                <img
                  src={profile.photoUrl}
                  alt={profile.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-[#0B3B8C] text-xs font-semibold">
                  Profile
                </span>
              )}
            </div>

            {!isEditingProfile ? (
              <div className="flex-1 text-center sm:text-left pt-1 min-w-0">
                <h2 className="text-2xl sm:text-[32px] font-bold text-black leading-tight break-words">
                  {profile.name}
                </h2>
                <p className="text-base sm:text-lg text-[#0B3B8C] font-semibold mt-1">
                  {profile.company}
                </p>
                <div className="mt-5 space-y-2 text-xs sm:text-sm text-[#64748B]">
                  {profile.email && (
                    <p>
                      Email :{' '}
                      <span className="text-[#1E293B] font-medium">
                        {profile.email}
                      </span>
                    </p>
                  )}
                  <p>
                    Department :{' '}
                    <span className="text-[#1E293B] font-medium">
                      {profile.department || 'Not specified'}
                    </span>
                  </p>
                  <p>
                    Contact No :{' '}
                    <span className="text-[#1E293B] font-medium">
                      {profile.contactNo}
                    </span>
                  </p>
                  <p>
                    Authorized to Pay :{' '}
                    <span className="text-[#1E293B] font-medium">
                      {profile.authorizedToPay || 'Not specified'}
                    </span>
                  </p>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSaveProfile}
                className="flex-1 w-full space-y-3 pr-0 sm:pr-8"
              >
                {profileSaveError && (
                  <p
                    role="alert"
                    className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2"
                  >
                    {profileSaveError}
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="emp-profile-first-name"
                      className="block text-xs font-medium text-black mb-1"
                    >
                      First Name
                    </label>
                    <input
                      id="emp-profile-first-name"
                      type="text"
                      aria-label="First Name"
                      value={editProfileDraft.firstName}
                      onChange={(e) =>
                        setEditProfileDraft((prev) => ({
                          ...prev,
                          firstName: e.target.value,
                        }))
                      }
                      placeholder="First Name"
                      className="w-full px-3.5 py-2 rounded-md bg-white border border-[#CBD5E1] text-[#1E293B] text-sm outline-none focus:border-[#0B3B8C] focus:ring-2 focus:ring-[#0B3B8C]/20"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="emp-profile-last-name"
                      className="block text-xs font-medium text-black mb-1"
                    >
                      Last Name
                    </label>
                    <input
                      id="emp-profile-last-name"
                      type="text"
                      aria-label="Last Name"
                      value={editProfileDraft.lastName}
                      onChange={(e) =>
                        setEditProfileDraft((prev) => ({
                          ...prev,
                          lastName: e.target.value,
                        }))
                      }
                      placeholder="Last Name"
                      className="w-full px-3.5 py-2 rounded-md bg-white border border-[#CBD5E1] text-[#1E293B] text-sm outline-none focus:border-[#0B3B8C] focus:ring-2 focus:ring-[#0B3B8C]/20"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="emp-profile-company"
                    className="block text-xs font-medium text-black mb-1"
                  >
                    Company
                  </label>
                  <input
                    id="emp-profile-company"
                    type="text"
                    aria-label="Company"
                    value={editProfileDraft.company}
                    onChange={(e) =>
                      setEditProfileDraft((prev) => ({
                        ...prev,
                        company: e.target.value,
                      }))
                    }
                    placeholder="Company"
                    className="w-full px-3.5 py-2 rounded-md bg-white border border-[#CBD5E1] text-[#1E293B] text-sm outline-none focus:border-[#0B3B8C] focus:ring-2 focus:ring-[#0B3B8C]/20"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="emp-profile-email"
                      className="block text-xs font-medium text-black mb-1"
                    >
                      Email
                    </label>
                    <input
                      id="emp-profile-email"
                      type="email"
                      aria-label="Email"
                      value={editProfileDraft.email}
                      onChange={(e) =>
                        setEditProfileDraft((prev) => ({
                          ...prev,
                          email: e.target.value,
                        }))
                      }
                      placeholder="Email"
                      className="w-full px-3.5 py-2 rounded-md bg-white border border-[#CBD5E1] text-[#1E293B] text-sm outline-none focus:border-[#0B3B8C] focus:ring-2 focus:ring-[#0B3B8C]/20"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="emp-profile-phone"
                      className="block text-xs font-medium text-black mb-1"
                    >
                      Phone
                    </label>
                    <input
                      id="emp-profile-phone"
                      type="tel"
                      aria-label="Contact Number"
                      value={editProfileDraft.contactNo}
                      onChange={(e) =>
                        setEditProfileDraft((prev) => ({
                          ...prev,
                          contactNo: e.target.value,
                        }))
                      }
                      placeholder="Contact No"
                      className="w-full px-3.5 py-2 rounded-md bg-white border border-[#CBD5E1] text-[#1E293B] text-sm outline-none focus:border-[#0B3B8C] focus:ring-2 focus:ring-[#0B3B8C]/20"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="emp-profile-department"
                    className="block text-xs font-medium text-black mb-1"
                  >
                    Department
                  </label>
                  <select
                    id="emp-profile-department"
                    aria-label="Department"
                    value={editProfileDraft.department}
                    onChange={(e) => {
                      setEditProfileDraft((prev) => ({
                        ...prev,
                        department: e.target.value,
                      }));
                      setProfileSaveError('');
                    }}
                    className="w-full px-3.5 py-2 rounded-md bg-white border border-[#CBD5E1] text-[#1E293B] text-sm outline-none focus:border-[#0B3B8C] focus:ring-2 focus:ring-[#0B3B8C]/20"
                  >
                    <option value="">Select Department</option>
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <span className="block text-xs font-medium text-black mb-1.5">
                    Authorized to Pay
                  </span>
                  <div className="flex items-center gap-6">
                    <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-black cursor-pointer">
                      <input
                        type="radio"
                        name="profileAuthorizedToPay"
                        value="Yes"
                        checked={editProfileDraft.authorizedToPay === 'Yes'}
                        onChange={() => {
                          setEditProfileDraft((prev) => ({
                            ...prev,
                            authorizedToPay: 'Yes',
                          }));
                          setProfileSaveError('');
                        }}
                        className="w-3.5 h-3.5 accent-[#0B3B8C] cursor-pointer"
                      />
                      <span>Yes</span>
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-black cursor-pointer">
                      <input
                        type="radio"
                        name="profileAuthorizedToPay"
                        value="No"
                        checked={editProfileDraft.authorizedToPay === 'No'}
                        onChange={() => {
                          setEditProfileDraft((prev) => ({
                            ...prev,
                            authorizedToPay: 'No',
                          }));
                          setProfileSaveError('');
                        }}
                        className="w-3.5 h-3.5 accent-[#0B3B8C] cursor-pointer"
                      />
                      <span>No</span>
                    </label>
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-medium text-black mb-1.5">
                    Photo
                  </span>
                  <input
                    ref={profilePhotoInputRef}
                    type="file"
                    accept="image/*"
                    aria-label="Upload Profile Photo"
                    onChange={handleProfilePhotoChange}
                    className="hidden"
                  />
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => profilePhotoInputRef.current?.click()}
                      className="px-3.5 py-2 rounded-md bg-white hover:bg-[#EDF3FC] border border-[#CBD5E1] hover:border-[#0B3B8C] text-[#1E293B] text-xs font-medium transition-colors cursor-pointer"
                    >
                      {editProfileDraft.photoUrl ? 'Change Photo' : 'Upload Photo'}
                    </button>
                    {editProfileDraft.photoName && (
                      <span className="text-xs text-[#475569] truncate max-w-[220px]">
                        {editProfileDraft.photoName}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-md bg-[#F0386B] text-white text-xs sm:text-sm font-semibold transition-transform duration-200 ease-out hover:scale-[1.03] cursor-pointer shadow-sm"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileSaveError('');
                      setIsEditingProfile(false);
                    }}
                    className="px-5 py-2 rounded-md bg-[#F1F5F9] hover:bg-slate-200 border border-[#CBD5E1] text-[#1E293B] text-xs sm:text-sm font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {activeTab === 'assessment' && (
        <div
          role="tabpanel"
          aria-label="Assessment Request"
          className="w-full rounded-2xl bg-white border border-[#C8DAF5] p-5 sm:p-10 shadow-[0_18px_45px_rgba(11,59,140,0.10)] text-[#1E293B]"
        >
          <h1 className="text-2xl sm:text-[30px] font-bold text-center text-black leading-tight mb-7">
            Employer Skill
            <br />
            Assessment Request
          </h1>

          <form onSubmit={handleAssessmentSubmit} noValidate className="space-y-5">
            <div>
              <label className="block text-xs sm:text-sm font-medium text-[#1E293B] mb-2">
                Candidate Name <span className="text-[#F84266]">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <input
                    type="text"
                    placeholder="First Name"
                    aria-label="Candidate First Name"
                    value={candFirstName}
                    onChange={(e) => {
                      setCandFirstName(e.target.value);
                      clearAssessmentError('candFirstName');
                    }}
                    className="w-full px-4 py-3 rounded-md bg-[#F6F9FE] border border-[#CBD5E1] text-[#1E293B] placeholder-[#64748B] text-xs sm:text-sm outline-none focus:border-[#0B3B8C] focus:ring-2 focus:ring-[#0B3B8C]/20"
                  />
                  {assessmentErrors.candFirstName && (
                    <p role="alert" className="text-xs text-red-600 mt-1">
                      {assessmentErrors.candFirstName}
                    </p>
                  )}
                </div>
                <div>
                  <input
                    type="text"
                    placeholder="Last Name"
                    aria-label="Candidate Last Name"
                    value={candLastName}
                    onChange={(e) => {
                      setCandLastName(e.target.value);
                      clearAssessmentError('candLastName');
                    }}
                    className="w-full px-4 py-3 rounded-md bg-[#F6F9FE] border border-[#CBD5E1] text-[#1E293B] placeholder-[#64748B] text-xs sm:text-sm outline-none focus:border-[#0B3B8C] focus:ring-2 focus:ring-[#0B3B8C]/20"
                  />
                  {assessmentErrors.candLastName && (
                    <p role="alert" className="text-xs text-red-600 mt-1">
                      {assessmentErrors.candLastName}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="cand-email" className="block text-xs sm:text-sm font-medium text-[#1E293B] mb-2">
                Candidate Email <span className="text-[#F84266]">*</span>
              </label>
              <input
                id="cand-email"
                type="email"
                placeholder="Enter Email"
                aria-label="Candidate Email"
                value={candEmail}
                onChange={(e) => {
                  setCandEmail(e.target.value);
                  clearAssessmentError('candEmail');
                }}
                className="w-full px-4 py-3 rounded-md bg-[#F6F9FE] border border-[#CBD5E1] text-[#1E293B] placeholder-[#64748B] text-xs sm:text-sm outline-none focus:border-[#0B3B8C] focus:ring-2 focus:ring-[#0B3B8C]/20"
              />
              {assessmentErrors.candEmail && (
                <p role="alert" className="text-xs text-red-600 mt-1">
                  {assessmentErrors.candEmail}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="cand-phone" className="block text-xs sm:text-sm font-medium text-[#1E293B] mb-2">
                Candidate Phone <span className="text-[#F84266]">*</span>
              </label>
              <input
                id="cand-phone"
                type="tel"
                maxLength={12}
                placeholder="Enter Phone No."
                aria-label="Candidate Phone"
                value={candPhone}
                onChange={(e) => {
                  setCandPhone(e.target.value.replace(/[^\d+]/g, ''));
                  clearAssessmentError('candPhone');
                }}
                className="w-full px-4 py-3 rounded-md bg-[#F6F9FE] border border-[#CBD5E1] text-[#1E293B] placeholder-[#64748B] text-xs sm:text-sm outline-none focus:border-[#0B3B8C] focus:ring-2 focus:ring-[#0B3B8C]/20"
              />
              {assessmentErrors.candPhone && (
                <p role="alert" className="text-xs text-red-600 mt-1">
                  {assessmentErrors.candPhone}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="cand-id-type" className="block text-xs sm:text-sm font-medium text-[#1E293B] mb-2">
                Candidate ID
              </label>
              <select
                id="cand-id-type"
                aria-label="Candidate ID Type"
                value={candIdType}
                onChange={(e) => setCandIdType(e.target.value)}
                className="w-full px-4 py-3 rounded-md bg-[#F6F9FE] border border-[#CBD5E1] text-[#1E293B] text-xs sm:text-sm outline-none focus:border-[#0B3B8C] focus:ring-2 focus:ring-[#0B3B8C]/20"
              >
                {CANDIDATE_ID_TYPES.map((idType) => (
                  <option key={idType} value={idType}>
                    {idType}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-medium text-[#1E293B] mb-2">
                Upload Resume <span className="text-[#F84266]">*</span>
              </label>
              <input
                ref={resumeInputRef}
                type="file"
                accept=".pdf,.doc,.docx"
                aria-label="Upload Candidate Resume"
                onChange={handleCandResumeChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => resumeInputRef.current?.click()}
                className="w-full px-4 py-3 rounded-md bg-[#F6F9FE] hover:bg-[#EDF3FC] border border-[#CBD5E1] hover:border-[#0B3B8C] text-[#1E293B] text-xs sm:text-sm flex items-center gap-2.5 transition-colors cursor-pointer text-left"
              >
                <svg className="w-4 h-4 text-[#0B3B8C] flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
                <span>{candResume ? 'Change Resume' : 'Upload your Resume'}</span>
              </button>

              {candResume && (
                <div className="mt-2.5 px-4 py-2.5 rounded-md bg-[#EDF3FC] border border-[#C8DAF5] flex items-center justify-between gap-3 text-xs text-[#1E293B]">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <svg className="w-4 h-4 text-[#0B3B8C] flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <circle cx="12" cy="12" r="9" />
                      <path d="m9 12 2 2 4-4" />
                    </svg>
                    <span className="truncate font-medium">{candResume.name}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveCandResume}
                    aria-label="Remove candidate resume"
                    className="text-[#64748B] hover:text-[#F84266] flex-shrink-0 cursor-pointer font-medium"
                  >
                    × Remove
                  </button>
                </div>
              )}

              {assessmentErrors.candResume && (
                <p role="alert" className="text-xs text-red-600 mt-1">
                  {assessmentErrors.candResume}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-medium text-black mb-2">
                Skills
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-3">
                <select
                  aria-label="Job Family"
                  value={jobFamily}
                  onChange={(e) => handleJobFamilyChange(e.target.value)}
                  className="w-full px-4 py-3 rounded-md bg-[#F6F9FE] border border-[#CBD5E1] text-black text-xs sm:text-sm outline-none focus:border-[#0B3B8C] focus:ring-2 focus:ring-[#0B3B8C]/20"
                >
                  <option value="" disabled>
                    Select Job Family
                  </option>
                  {JOB_FAMILIES.map((jf) => (
                    <option key={jf} value={jf}>
                      {jf}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Skills Family"
                  value={skillsFamily}
                  disabled={!jobFamily}
                  onChange={(e) => handleSkillsFamilyChange(e.target.value)}
                  className="w-full px-4 py-3 rounded-md bg-[#F6F9FE] border border-[#CBD5E1] text-black text-xs sm:text-sm outline-none focus:border-[#0B3B8C] focus:ring-2 focus:ring-[#0B3B8C]/20 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <option value="" disabled>
                    Select Skills Family
                  </option>
                  {availableSkillsFamilies.map((sf) => (
                    <option key={sf} value={sf}>
                      {sf}
                    </option>
                  ))}
                </select>
              </div>

              {skillsFamily && availableFamilySkills.length > 0 && (
                <div className="space-y-2.5 mb-3">
                  <select
                    aria-label="Select Skill"
                    value={selectedSkillOption}
                    onChange={(e) => {
                      handleAddSkill(e.target.value);
                      setSelectedSkillOption('');
                    }}
                    className="w-full px-4 py-3 rounded-md bg-[#F6F9FE] border border-[#CBD5E1] text-black text-xs sm:text-sm outline-none focus:border-[#0B3B8C] focus:ring-2 focus:ring-[#0B3B8C]/20"
                  >
                    <option value="" disabled>
                      Select Skill to Add
                    </option>
                    {availableFamilySkills.map((skill) => {
                      const alreadyAdded = selectedSkills.some(
                        (s) => s.toLowerCase() === skill.toLowerCase()
                      );
                      return (
                        <option
                          key={skill}
                          value={skill}
                          disabled={alreadyAdded}
                        >
                          {alreadyAdded ? `${skill} (Added)` : skill}
                        </option>
                      );
                    })}
                  </select>

                  <div
                    className="flex flex-wrap items-center gap-2"
                    role="group"
                    aria-label="Quick-add skills"
                  >
                    {availableFamilySkills.map((skill) => {
                      const alreadyAdded = selectedSkills.some(
                        (s) => s.toLowerCase() === skill.toLowerCase()
                      );
                      return (
                        <button
                          key={skill}
                          type="button"
                          disabled={alreadyAdded}
                          onClick={() => handleAddSkill(skill)}
                          className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${alreadyAdded
                            ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                            : 'bg-white text-[#0B3B8C] border-[#C8DAF5] hover:bg-[#EDF3FC] cursor-pointer'
                            }`}
                        >
                          + {skill}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="w-full rounded-md bg-[#F6F9FE] border border-[#CBD5E1] p-3 space-y-2.5 focus-within:border-[#0B3B8C] focus-within:ring-2 focus-within:ring-[#0B3B8C]/20">
                <div className="flex flex-wrap items-center justify-between gap-2 min-h-[28px]">
                  <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
                    {selectedSkills.length === 0 ? (
                      <span className="text-xs sm:text-sm text-[#64748B]">
                        Select a Job Family and Skills Family to add skills...
                      </span>
                    ) : (
                      selectedSkills.map((skill) => (
                        <span
                          key={skill}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[#EDF3FC] text-[#0B3B8C] border border-[#C8DAF5]"
                        >
                          <span>{skill}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveSkillPill(skill)}
                            aria-label={`Remove ${skill}`}
                            className="inline-flex items-center justify-center w-4 h-4 rounded-full text-[#0B3B8C] hover:bg-[#C8DAF5]/60 hover:text-black transition-colors cursor-pointer leading-none"
                          >
                            ×
                          </button>
                        </span>
                      ))
                    )}
                  </div>

                  {selectedSkills.length >= 2 && (
                    <button
                      type="button"
                      onClick={() => setSelectedSkills([])}
                      className="text-xs font-medium text-[#64748B] hover:text-[#F73C5C] transition-colors cursor-pointer flex-shrink-0"
                    >
                      Clear all
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  aria-label="Add custom skill"
                  placeholder="Type a custom skill and press Enter..."
                  value={customSkillInput}
                  onChange={(e) => setCustomSkillInput(e.target.value)}
                  onKeyDown={handleCustomSkillKeyDown}
                  className="w-full pt-2 border-t border-[#E2E8F0] bg-transparent text-xs sm:text-sm text-black placeholder-[#64748B] outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-medium text-[#1E293B] mb-2">
                Cost Unit
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-3">
                <select
                  aria-label="Cost Unit Group"
                  value={costUnitGroup}
                  onChange={(e) => setCostUnitGroup(e.target.value)}
                  className="w-full px-4 py-3 rounded-md bg-[#F6F9FE] border border-[#CBD5E1] text-[#1E293B] text-xs sm:text-sm outline-none focus:border-[#0B3B8C] focus:ring-2 focus:ring-[#0B3B8C]/20"
                >
                  {COST_UNIT_GROUPS.map((group) => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Cost Unit Team"
                  value={costUnitTeam}
                  onChange={(e) => setCostUnitTeam(e.target.value)}
                  className="w-full px-4 py-3 rounded-md bg-[#F6F9FE] border border-[#CBD5E1] text-[#1E293B] text-xs sm:text-sm outline-none focus:border-[#0B3B8C] focus:ring-2 focus:ring-[#0B3B8C]/20"
                >
                  {COST_UNIT_TEAMS.map((team) => (
                    <option key={team} value={team}>
                      {team}
                    </option>
                  ))}
                </select>
              </div>

              <select
                aria-label="Cost Unit Code"
                value={costUnitCode}
                onChange={(e) => setCostUnitCode(e.target.value)}
                className="w-full px-4 py-3 rounded-md bg-[#F6F9FE] border border-[#CBD5E1] text-[#1E293B] text-xs sm:text-sm outline-none focus:border-[#0B3B8C] focus:ring-2 focus:ring-[#0B3B8C]/20"
              >
                {COST_UNIT_CODES.map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="credit-card-type" className="block text-xs sm:text-sm font-medium text-[#1E293B] mb-2">
                Credit Cards
              </label>
              <select
                id="credit-card-type"
                aria-label="Credit Card Type"
                value={creditCard}
                onChange={(e) => setCreditCard(e.target.value)}
                className="w-full px-4 py-3 rounded-md bg-[#F6F9FE] border border-[#CBD5E1] text-[#1E293B] text-xs sm:text-sm outline-none focus:border-[#0B3B8C] focus:ring-2 focus:ring-[#0B3B8C]/20"
              >
                {CREDIT_CARD_OPTIONS.map((card) => (
                  <option key={card} value={card}>
                    {card}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="cardholder-name" className="block text-xs sm:text-sm font-medium text-[#1E293B] mb-2">
                Cardholder Name <span className="text-[#F84266]">*</span>
              </label>
              <input
                id="cardholder-name"
                type="text"
                placeholder="Name on Card"
                aria-label="Cardholder Name"
                value={cardholderName}
                onChange={(e) => {
                  setCardholderName(e.target.value);
                  clearAssessmentError('cardholderName');
                }}
                className="w-full px-4 py-3 rounded-md bg-[#F6F9FE] border border-[#CBD5E1] text-[#1E293B] placeholder-[#64748B] text-xs sm:text-sm outline-none focus:border-[#0B3B8C] focus:ring-2 focus:ring-[#0B3B8C]/20"
              />
              {assessmentErrors.cardholderName && (
                <p role="alert" className="text-xs text-red-600 mt-1">
                  {assessmentErrors.cardholderName}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="card-number" className="block text-xs sm:text-sm font-medium text-[#1E293B] mb-2">
                Credit Card Number <span className="text-[#F84266]">*</span>
              </label>
              <input
                id="card-number"
                type="text"
                inputMode="numeric"
                placeholder="1234 5678 9012 3456"
                aria-label="Credit Card Number"
                value={cardNumber}
                onChange={(e) => {
                  setCardNumber(formatCardNumber(e.target.value));
                  clearAssessmentError('cardNumber');
                }}
                className="w-full px-4 py-3 rounded-md bg-[#F6F9FE] border border-[#CBD5E1] text-[#1E293B] placeholder-[#64748B] text-xs sm:text-sm outline-none focus:border-[#0B3B8C] focus:ring-2 focus:ring-[#0B3B8C]/20"
              />
              {assessmentErrors.cardNumber && (
                <p role="alert" className="text-xs text-red-600 mt-1">
                  {assessmentErrors.cardNumber}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="card-expiry" className="block text-xs sm:text-sm font-medium text-[#1E293B] mb-2">
                  Expiry Date (MM/YY) <span className="text-[#F84266]">*</span>
                </label>
                <input
                  id="card-expiry"
                  type="text"
                  inputMode="numeric"
                  maxLength={5}
                  placeholder="MM/YY"
                  aria-label="Expiry Date"
                  value={expiryDate}
                  onChange={(e) => {
                    setExpiryDate(formatExpiry(e.target.value));
                    clearAssessmentError('expiryDate');
                  }}
                  className="w-full px-4 py-3 rounded-md bg-[#F6F9FE] border border-[#CBD5E1] text-[#1E293B] placeholder-[#64748B] text-xs sm:text-sm outline-none focus:border-[#0B3B8C] focus:ring-2 focus:ring-[#0B3B8C]/20"
                />
                {assessmentErrors.expiryDate && (
                  <p role="alert" className="text-xs text-red-600 mt-1">
                    {assessmentErrors.expiryDate}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="card-cvv" className="block text-xs sm:text-sm font-medium text-[#1E293B] mb-2">
                  CVV / CVC <span className="text-[#F84266]">*</span>
                </label>
                <input
                  id="card-cvv"
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  placeholder="•••"
                  aria-label="CVV or CVC"
                  value={cvv}
                  onChange={(e) => {
                    setCvv(e.target.value.replace(/\D/g, ''));
                    clearAssessmentError('cvv');
                  }}
                  className="w-full px-4 py-3 rounded-md bg-[#F6F9FE] border border-[#CBD5E1] text-[#1E293B] placeholder-[#64748B] text-xs sm:text-sm outline-none focus:border-[#0B3B8C] focus:ring-2 focus:ring-[#0B3B8C]/20"
                />
                {assessmentErrors.cvv && (
                  <p role="alert" className="text-xs text-red-600 mt-1">
                    {assessmentErrors.cvv}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="sm:col-span-2">
                <label htmlFor="billing-address" className="block text-xs sm:text-sm font-medium text-[#1E293B] mb-2">
                  Billing Address <span className="text-[#F84266]">*</span>
                </label>
                <input
                  id="billing-address"
                  type="text"
                  placeholder="Enter Billing Address"
                  aria-label="Billing Address"
                  value={billingAddress}
                  onChange={(e) => {
                    setBillingAddress(e.target.value);
                    clearAssessmentError('billingAddress');
                  }}
                  className="w-full px-4 py-3 rounded-md bg-[#F6F9FE] border border-[#CBD5E1] text-[#1E293B] placeholder-[#64748B] text-xs sm:text-sm outline-none focus:border-[#0B3B8C] focus:ring-2 focus:ring-[#0B3B8C]/20"
                />
                {assessmentErrors.billingAddress && (
                  <p role="alert" className="text-xs text-red-600 mt-1">
                    {assessmentErrors.billingAddress}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="billing-zip" className="block text-xs sm:text-sm font-medium text-[#1E293B] mb-2">
                  Billing Zip/Postal Code <span className="text-[#F84266]">*</span>
                </label>
                <input
                  id="billing-zip"
                  type="text"
                  placeholder="Zip / Postal Code"
                  aria-label="Billing Zip or Postal Code"
                  value={billingZip}
                  onChange={(e) => {
                    setBillingZip(e.target.value);
                    clearAssessmentError('billingZip');
                  }}
                  className="w-full px-4 py-3 rounded-md bg-[#F6F9FE] border border-[#CBD5E1] text-[#1E293B] placeholder-[#64748B] text-xs sm:text-sm outline-none focus:border-[#0B3B8C] focus:ring-2 focus:ring-[#0B3B8C]/20"
                />
                {assessmentErrors.billingZip && (
                  <p role="alert" className="text-xs text-red-600 mt-1">
                    {assessmentErrors.billingZip}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="w-full px-4 py-3.5 rounded-md bg-red-50 border border-red-200 border-l-4 border-l-red-600 flex items-start gap-3 text-xs sm:text-[13px] text-red-900 font-medium leading-relaxed cursor-pointer">
                <input
                  type="checkbox"
                  checked={authorizePayment}
                  onChange={(e) => {
                    setAuthorizePayment(e.target.checked);
                    clearAssessmentError('authorizePayment');
                  }}
                  className="w-4 h-4 mt-0.5 accent-red-600 flex-shrink-0 cursor-pointer"
                />
                <span>
                  I authorize Delos Infosystems Private Limited (SkillKwiz) to debit the
                  credit card account stated above for US $40 as payment for
                  conducting the skill assessment of specified job candidate.
                </span>
              </label>
              {assessmentErrors.authorizePayment && (
                <p role="alert" className="text-xs text-red-600 mt-1.5">
                  {assessmentErrors.authorizePayment}
                </p>
              )}
            </div>

            {assessmentSubmitError && (
              <div
                role="alert"
                aria-live="polite"
                className="px-4 py-3 rounded-md bg-red-50 border border-red-200 text-xs sm:text-sm text-red-700"
              >
                {assessmentSubmitError}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <button
                type="submit"
                disabled={isAssessmentSubmitting}
                className="px-9 py-2.5 rounded-md bg-[#F73C5C] disabled:opacity-60 text-white font-semibold text-sm transition-transform duration-200 ease-out hover:scale-[1.03] cursor-pointer disabled:cursor-not-allowed shadow-md"
              >
                {isAssessmentSubmitting ? 'Submitting...' : 'Submit'}
              </button>
              <button
                type="button"
                onClick={handleAssessmentReset}
                className="px-9 py-2.5 rounded-md bg-[#F1F5F9] hover:bg-slate-200 border border-[#CBD5E1] text-[#1E293B] font-semibold text-sm transition-colors cursor-pointer"
              >
                Reset
              </button>
            </div>
          </form>
        </div>
      )}

      {activeTab === 'candidates' && <CandidateList candidates={candidates} />}

      <SuccessModal
        isOpen={showRequestSuccess}
        titleId="request-success-title"
        title="Request Submitted!"
        message="Skill assessment request has been created successfully."
        primaryLabel="View Candidates"
        onPrimary={() => {
          setShowRequestSuccess(false);
          handleAssessmentReset();
          setActiveTab('candidates');
          scrollToTop();
        }}
        onClose={() => {
          setShowRequestSuccess(false);
          handleAssessmentReset();
          setActiveTab('candidates');
          scrollToTop();
        }}
      />
    </div>
  );
}
