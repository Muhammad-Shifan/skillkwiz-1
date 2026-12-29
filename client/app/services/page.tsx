import React from 'react';
import type { Metadata } from 'next';
import ServicesContent from '@/component/ServicesContent';
import Footer from '@/component/Footer';

export const metadata: Metadata = {
  title: 'Services',
  description:
    'Access SkillKwiz login, candidate registration, skill assessment scheduling, and employer dashboards.',
};

export default function ServicesPage() {
    return (
        <div className="min-h-screen flex flex-col bg-[#F6F9FE]">
            <ServicesContent />
            <Footer />
        </div>
    );
}