'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { loadDashboardData, resetDashboardData } from '@/lib/dashboardStorage';
import {
  clearAllResumeFiles,
  getResumeFile,
} from '@/lib/resumeFileStore';
import { createSampleResumePdfBlob } from '@/lib/samplePdf';
import {
  DEFAULT_DASHBOARD_DATA,
  type DashboardData,
  type DashboardStatus,
} from '@/lib/mockDashboardData';

const JOB_FAMILY_FILTERS = [
  'All',
  'IT',
  'Accounting',
  'Finance',
  'Law',
  'Pharmacy',
  'Architecture',
] as const;

interface CompanySubmissionInfo {
  companyName: string;
  submittedByName: string;
  submittedByEmail: string;
}

function displayValue(value?: string | number | null): string {
  if (value === null || value === undefined) {
    return 'Not provided';
  }
  const str = String(value).trim();
  if (!str) {
    return 'Not provided';
  }
  return str;
}

function getStatusBadgeClass(status: DashboardStatus): string {
  if (status === 'Completed' || status === 'Approved') {
    return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  }
  if (status === 'Scheduled') {
    return 'bg-[#EDF3FC] text-[#0B3B8C] border-[#BFDBFE]';
  }
  if (status === 'Reviewed') {
    return 'bg-indigo-50 text-indigo-700 border-indigo-200';
  }
  return 'bg-amber-50 text-amber-700 border-amber-200';
}

function toCandidateSlug(name: string): string {
  const cleaned = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (!cleaned) {
    return 'candidate';
  }
  return cleaned;
}

function triggerBlobDownload(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}

