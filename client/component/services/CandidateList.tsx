'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import {
  ALL_FILTER_SKILLS,
  JOB_FAMILY_SKILLS,
  type JobFamilyKey,
} from '@/lib/candidateSeedData';
import {
  FILTER_GENDERS,
  JOB_FAMILIES,
} from '@/component/services/constants';
import type { Candidate } from '@/component/services/types';

export default function CandidateList({
  candidates,
}: {
  candidates: Candidate[];
}) {
  const pathname = usePathname();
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

  const resetAllFilters = () => {
    setSearchQuery('');
    setSearchLocation('');
    setSearchJobFamily('');
    setAppliedSearch({ query: '', location: '', jobFamily: '' });
    setSelectedGenders([]);
    setSelectedFilterSkills([]);
    setReportCandidate(null);
  };

  useEffect(() => {
    resetAllFilters();
    return () => {
      resetAllFilters();
    };
  }, [pathname]);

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

  const handleJobFamilyFilterChange = (nextJobFamily: string) => {
    setSearchJobFamily(nextJobFamily);
    setAppliedSearch((prev) => ({
      ...prev,
      jobFamily: nextJobFamily,
    }));

    if (nextJobFamily && nextJobFamily in JOB_FAMILY_SKILLS) {
      const allowedSkills = JOB_FAMILY_SKILLS[nextJobFamily as JobFamilyKey];
      setSelectedFilterSkills((prev) =>
        prev.filter((skill) => allowedSkills.includes(skill))
      );
    }
  };

  let displayedSkills: string[] = ALL_FILTER_SKILLS;
  if (searchJobFamily && searchJobFamily in JOB_FAMILY_SKILLS) {
    displayedSkills = JOB_FAMILY_SKILLS[searchJobFamily as JobFamilyKey];
  }

  const handleCandidateSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setAppliedSearch({
      query: searchQuery.trim().toLowerCase(),
      location: searchLocation.trim().toLowerCase(),
      jobFamily: searchJobFamily,
    });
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
    <>
      <div
        role="tabpanel"
        aria-label="Candidate List"
        className="w-full rounded-2xl bg-white border border-[#C8DAF5] p-4 sm:p-7 shadow-[0_18px_45px_rgba(11,59,140,0.10)] text-[#1E293B]"
      >
        <form
          onSubmit={handleCandidateSearch}
          className="w-full rounded-2xl md:rounded-full bg-[#F6F9FE] border border-[#CBD5E1] px-3 py-2.5 mb-6 flex flex-col md:flex-row items-stretch md:items-center gap-2 md:gap-0 shadow-sm"
        >
          <div className="flex items-center gap-2 px-3 py-1.5 flex-1 min-w-0 border-b md:border-b-0 md:border-r border-[#E2E8F0]">
            <svg
              className="w-4 h-4 text-[#64748B] flex-shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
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
            <svg
              className="w-4 h-4 text-[#64748B] flex-shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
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
              onChange={(e) => handleJobFamilyFilterChange(e.target.value)}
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
              onClick={resetAllFilters}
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
              <div
                className={
                  searchJobFamily
                    ? 'flex flex-wrap gap-x-5 gap-y-2 md:block md:space-y-2'
                    : 'flex flex-wrap gap-x-5 gap-y-2 md:block md:space-y-2 max-h-60 overflow-y-auto pr-1'
                }
              >
                {displayedSkills.map((skill) => (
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
                        <span>
                          Skills:{' '}
                          <span className="text-[#1E293B] font-medium">
                            {cand.skills.join(', ')}
                          </span>
                        </span>
                        <span className="text-slate-300">|</span>
                        <span>
                          Percentile Score:{' '}
                          <span className="text-[#0B3B8C] font-semibold">
                            {cand.percentile}
                          </span>
                        </span>
                        <span className="text-slate-300">|</span>
                        <span className="inline-flex items-center gap-1">
                          <svg
                            className="w-3.5 h-3.5 text-[#0B3B8C]"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            aria-hidden="true"
                          >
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
                <h2
                  id="candidate-report-title"
                  className="text-lg font-bold text-black truncate"
                >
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
    </>
  );
}
