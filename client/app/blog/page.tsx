import React from 'react';
import type { Metadata } from 'next';
import BlogContent from '@/component/blog/BlogContent';
import Footer from '@/component/Footer';

export const metadata: Metadata = {
  title: 'Blog | SkillKwiz',
  description:
    'Mastering Knowledge & Growth — insights on upskilling, gamified learning, career trends, and skill assessments from SkillKwiz.',
};

export default function BlogPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F6F9FE]">
      <BlogContent />
      <Footer />
    </div>
  );
}