function resolveCompanySubmission(
  candidateName: string,
  scorecardCompany: string | undefined,
  employerByCompany: Map<string, { name: string; email: string }>,
  employerByEmail: Map<
    string,
    { company: string; name: string; email: string }
  >,
  requestByCandidate: Map<string, string>
): CompanySubmissionInfo {
  let companyName = displayValue(scorecardCompany);
  let submittedByName = 'Not provided';
  let submittedByEmail = 'Not provided';

  const candidateKey = candidateName.trim().toLowerCase();
  const requestEmail = requestByCandidate.get(candidateKey);

  if (requestEmail) {
    const normalizedReqEmail = requestEmail.trim().toLowerCase();
    const matchedEmployer = employerByEmail.get(normalizedReqEmail);
    if (matchedEmployer) {
      if (companyName === 'Not provided') {
        companyName = matchedEmployer.company;
      }
      submittedByName = matchedEmployer.name;
      submittedByEmail = matchedEmployer.email;
    } else {
      submittedByEmail = displayValue(requestEmail);
    }
  }

  if (submittedByName === 'Not provided' && companyName !== 'Not provided') {
    const matchedByCompany = employerByCompany.get(companyName.toLowerCase());
    if (matchedByCompany) {
      submittedByName = matchedByCompany.name;
      if (submittedByEmail === 'Not provided') {
        submittedByEmail = matchedByCompany.email;
      }
    }
  }

  return {
    companyName,
    submittedByName,
    submittedByEmail,
  };
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData>(DEFAULT_DASHBOARD_DATA);
  const [selectedJobFamily, setSelectedJobFamily] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showAllCandidates, setShowAllCandidates] = useState<boolean>(false);
  const [missingResumeIds, setMissingResumeIds] = useState<
    Record<string, boolean>
  >({});
  const [resetNotice, setResetNotice] = useState('');

  useEffect(() => {
    setData(loadDashboardData());
  }, []);

  const handleResetDemoData = () => {
    const fresh = resetDashboardData();
    void clearAllResumeFiles();
    setData(fresh);
    setMissingResumeIds({});
    setResetNotice('Demo data restored to defaults.');
    setTimeout(() => setResetNotice(''), 3000);
  };

  const handleDownloadUploadedResume = async (
    rowId: string,
    resumeId: string
  ) => {
    const fileData = await getResumeFile(resumeId);
    if (!fileData) {
      setMissingResumeIds((prev) => ({
        ...prev,
        [rowId]: true,
      }));
      return;
    }
    triggerBlobDownload(fileData.blob, fileData.fileName);
  };

  const handleDownloadSampleResume = (candidateName: string) => {
    const blob = createSampleResumePdfBlob();
    const fileName = `${toCandidateSlug(candidateName)}-sample-resume.pdf`;
    triggerBlobDownload(blob, fileName);
  };

  const renderResumeDownloadButton = (
    rowId: string,
    candidateName: string,
    resumeId?: string,
    resumeFileName?: string,
    showFilenameInline = true
  ) => {
    if (resumeId) {
      const isMissingFile = Boolean(missingResumeIds[rowId]);
      if (isMissingFile) {
        return (
          <span className="text-[11px] text-slate-400 whitespace-nowrap">
            File unavailable
          </span>
        );
      }
      return (
        <div className="flex items-center gap-2 min-w-0">
          {showFilenameInline && (
            <span
              title={displayValue(resumeFileName)}
              className="text-xs text-slate-600 max-w-[120px] truncate"
            >
              {displayValue(resumeFileName)}
            </span>
          )}
          <button
            type="button"
            onClick={() => handleDownloadUploadedResume(rowId, resumeId)}
            className="px-3 py-1.5 rounded-lg bg-[#F0386B] hover:opacity-95 text-white text-xs font-semibold transition-transform duration-150 hover:scale-[1.02] whitespace-nowrap cursor-pointer shrink-0"
          >
            Download
          </button>
        </div>
      );
    }

    return (
      <button
        type="button"
        onClick={() => handleDownloadSampleResume(candidateName)}
        className="px-3 py-1.5 rounded-lg bg-[#F0386B] hover:opacity-95 text-white text-xs font-semibold transition-transform duration-150 hover:scale-[1.02] whitespace-nowrap cursor-pointer shrink-0"
      >
        Download
      </button>
    );
  };

  // Dynamic counts and employee contact lookup using explicit if...else loops
  const registrationSummary = useMemo(() => {
    let totalCandidates = 0;
    let totalEmployers = 0;
    const employeeContactByName = new Map<
      string,
      { email: string; phone: string }
    >();

    for (const reg of data.registrations) {
      if (reg.role === 'employee') {
        totalCandidates += 1;
        const key = reg.name.trim().toLowerCase();
        if (key) {
          employeeContactByName.set(key, {
            email: reg.email,
            phone: reg.phone,
          });
        }
      } else if (reg.role === 'employer') {
        totalEmployers += 1;
      }
    }

    return {
      totalCandidates,
      totalEmployers,
      employeeContactByName,
    };
  }, [data.registrations]);

  const { totalCandidates, totalEmployers, employeeContactByName } =
    registrationSummary;

  const totalScheduled = data.scheduledAssessments.length;
  const totalEmployerRequests = data.employerRequests.length;
  const totalAssessmentsApplied = totalScheduled + totalEmployerRequests;

  let pendingEmployerRequests = 0;
  for (const req of data.employerRequests) {
    if (req.status === 'Pending') {
      pendingEmployerRequests += 1;
    }
  }

  let pendingRequestLabel = 'Pending Employer Requests';
  if (pendingEmployerRequests === 1) {
    pendingRequestLabel = 'Pending Employer Request';
  }

  // Lookup maps linking each candidate to its company & submitter
  const employerLookup = useMemo(() => {
    const employerByCompany = new Map<
      string,
      { name: string; email: string }
    >();
    const employerByEmail = new Map<
      string,
      { company: string; name: string; email: string }
    >();
    const requestByCandidate = new Map<string, string>();

    for (const reg of data.registrations) {
      if (reg.role === 'employer') {
        const companyName = displayValue(reg.company);
        const name = displayValue(reg.name);
        const email = displayValue(reg.email);

        if (companyName !== 'Not provided') {
          employerByCompany.set(companyName.toLowerCase(), { name, email });
        }
        if (email !== 'Not provided') {
          employerByEmail.set(email.toLowerCase(), {
            company: companyName,
            name,
            email,
          });
        }
      }
    }

    for (const req of data.employerRequests) {
      const candidateKey = req.candidateName.trim().toLowerCase();
      if (candidateKey && req.employerEmail) {
        requestByCandidate.set(candidateKey, req.employerEmail);
      }
    }

    return { employerByCompany, employerByEmail, requestByCandidate };
  }, [data.registrations, data.employerRequests]);

  // Left Visual Card: Assessment & Request Status (excludes 0% empty rows)
  const statusBreakdown = useMemo(() => {
    const counts = new Map<DashboardStatus, number>();
    const combinedStatuses: DashboardStatus[] = [
      ...data.scheduledAssessments.map((item) => item.status),
      ...data.employerRequests.map((item) => item.status),
    ];

    for (const status of combinedStatuses) {
      counts.set(status, (counts.get(status) ?? 0) + 1);
    }

    const total = combinedStatuses.length || 1;
    const orderedStatuses: DashboardStatus[] = [
      'Pending',
      'Scheduled',
      'Approved',
      'Completed',
      'Reviewed',
    ];

    const rows: { status: DashboardStatus; count: number; percent: number }[] =
      [];
    for (const status of orderedStatuses) {
      const count = counts.get(status) ?? 0;
      if (count > 0) {
        rows.push({
          status,
          count,
          percent: Math.round((count / total) * 100),
        });
      }
    }
    return rows;
  }, [data.scheduledAssessments, data.employerRequests]);

  // Right Visual Card: Scorecards by Job Family
  const jobFamilyBreakdown = useMemo(() => {
    const counts = new Map<string, number>();
    for (const card of data.scorecards) {
      const family = displayValue(card.jobFamily);
      counts.set(family, (counts.get(family) ?? 0) + 1);
    }
    const total = data.scorecards.length || 1;
    return Array.from(counts.entries()).map(([family, count]) => ({
      family,
      count,
      percent: Math.round((count / total) * 100),
    }));
  }, [data.scorecards]);

  let jobLabel = 'Jobs';
  if (jobFamilyBreakdown.length === 1) {
    jobLabel = 'Job';
  }

  // All recent activity items (rendered inside fixed-height scrollable card)
  const recentActivity = useMemo(() => {
    const items: {
      id: string;
      title: string;
      subtitle: string;
    }[] = [];

    for (const req of data.employerRequests) {
      items.push({
        id: req.id,
        title: `Employer Request: ${displayValue(req.candidateName)}`,
        subtitle: `${displayValue(req.employerEmail)} • ${displayValue(req.submittedAt)}`,
      });
    }

    for (const slot of data.scheduledAssessments) {
      items.push({
        id: slot.id,
        title: `Assessment Scheduled: ${displayValue(slot.candidateName)} (${displayValue(slot.employer)})`,
        subtitle: `${displayValue(slot.date)} at ${displayValue(slot.time)} • ${displayValue(slot.testingCentre)}`,
      });
    }

    return items;
  }, [data.employerRequests, data.scheduledAssessments]);

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const hasActiveSearch = trimmedQuery.length > 0;

  // Unified table: filtered scorecards by job family and search query
  const filteredScorecards = useMemo(() => {
    const results: DashboardData['scorecards'] = [];

    for (const item of data.scorecards) {
      if (
        selectedJobFamily !== 'All' &&
        item.jobFamily !== selectedJobFamily
      ) {
        continue;
      }

      if (!trimmedQuery) {
        results.push(item);
        continue;
      }

      const fallbackContact = employeeContactByName.get(
        item.candidateName.trim().toLowerCase()
      );
      let resolvedEmail = displayValue(item.email);
      if (resolvedEmail === 'Not provided' && fallbackContact) {
        resolvedEmail = displayValue(fallbackContact.email);
      }

      let resolvedPhone = displayValue(item.phone);
      if (resolvedPhone === 'Not provided' && fallbackContact) {
        resolvedPhone = displayValue(fallbackContact.phone);
      }

      const companyInfo = resolveCompanySubmission(
        item.candidateName,
        item.company,
        employerLookup.employerByCompany,
        employerLookup.employerByEmail,
        employerLookup.requestByCandidate
      );

      const searchableText = [
        item.candidateName,
        resolvedEmail,
        resolvedPhone,
        companyInfo.companyName,
        companyInfo.submittedByName,
        companyInfo.submittedByEmail,
        item.jobFamily,
        item.location,
        item.assessedSkills.join(' '),
      ]
        .join(' ')
        .toLowerCase();

      if (searchableText.includes(trimmedQuery)) {
        results.push(item);
      }
    }

    return results;
  }, [
    data.scorecards,
    selectedJobFamily,
    trimmedQuery,
    employeeContactByName,
    employerLookup,
  ]);

  let visibleScorecards = filteredScorecards;
  if (selectedJobFamily === 'All' && !hasActiveSearch && !showAllCandidates) {
    visibleScorecards = filteredScorecards.slice(0, 6);
  }

  return (
    <div className="min-h-screen w-full bg-[#F4F7FB] text-slate-900 flex flex-col">
      {/* Top Header Bar */}
      <header className="bg-white border-b border-[#BFDBFE]/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/" className="flex items-center flex-shrink-0">
              <img
                src="/logo.svg"
                alt="SkillKwiz"
                className="h-9 sm:h-10 w-auto object-contain"
              />
            </Link>
            <span className="text-slate-300 select-none">|</span>
            <h1 className="text-lg sm:text-xl font-bold text-[#0B3B8C] truncate">
              Dashboard
            </h1>
          </div>

          <Link
            href="/"
            className="px-4 py-2 rounded-lg bg-[#F0386B] hover:opacity-95 text-white text-xs sm:text-sm font-semibold transition-transform duration-150 hover:scale-[1.02] whitespace-nowrap"
          >
            Back to Website
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {resetNotice && (
          <div
            role="status"
            className="px-4 py-2.5 rounded-lg bg-[#EDF3FC] border border-[#BFDBFE] text-xs sm:text-sm text-[#0B3B8C] font-medium"
          >
            {resetNotice}
          </div>
        )}

        {/* Top Summary Split: Employees vs Employers vs Assessments */}
        <section
          aria-label="Summary overview"
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          <div className="bg-white rounded-xl border border-[#BFDBFE] border-l-4 border-l-[#0B3B8C] p-5 shadow-xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0B3B8C]">
              Employees
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {totalCandidates} Candidates
            </p>
            <p className="text-xs text-slate-500 mt-1.5">
              {jobFamilyBreakdown.length} {jobLabel} • {data.scorecards.length}{' '}
              Scorecards
            </p>
          </div>

          <div className="bg-white rounded-xl border border-[#BFDBFE] border-l-4 border-l-[#0B3B8C] p-5 shadow-xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0B3B8C]">
              Employers
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {totalEmployers} Employers
            </p>
            <p className="text-xs text-slate-500 mt-1.5">
              {totalEmployerRequests} Requests • {pendingEmployerRequests}{' '}
              {pendingRequestLabel}
            </p>
          </div>

          <div className="bg-white rounded-xl border border-[#BFDBFE] border-l-4 border-l-teal-600 p-5 shadow-xs">
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
              Assessments
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {totalAssessmentsApplied} Applied
            </p>
            <p className="text-xs text-slate-500 mt-1.5">
              {totalScheduled} Candidate Bookings • {totalEmployerRequests}{' '}
              Employer Requests
            </p>
          </div>
        </section>

        {/* Visual Summary Row */}
        <section
          aria-label="Visual summary"
          className="grid grid-cols-1 lg:grid-cols-2 gap-6"
        >
          {/* Left Card: Assessment & Request Status */}
          <div className="bg-white rounded-xl border border-[#BFDBFE] p-5 shadow-xs">
            <h2 className="text-base font-bold text-[#0B3B8C] mb-4">
              Assessment &amp; Request Status
            </h2>
            <div className="space-y-3">
              {statusBreakdown.map((row) => (
                <div key={row.status} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-slate-700">{row.status}</span>
                    <span className="text-[#0B3B8C] font-semibold">
                      {row.count} ({row.percent}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-[#EDF3FC] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#0B3B8C] rounded-full transition-all duration-300"
                      style={{ width: `${row.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Card: Scorecards by Job Family */}
          <div className="bg-white rounded-xl border border-[#BFDBFE] p-5 shadow-xs">
            <h2 className="text-base font-bold text-[#0B3B8C] mb-4">
              Scorecards by Job Family
            </h2>
            <div className="space-y-2.5">
              {jobFamilyBreakdown.map((row) => (
                <div key={row.family} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-slate-700">{row.family}</span>
                    <span className="text-[#0B3B8C] font-semibold">
                      {row.count} ({row.percent}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-[#EDF3FC] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#0B3B8C] rounded-full transition-all duration-300"
                      style={{ width: `${row.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Recent Activity + Scheduled Assessments */}
        <section
          aria-label="Activity and scheduled assessments"
          className="grid grid-cols-1 lg:grid-cols-2 gap-6"
        >
          {/* Recent Activity Card */}
          <div className="min-w-0 w-full flex flex-col h-[380px] overflow-hidden bg-white rounded-xl border border-[#BFDBFE] p-5 shadow-xs">
            <div className="shrink-0 mb-3">
              <h2 className="text-base font-bold text-[#0B3B8C]">
                Recent Activity
              </h2>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto pr-2 divide-y divide-slate-100">
              {recentActivity.map((item) => (
                <div key={item.id} className="py-2.5">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-800 break-words">
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-500 break-words mt-0.5">
                      {item.subtitle}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Scheduled Assessments (Read-Only) */}
          <div className="min-w-0 w-full flex flex-col h-[380px] overflow-hidden bg-white rounded-xl border border-[#BFDBFE] shadow-xs">
            <div className="shrink-0 p-5 border-b border-slate-100">
              <h2 className="text-base font-bold text-[#0B3B8C]">
                Scheduled Assessments
              </h2>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto">
              {/* Mobile Cards */}
              <div className="md:hidden p-4 space-y-3">
                {data.scheduledAssessments.map((item) => (
                  <div
                    key={item.id}
                    className="border border-slate-200/80 rounded-xl p-3.5 bg-white min-w-0 w-full space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-900 break-words min-w-0">
                        {displayValue(item.candidateName)}
                      </p>
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap shrink-0 ${getStatusBadgeClass(
                          item.status
                        )}`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-[#0B3B8C] break-words">
                      {displayValue(item.employer)} •{' '}
                      <span className="text-slate-600 font-normal">
                        {displayValue(item.testingCentre)} (
                        {displayValue(item.country)})
                      </span>
                    </p>
                    <p className="text-xs text-slate-500">
                      {displayValue(item.date)} • {displayValue(item.time)}
                    </p>
                  </div>
                ))}
              </div>

              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[540px]">
                  <thead className="sticky top-0 z-10 bg-[#EDF3FC]">
                    <tr className="bg-[#EDF3FC] text-[#0B3B8C] text-xs uppercase tracking-wider">
                      <th className="py-2.5 px-4 font-semibold">Candidate</th>
                      <th className="py-2.5 px-4 font-semibold">Employer</th>
                      <th className="py-2.5 px-4 font-semibold">
                        Testing Centre
                      </th>
                      <th className="py-2.5 px-4 font-semibold">
                        Date &amp; Time
                      </th>
                      <th className="py-2.5 px-4 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {data.scheduledAssessments.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4 font-medium text-slate-900 whitespace-nowrap">
                          {displayValue(item.candidateName)}
                        </td>
                        <td className="py-3 px-4 font-medium text-[#0B3B8C] whitespace-nowrap">
                          {displayValue(item.employer)}
                        </td>
                        <td className="py-3 px-4 text-slate-600 text-xs">
                          {displayValue(item.testingCentre)} (
                          {displayValue(item.country)})
                        </td>
                        <td className="py-3 px-4 text-slate-600 text-xs whitespace-nowrap">
                          {displayValue(item.date)} • {displayValue(item.time)}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${getStatusBadgeClass(
                              item.status
                            )}`}
                          >
                            {item.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* Single Unified Table: Company & Candidates */}
        <section
          aria-label="Company and candidates"
          className="bg-white rounded-xl border border-[#BFDBFE] shadow-xs overflow-hidden"
        >
          <div className="p-5 border-b border-slate-100 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-base font-bold text-[#0B3B8C]">
                Company &amp; Candidates
              </h2>
              <div className="relative w-full sm:w-72 min-w-0">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowAllCandidates(false);
                  }}
                  placeholder="Search candidate, company, skill..."
                  aria-label="Search candidates or companies"
                  className="w-full rounded-lg border border-[#CBD5E1] bg-[#F6F9FE] px-3 py-1.5 pr-14 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0B3B8C] focus:bg-white focus:outline-none"
                />
                {hasActiveSearch && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#0B3B8C] hover:underline cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label="Filter candidates by job"
            >
              {JOB_FAMILY_FILTERS.map((family) => {
                const isSelected = selectedJobFamily === family;
                return (
                  <button
                    key={family}
                    type="button"
                    onClick={() => {
                      setSelectedJobFamily(family);
                      setShowAllCandidates(false);
                    }}
                    className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#0B3B8C] text-white border-[#0B3B8C]'
                        : 'bg-[#F6F9FE] text-slate-700 border-[#CBD5E1] hover:border-[#0B3B8C]'
                    }`}
                  >
                    {family}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-5 space-y-4">
            {visibleScorecards.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-500 border border-dashed border-slate-200 rounded-xl bg-[#F6F9FE]/50">
                No candidates match your current filter.
              </div>
            ) : (
              <>
                {/* Mobile / Small Tablet Stacked Cards */}
                <div className="lg:hidden space-y-3">
                  {visibleScorecards.map((item) => {
                    const fallbackContact = employeeContactByName.get(
                      item.candidateName.trim().toLowerCase()
                    );

                    let resolvedEmail = displayValue(item.email);
                    if (resolvedEmail === 'Not provided' && fallbackContact) {
                      resolvedEmail = displayValue(fallbackContact.email);
                    }

                    let resolvedPhone = displayValue(item.phone);
                    if (resolvedPhone === 'Not provided' && fallbackContact) {
                      resolvedPhone = displayValue(fallbackContact.phone);
                    }

                    const scoreDisplay =
                      typeof item.percentileScore === 'number'
                        ? `${item.percentileScore}%`
                        : 'Not provided';

                    const resumeLabel = item.resumeId
                      ? displayValue(item.resumeFileName)
                      : 'Sample';

                    const companyInfo = resolveCompanySubmission(
                      item.candidateName,
                      item.company,
                      employerLookup.employerByCompany,
                      employerLookup.employerByEmail,
                      employerLookup.requestByCandidate
                    );
                    const showSubmitterName =
                      companyInfo.submittedByName !== 'Not provided';
                    const showSubmitterEmail =
                      companyInfo.submittedByEmail !== 'Not provided';
                    const showBothNotProvided =
                      !showSubmitterName && !showSubmitterEmail;

                    return (
                      <div
                        key={item.id}
                        className="border border-slate-200/80 rounded-xl p-3.5 bg-white min-w-0 w-full space-y-2.5"
                      >
                        {/* Candidate + Score */}
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-semibold text-slate-900 break-words min-w-0">
                            {displayValue(item.candidateName)}
                          </p>
                          <span className="text-xs font-semibold text-[#0B3B8C] bg-[#EDF3FC] border border-[#BFDBFE] px-2 py-0.5 rounded-full whitespace-nowrap shrink-0">
                            {scoreDisplay}
                          </span>
                        </div>

                        {/* Company & Submitted By */}
                        <div className="rounded-lg bg-[#F6F9FE] border border-[#BFDBFE]/70 px-3 py-2 space-y-0.5">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                            Company &amp; Submitted By
                          </p>
                          <p className="text-xs font-bold text-[#0B3B8C] break-words">
                            {companyInfo.companyName}
                          </p>
                          {showSubmitterName && (
                            <p className="text-xs text-slate-700 break-words">
                              {companyInfo.submittedByName}
                            </p>
                          )}
                          {showSubmitterEmail && (
                            <p className="text-[11px] text-slate-500 break-all">
                              {companyInfo.submittedByEmail}
                            </p>
                          )}
                          {showBothNotProvided && (
                            <p className="text-xs text-slate-400">
                              Not provided
                            </p>
                          )}
                        </div>

                        {/* Job & Location */}
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                          <span className="px-2 py-0.5 rounded-full bg-[#EDF3FC] text-[#0B3B8C] border border-[#BFDBFE] font-medium">
                            {displayValue(item.jobFamily)}
                          </span>
                          <span>• {displayValue(item.location)}</span>
                        </div>

                        {/* Candidate Contact */}
                        <div className="space-y-1 text-xs text-slate-600">
                          <p className="break-all">
                            <span className="font-medium text-slate-500">
                              Email:{' '}
                            </span>
                            {resolvedEmail}
                          </p>
                          <p>
                            <span className="font-medium text-slate-500">
                              Mobile:{' '}
                            </span>
                            {resolvedPhone}
                          </p>
                        </div>

                        {/* Assessed Skills */}
                        <div className="flex flex-wrap gap-1.5">
                          {item.assessedSkills.length > 0 ? (
                            item.assessedSkills.map((skill) => (
                              <span
                                key={skill}
                                className="px-2 py-0.5 rounded-md bg-[#F6F9FE] border border-slate-200 text-[11px] font-medium text-slate-700"
                              >
                                {skill}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-slate-400">
                              Not provided
                            </span>
                          )}
                        </div>

                        {/* Resume Action */}
                        <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-3">
                          <span
                            title={resumeLabel}
                            className="min-w-0 truncate text-xs text-slate-500"
                          >
                            {resumeLabel}
                          </span>
                          {renderResumeDownloadButton(
                            item.id,
                            item.candidateName,
                            item.resumeId,
                            item.resumeFileName,
                            false
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Desktop Table (6 Concise Columns) */}
                <div className="hidden lg:block overflow-x-auto rounded-lg border border-slate-100">
                  <table className="w-full text-left border-collapse min-w-[880px]">
                    <thead>
                      <tr className="bg-[#EDF3FC] text-[#0B3B8C] text-xs uppercase tracking-wider">
                        <th className="py-2.5 px-4 font-semibold">
                          Company &amp; Submitted By
                        </th>
                        <th className="py-2.5 px-4 font-semibold">Candidate</th>
                        <th className="py-2.5 px-4 font-semibold">
                          Job &amp; Skills
                        </th>
                        <th className="py-2.5 px-4 font-semibold">Score</th>
                        <th className="py-2.5 px-4 font-semibold">Location</th>
                        <th className="py-2.5 px-4 font-semibold">Resume</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {visibleScorecards.map((item) => {
                        const fallbackContact = employeeContactByName.get(
                          item.candidateName.trim().toLowerCase()
                        );

                        let resolvedEmail = displayValue(item.email);
                        if (
                          resolvedEmail === 'Not provided' &&
                          fallbackContact
                        ) {
                          resolvedEmail = displayValue(fallbackContact.email);
                        }

                        let resolvedPhone = displayValue(item.phone);
                        if (
                          resolvedPhone === 'Not provided' &&
                          fallbackContact
                        ) {
                          resolvedPhone = displayValue(fallbackContact.phone);
                        }

                        const scoreDisplay =
                          typeof item.percentileScore === 'number'
                            ? `${item.percentileScore}%`
                            : 'Not provided';

                        const skillsDisplay =
                          item.assessedSkills.length > 0
                            ? item.assessedSkills.join(', ')
                            : 'Not provided';

                        const companyInfo = resolveCompanySubmission(
                          item.candidateName,
                          item.company,
                          employerLookup.employerByCompany,
                          employerLookup.employerByEmail,
                          employerLookup.requestByCandidate
                        );
                        const showSubmitterName =
                          companyInfo.submittedByName !== 'Not provided';
                        const showSubmitterEmail =
                          companyInfo.submittedByEmail !== 'Not provided';
                        const showBothNotProvided =
                          !showSubmitterName && !showSubmitterEmail;

                        return (
                          <tr key={item.id} className="hover:bg-slate-50/70">
                            <td className="py-3 px-4 align-top">
                              <p className="font-semibold text-[#0B3B8C] whitespace-nowrap">
                                {companyInfo.companyName}
                              </p>
                              {showSubmitterName && (
                                <p className="text-xs text-slate-700 mt-0.5">
                                  {companyInfo.submittedByName}
                                </p>
                              )}
                              {showSubmitterEmail && (
                                <p className="text-[11px] text-slate-500 break-all">
                                  {companyInfo.submittedByEmail}
                                </p>
                              )}
                              {showBothNotProvided && (
                                <p className="text-xs text-slate-400 mt-0.5">
                                  Not provided
                                </p>
                              )}
                            </td>
                            <td className="py-3 px-4 align-top">
                              <p className="font-medium text-slate-900 whitespace-nowrap">
                                {displayValue(item.candidateName)}
                              </p>
                              <p className="text-xs text-slate-600 break-all mt-0.5">
                                {resolvedEmail}
                              </p>
                              <p className="text-[11px] text-slate-500 whitespace-nowrap">
                                {resolvedPhone}
                              </p>
                            </td>
                            <td className="py-3 px-4 align-top">
                              <span className="inline-block px-2 py-0.5 rounded-full bg-[#EDF3FC] text-[#0B3B8C] border border-[#BFDBFE] text-[11px] font-medium whitespace-nowrap">
                                {displayValue(item.jobFamily)}
                              </span>
                              <p className="text-xs text-slate-600 mt-1">
                                {skillsDisplay}
                              </p>
                            </td>
                            <td className="py-3 px-4 font-semibold text-[#0B3B8C] whitespace-nowrap align-top">
                              {scoreDisplay}
                            </td>
                            <td className="py-3 px-4 text-slate-600 whitespace-nowrap align-top">
                              {displayValue(item.location)}
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap align-top">
                              {renderResumeDownloadButton(
                                item.id,
                                item.candidateName,
                                item.resumeId,
                                item.resumeFileName,
                                true
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {selectedJobFamily === 'All' &&
                  !hasActiveSearch &&
                  filteredScorecards.length > 6 && (
                    <div className="flex justify-center">
                      <button
                        type="button"
                        onClick={() => setShowAllCandidates((prev) => !prev)}
                        className="px-4 py-1.5 rounded-full bg-[#EDF3FC] hover:bg-[#DCE8FA] text-[#0B3B8C] text-xs font-semibold transition-colors cursor-pointer"
                      >
                        {showAllCandidates
                          ? 'Show less'
                          : `Show all ${filteredScorecards.length}`}
                      </button>
                    </div>
                  )}
              </>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}