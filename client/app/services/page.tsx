import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import ServicesContent from '@/component/ServicesContent';
import Footer from '@/component/Footer';
import type { UserRole } from '@/component/services/types';

export const metadata: Metadata = {
  title: 'Services',
  description:
    'Access SkillKwiz login, candidate registration, skill assessment scheduling, and employer dashboards.',
};

async function ServicesContentWithParams({
  searchParams,
}: {
  searchParams: Promise<{ view?: string; role?: string }>;
}) {
  const resolvedParams = await searchParams;

  let initialView: 'forgot-password' | undefined;
  if (resolvedParams.view === 'forgot-password') {
    initialView = 'forgot-password';
  }

  let initialRole: UserRole | undefined;
  if (resolvedParams.role === 'employer') {
    initialRole = 'employer';
  } else if (resolvedParams.role === 'employee') {
    initialRole = 'employee';
  }

  return (
    <ServicesContent initialView={initialView} initialRole={initialRole} />
  );
}

export default function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string; role?: string }>;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F6F9FE]">
      <Suspense fallback={<div className="min-h-[calc(100vh-96px)] bg-[#F6F9FE]" />}>
        <ServicesContentWithParams searchParams={searchParams} />
      </Suspense>
      <Footer />
    </div>
  );
}
