import React from 'react';
import type { Metadata } from 'next';
import ContactForm from '@/component/ContactForm';
import Footer from '@/component/Footer';

export const metadata: Metadata = {
  title: 'Contact Us | SkillKwiz',
  description:
    'Get in touch with SkillKwiz for authenticated skill assessments and enterprise hiring solutions.',
};

export default function ContactPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F6F9FE]">
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="text-center text-black mb-10">
          <h1 className="text-3xl sm:text-4xl font-bold mb-3">Contact Us</h1>
          <p className="text-sm sm:text-base text-[#475569] max-w-xl mx-auto">
            Have questions about SkillKwiz assessments or enterprise plans? Reach
            out to our team.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          <div className="rounded-2xl bg-white border border-[#C8DAF5] p-6 sm:p-8 shadow-lg text-black space-y-5">
            <h2 className="text-xl font-bold text-black">SkillKwiz Office</h2>
            <div className="space-y-3 text-sm text-[#475569]">
              <p>
                <span className="font-semibold block text-black">Address</span>
                5th Block, Jayanagar, Bangalore 560041
              </p>
              <p>
                <span className="font-semibold block text-black">Email</span>
                <a href="mailto:info@skillkwiz.com" className="text-[#0B3B8C] hover:text-[#1565C0] hover:underline transition-colors">
                  info@skillkwiz.com
                </a>
              </p>
              <p>
                <span className="font-semibold block text-black">Phone</span>
                <a href="tel:+919740377330" className="text-[#0B3B8C] hover:text-[#1565C0] hover:underline transition-colors">
                  +91-9740377330
                </a>
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-[#C8DAF5] p-6 sm:p-8 shadow-lg text-black">
            <h2 className="text-xl font-bold text-black mb-5">Send a Message</h2>
            <ContactForm />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
