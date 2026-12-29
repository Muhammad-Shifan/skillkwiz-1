'use client';

import React, { useEffect, useRef, useState } from 'react';
import SuccessModal from '@/component/services/SuccessModal';
import { scrollToTop } from '@/component/services/scrollToTop';
import {
  CANDIDATE_ID_TYPES,
  COST_UNIT_CODES,
  COST_UNIT_GROUPS,
  COST_UNIT_TEAMS,
  CREDIT_CARD_OPTIONS,
  EMAIL_REGEX,
  FILTER_GENDERS,
  FILTER_SKILLS,
  INITIAL_CANDIDATES,
  JOB_FAMILIES,
  JOB_FAMILY_SKILLS_MAP,
} from '@/component/services/constants';
import type {
  Candidate,
  DashboardTab,
  EmployerProfileData,
  EmployerProfileState,
} from '@/component/services/types';

export default function EmployerDashboard({
  initialProfile,
  onSwitchToEmployeeLogin,
}: {
  initialProfile: EmployerProfileData;
  onSwitchToEmployeeLogin?: () => void;
}) {
  const [activeTab, setActiveTab] = useState<DashboardTab>('profile');

  const [profile, setProfile] = useState<EmployerProfileState>({
    name:
      `${initialProfile.firstName} ${initialProfile.lastName}`.trim() ||
      'Robert Jane',
    company: initialProfile.companyName.trim() || 'Amazon',
    department: initialProfile.department || 'Human Resource',
    contactNo: initialProfile.phone.trim() || '6380101407',
    photoUrl: initialProfile.photoPreviewUrl,
  });
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editProfileDraft, setEditProfileDraft] = useState<EmployerProfileState>(profile);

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
  const [showRequestSuccess, setShowRequestSuccess] = useState(false);
  const resumeInputRef = useRef<HTMLInputElement | null>(null);

  const [candidates, setCandidates] = useState<Candidate[]>(INITIAL_CANDIDATES);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchLocation, setSearchLocation] = useState('');
  const [searchJobFamily, setSearchJobFamily] = useState('');
  const [appliedSearch, setAppliedSearch] = useState({
    query: '',
    location: '',
    jobFamily: '',
  });
  const [selectedGenders, setSelectedGenders] = useState<string[]>([]);
  const [selectedFilterSkills, setSelectedFilterSkills] = useState<string[]>([]);
  const [reportCandidate, setReportCandidate] = useState<Candidate | null>(null);

  useEffect(() => {
    scrollToTop();
  }, [activeTab]);

  useEffect(() => {
    if (!reportCandidate) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setReportCandidate(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [reportCandidate]);

  const clearAssessmentError = (field: string) => {
    setAssessmentErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setProfile({
      ...editProfileDraft,
      name: editProfileDraft.name.trim() || profile.name,
      company: editProfileDraft.company.trim() || profile.company,
      department: editProfileDraft.department.trim() || profile.department,
      contactNo: editProfileDraft.contactNo.trim() || profile.contactNo,
    });
    setIsEditingProfile(false);
  };

  const handleCandResumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (file) {
      setCandResume(file);
      clearAssessmentError('candResume');
    }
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
    if (resumeInputRef.current) {
      resumeInputRef.current.value = '';
    }
  };

  const handleAssessmentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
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

  const toggleGenderFilter = (gender: string) => {
    setSelectedGenders((prev) =>
      prev.includes(gender) ? prev.filter((g) => g !== gender) : [...prev, gender]
    );
  };

  const toggleSkillFilter = (skill: string) => {
    setSelectedFilterSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const handleCandidateSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setAppliedSearch({
      query: searchQuery.trim().toLowerCase(),
      location: searchLocation.trim().toLowerCase(),
      jobFamily: searchJobFamily,
    });
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setSearchLocation('');
    setSearchJobFamily('');
    setAppliedSearch({ query: '', location: '', jobFamily: '' });
    setSelectedGenders([]);
    setSelectedFilterSkills([]);
  };

  const filteredCandidates = candidates.filter((cand) => {
    if (appliedSearch.query) {
      const matchesQuery =
        cand.name.toLowerCase().includes(appliedSearch.query) ||
        cand.email.toLowerCase().includes(appliedSearch.query) ||
        cand.phone.toLowerCase().includes(appliedSearch.query);
      if (!matchesQuery) return false;
    }
    if (
      appliedSearch.location &&
      !cand.location.toLowerCase().includes(appliedSearch.location)
    ) {
      return false;
    }
    if (appliedSearch.jobFamily && cand.jobFamily !== appliedSearch.jobFamily) {
      return false;
    }
    if (selectedGenders.length > 0 && !selectedGenders.includes(cand.gender)) {
      return false;
    }
    if (
      selectedFilterSkills.length > 0 &&
      !selectedFilterSkills.every((s) => cand.skills.includes(s))
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="w-full max-w-[880px]">
      {onSwitchToEmployeeLogin && (
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3 px-1">
          <span className="text-xs sm:text-sm font-medium text-black">
            Signed in as Employer
          </span>
          <button
            type="button"
            onClick={onSwitchToEmployeeLogin}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white hover:bg-[#0B3B8C] border border-slate-300 hover:border-[#0B3B8C] text-xs font-medium text-black hover:text-white transition-colors cursor-pointer whitespace-nowrap shadow-sm"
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
        className="w-full rounded-xl bg-[#F1F5F9] border border-[#E2E8F0] p-1 grid grid-cols-3 mb-4 shadow-sm"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'profile'}
          onClick={() => {
            setActiveTab('profile');
            scrollToTop();
          }}
          className={`py-2.5 px-1.5 sm:px-2 text-xs sm:text-sm font-semibold leading-tight transition-colors cursor-pointer rounded-lg ${activeTab === 'profile'
              ? 'bg-[#0B3B8C] text-white shadow-sm'
              : 'text-[#475569] hover:text-black hover:bg-white/70'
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
          className={`py-2.5 px-1.5 sm:px-2 text-xs sm:text-sm font-semibold leading-tight transition-colors cursor-pointer rounded-lg ${activeTab === 'assessment'
              ? 'bg-[#0B3B8C] text-white shadow-sm'
              : 'text-[#475569] hover:text-black hover:bg-white/70'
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
          className={`py-2.5 px-1.5 sm:px-2 text-xs sm:text-sm font-semibold leading-tight transition-colors cursor-pointer rounded-lg ${activeTab === 'candidates'
              ? 'bg-[#0B3B8C] text-white shadow-sm'
              : 'text-[#475569] hover:text-black hover:bg-white/70'
            }`}
        >
          Candidate List
        </button>
      </div>

      {activeTab === 'profile' && (
        <div
          role="tabpanel"
          aria-label="Employer Profile"
          className="w-full rounded-2xl bg-white border border-[#E2E8F0] p-5 sm:p-8 shadow-lg text-[#1E293B]"
        >
          <div className="relative w-full rounded-xl bg-[#F6F9FE] border border-[#E2E8F0] p-6 sm:p-8 flex flex-col sm:flex-row items-center sm:items-start gap-6 sm:gap-8">
            <button
              type="button"
              onClick={() => {
                setEditProfileDraft(profile);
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
                  <p>Department : <span className="text-[#1E293B] font-medium">{profile.department}</span></p>
                  <p>Contact No : <span className="text-[#1E293B] font-medium">{profile.contactNo}</span></p>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSaveProfile}
                className="flex-1 w-full space-y-3 pr-0 sm:pr-8"
              >
                <input
                  type="text"
                  aria-label="Full Name"
                  value={editProfileDraft.name}
                  onChange={(e) =>
                    setEditProfileDraft((prev) => ({
                      ...prev,
                      name: e.target.value,
                    }))
                  }
                  placeholder="Full Name"
                  className="w-full px-3.5 py-2 rounded-md bg-white border border-[#CBD5E1] text-[#1E293B] text-sm outline-none focus:border-[#0B3B8C] focus:ring-2 focus:ring-[#0B3B8C]/20"
                />
                <input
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
                <input
                  type="text"
                  aria-label="Department"
                  value={editProfileDraft.department}
                  onChange={(e) =>
                    setEditProfileDraft((prev) => ({
                      ...prev,
                      department: e.target.value,
                    }))
                  }
                  placeholder="Department"
                  className="w-full px-3.5 py-2 rounded-md bg-white border border-[#CBD5E1] text-[#1E293B] text-sm outline-none focus:border-[#0B3B8C] focus:ring-2 focus:ring-[#0B3B8C]/20"
                />
                <input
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
                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-md bg-[#F73C5C] text-white text-xs sm:text-sm font-semibold transition-transform duration-200 ease-out hover:scale-[1.03] cursor-pointer shadow-sm"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditingProfile(false)}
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
          className="w-full rounded-2xl bg-white border border-[#E2E8F0] p-5 sm:p-10 shadow-lg text-[#1E293B]"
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
                          className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                            alreadyAdded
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

            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <button
                type="submit"
                className="px-9 py-2.5 rounded-md bg-[#F73C5C] text-white font-semibold text-sm transition-transform duration-200 ease-out hover:scale-[1.03] cursor-pointer shadow-md"
              >
                Submit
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

      {activeTab === 'candidates' && (
        <div
          role="tabpanel"
          aria-label="Candidate List"
          className="w-full rounded-2xl bg-white border border-[#E2E8F0] p-4 sm:p-7 shadow-lg text-[#1E293B]"
        >
          <form
            onSubmit={handleCandidateSearch}
            className="w-full rounded-2xl md:rounded-full bg-[#F6F9FE] border border-[#CBD5E1] px-3 py-2.5 mb-6 flex flex-col md:flex-row items-stretch md:items-center gap-2 md:gap-0 shadow-sm"
          >
            <div className="flex items-center gap-2 px-3 py-1.5 flex-1 min-w-0 border-b md:border-b-0 md:border-r border-[#E2E8F0]">
              <svg className="w-4 h-4 text-[#64748B] flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="text"
                placeholder="Candidate Email ID/Phone"
                aria-label="Search by Candidate Name, Email ID or Phone"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="min-w-0 w-full bg-transparent text-[#1E293B] placeholder-[#64748B] text-xs sm:text-sm outline-none"
              />
            </div>

            <div className="flex items-center gap-2 px-3 py-1.5 flex-1 min-w-0 border-b md:border-b-0 md:border-r border-[#E2E8F0]">
              <svg className="w-4 h-4 text-[#64748B] flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <input
                type="text"
                placeholder="Location"
                aria-label="Filter by Location"
                value={searchLocation}
                onChange={(e) => setSearchLocation(e.target.value)}
                className="min-w-0 w-full bg-transparent text-[#1E293B] placeholder-[#64748B] text-xs sm:text-sm outline-none"
              />
            </div>

            <div className="flex items-center px-3 py-1.5 flex-1 min-w-0 border-b md:border-b-0 md:border-r border-[#E2E8F0]">
              <select
                aria-label="Filter by Job Family"
                value={searchJobFamily}
                onChange={(e) => setSearchJobFamily(e.target.value)}
                className="w-full bg-transparent text-[#1E293B] text-xs sm:text-sm outline-none cursor-pointer"
              >
                <option value="">Job Family</option>
                {JOB_FAMILIES.map((jf) => (
                  <option key={jf} value={jf}>
                    {jf}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-end gap-3 px-2 pt-1 md:pt-0">
              <button
                type="button"
                onClick={handleClearFilters}
                className="text-xs sm:text-sm text-[#64748B] hover:text-black px-2 cursor-pointer transition-colors"
              >
                Clear
              </button>
              <button
                type="submit"
                className="px-6 py-2 rounded-full bg-[#F73C5C] text-white text-xs sm:text-sm font-semibold transition-transform duration-200 ease-out hover:scale-[1.03] cursor-pointer shadow-sm"
              >
                Search
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-[195px_1fr] gap-5 items-start">
            <aside className="rounded-xl bg-[#F6F9FE] p-5 border border-[#E2E8F0]">
              <h2 className="text-base font-bold text-black pb-3 border-b border-[#E2E8F0] mb-4">
                Filter
              </h2>

              <div>
                <h3 className="text-sm font-semibold text-[#1E293B] mb-2.5">
                  Gender
                </h3>
                <div className="flex flex-wrap gap-x-5 gap-y-2 md:block md:space-y-2">
                  {FILTER_GENDERS.map((gender) => (
                    <label
                      key={gender}
                      className="flex items-center gap-2.5 text-xs sm:text-sm text-[#1E293B] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedGenders.includes(gender)}
                        onChange={() => toggleGenderFilter(gender)}
                        className="w-3.5 h-3.5 accent-[#0B3B8C] rounded cursor-pointer"
                      />
                      <span>{gender}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="border-t border-[#E2E8F0] my-4" />

              <div>
                <h3 className="text-sm font-semibold text-[#1E293B] mb-2.5">
                  Skills
                </h3>
                <div className="flex flex-wrap gap-x-5 gap-y-2 md:block md:space-y-2">
                  {FILTER_SKILLS.map((skill) => (
                    <label
                      key={skill}
                      className="flex items-center gap-2.5 text-xs sm:text-sm text-[#1E293B] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedFilterSkills.includes(skill)}
                        onChange={() => toggleSkillFilter(skill)}
                        className="w-3.5 h-3.5 accent-[#0B3B8C] rounded cursor-pointer"
                      />
                      <span>{skill}</span>
                    </label>
                  ))}
                </div>
              </div>
            </aside>

            <div className="flex flex-col gap-3.5 min-w-0">
              {filteredCandidates.length === 0 ? (
                <div className="rounded-xl bg-[#F6F9FE] border border-[#E2E8F0] p-8 text-center text-sm text-[#64748B]">
                  No candidates match the selected filters.
                </div>
              ) : (
                filteredCandidates.map((cand) => (
                  <div
                    key={cand.id}
                    className="rounded-xl bg-[#F6F9FE] border border-[#E2E8F0] hover:border-[#0B3B8C]/50 transition-colors px-4 sm:px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div
                        className={`w-11 h-11 rounded-full ${cand.avatarBg} text-white font-bold text-lg flex items-center justify-center flex-shrink-0 shadow-sm`}
                      >
                        {cand.avatarLetter}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm sm:text-base font-bold text-[#1E293B] truncate">
                          {cand.name}
                        </h3>
                        <p className="text-xs text-[#64748B] mb-1.5">
                          {cand.company}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] sm:text-xs text-[#64748B]">
                          <span>Skills: <span className="text-[#1E293B] font-medium">{cand.skills.join(', ')}</span></span>
                          <span className="text-slate-300">|</span>
                          <span>Percentile Score: <span className="text-[#0B3B8C] font-semibold">{cand.percentile}</span></span>
                          <span className="text-slate-300">|</span>
                          <span className="inline-flex items-center gap-1">
                            <svg className="w-3.5 h-3.5 text-[#0B3B8C]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                              <circle cx="12" cy="10" r="3" />
                            </svg>
                            {cand.location}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setReportCandidate(cand)}
                      className="self-start sm:self-center px-5 py-2 rounded-md bg-[#F73C5C] text-white text-xs sm:text-sm font-semibold transition-transform duration-200 ease-out hover:scale-[1.03] cursor-pointer flex-shrink-0 shadow-sm"
                    >
                      View Report
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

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

      {reportCandidate && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="candidate-report-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/25 backdrop-blur-md p-4"
        >
          <div className="w-full max-w-[440px] max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-[#E2E8F0] p-6 sm:p-8 shadow-2xl text-[#1E293B]">
            <div className="flex items-center gap-4 mb-5">
              <div
                className={`w-12 h-12 rounded-full ${reportCandidate.avatarBg} text-white font-bold text-xl flex items-center justify-center flex-shrink-0`}
              >
                {reportCandidate.avatarLetter}
              </div>
              <div className="min-w-0">
                <h2 id="candidate-report-title" className="text-lg font-bold text-black truncate">
                  {reportCandidate.name}
                </h2>
                <p className="text-xs text-[#64748B]">
                  {reportCandidate.company} • {reportCandidate.location}
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-[#F6F9FE] border border-[#E2E8F0] p-4 space-y-2.5 text-sm mb-6">
              <div className="flex justify-between gap-4">
                <span className="text-[#64748B]">Percentile Score</span>
                <span className="font-bold text-[#0B3B8C]">
                  {reportCandidate.percentile}%
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#64748B]">Job Family</span>
                <span className="font-medium text-[#1E293B]">
                  {reportCandidate.jobFamily}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#64748B]">Gender</span>
                <span className="font-medium text-[#1E293B]">
                  {reportCandidate.gender}
                </span>
              </div>
              <div className="pt-1">
                <span className="text-[#64748B] block mb-1.5">
                  Assessed Skills
                </span>
                <div className="flex flex-wrap gap-2">
                  {reportCandidate.skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-3 py-1 rounded-full bg-[#EDF3FC] border border-[#C8DAF5] text-[#1565C0] text-xs font-semibold"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setReportCandidate(null)}
                className="px-6 py-2 rounded-md bg-[#F73C5C] text-white text-sm font-semibold transition-transform duration-200 ease-out hover:scale-[1.03] cursor-pointer shadow-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
