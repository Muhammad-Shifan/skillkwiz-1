import React from 'react';
import type { Metadata } from 'next';
import Dashboard from '@/component/dashboard/Dashboard';

export const metadata: Metadata = {
  title: 'Dashboard | SkillKwiz',
  robots: {
    index: false,
    follow: false,
  },
};

export default function DashboardPage() {
  return <Dashboard />;
}
