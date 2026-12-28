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
    <div className="min-h-screen flex flex-col bg-[#050f2c]">
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="text-center text-white mb-10">
          <h1 className="text-3xl sm:text-4xl font-bold mb-3">Contact Us</h1>
          <p className="text-sm sm:text-base text-white/80 max-w-xl mx-auto">
            Have questions about SkillKwiz assessments or enterprise plans? Reach
            out to our team.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          <div className="rounded-lg bg-gradient-to-br from-[#374672] via-[#536084] to-[#878ea4] p-6 sm:p-8 shadow-2xl text-white space-y-5">
            <h2 className="text-xl font-bold">SkillKwiz Office</h2>
            <div className="space-y-3 text-sm text-white/90">
              <p>
                <span className="font-semibold block text-white">Address</span>
                5th Block, Jayanagar, Bangalore 560041
              </p>
              <p>
                <span className="font-semibold block text-white">Email</span>
                <a href="mailto:info@skillkwiz.com" className="hover:underline">
                  info@skillkwiz.com
                </a>
              </p>
              <p>
                <span className="font-semibold block text-white">Phone</span>
                <a href="tel:+919740377330" className="hover:underline">
                  +91-9740377330
                </a>
              </p>
            </div>
          </div>

          <div className="rounded-lg bg-gradient-to-br from-[#374672] via-[#536084] to-[#878ea4] p-6 sm:p-8 shadow-2xl text-white">
            <h2 className="text-xl font-bold mb-5">Send a Message</h2>
            <ContactForm />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
