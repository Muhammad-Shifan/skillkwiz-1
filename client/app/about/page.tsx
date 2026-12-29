import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import AboutCards from '@/component/about/AboutCards';
import AboutVideoPlayer from '@/component/about/AboutVideoPlayer';
import Footer from '@/component/Footer';

export const metadata: Metadata = {
  title: 'About Us | SkillKwiz',
  description:
    'Learn about SkillKwiz—our vision, mission, purpose, and commitment to secure, data-driven skill assessments.',
};

export default function AboutPage() {
  return (
    <main className="w-full bg-white text-[#1E293B]">
      <style>{`
        @keyframes floatCenter {
          0%, 100% {
            transform: translateY(6px);
          }
          50% {
            transform: translateY(-6px);
          }
        }
        .animate-float-center {
          animation: floatCenter 5s ease-in-out infinite;
          will-change: transform;
        }
      `}</style>

      <section className="relative w-full h-[500px] md:h-[560px] overflow-hidden flex items-center justify-center bg-slate-950">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover opacity-100"
        >
          <source src="/topvideo.mp4" type="video/mp4" />
        </video>

        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center text-white flex flex-col items-center">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-wide uppercase mb-3 drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)]">
            ELEVATE YOUR BUSINESS
          </h1>
          <p className="text-xs sm:text-sm md:text-[15px] text-white/95 leading-relaxed max-w-3xl mb-6 drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)]">
            Skill Assessments Done With The Utmost Knowledge, Integrity, Trust,
            Respect And Security. Our Objective Is To Provide You With Accurate
            Insights Into The Skill Levels Of Your Current And Prospective
            Workforce.
          </p>
          <Link
            href="/services"
            className="bg-[#F73C5C] text-white font-semibold text-sm px-8 py-2.5 rounded-md transition-transform duration-200 ease-out hover:scale-[1.03] shadow-md"
          >
            Sign Up
          </Link>
        </div>
      </section>

      <AboutCards />

      <section className="w-full py-12 sm:py-16 px-6 bg-white">
        <div className="max-w-[1090px] mx-auto flex flex-col md:flex-row items-center justify-between gap-10 lg:gap-16">
          <div className="flex flex-col items-start text-left md:flex-1 max-w-[550px]">
            <h2 className="text-[32px] sm:text-[38px] lg:text-[42px] font-bold tracking-tight leading-tight text-black mb-5">
              Who We Are ?
            </h2>
            <p className="text-[15px] sm:text-[16px] text-[#1E293B] leading-[1.6] mb-6">
              We are your partner in skill assessment. Our expertise lies in
              assessing skill levels in people and quantifying them...
            </p>
            <p className="text-[13px] sm:text-[14px] italic text-[#1E293B] leading-relaxed mb-4">
              &quot;SkillKwiz has a single purpose and that is to create
              stakeholder value...&quot;
            </p>
            <div className="text-[13px] sm:text-[14px] font-medium text-[#1E293B] leading-[1.4]">
              <b>
                <p>-Venugopal B A</p>
                <p>CEO, SkillKwiz</p>
              </b>
            </div>
          </div>

          <div className="flex-shrink-0 flex items-center justify-center gap-2.5 sm:gap-4 py-4">
            <div className="w-[88px] sm:w-[95px] md:w-[105px] lg:w-[134px] h-[230px] sm:h-[250px] md:h-[280px] lg:h-[350px] rounded-2xl overflow-hidden bg-gray-100 animate-float-same">
              <img
                src="/team1.png"
                alt="SkillKwiz team 1"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="w-[88px] sm:w-[95px] md:w-[105px] lg:w-[134px] h-[260px] sm:h-[285px] md:h-[320px] lg:h-[395px] rounded-2xl overflow-hidden bg-gray-100 animate-float-center">
              <img
                src="/team2.png"
                alt="SkillKwiz team 2"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="w-[88px] sm:w-[95px] md:w-[105px] lg:w-[134px] h-[230px] sm:h-[250px] md:h-[280px] lg:h-[350px] rounded-2xl overflow-hidden bg-gray-100 animate-float-same">
              <img
                src="/team3.png"
                alt="SkillKwiz team 3"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="w-full pt-10 pb-14 px-6 bg-white">
        <div className="max-w-[1090px] mx-auto flex flex-col md:flex-row items-start gap-8 lg:gap-10">
          <div className="w-full max-w-[360px] md:w-[340px] lg:w-[360px] mx-auto md:mx-0 flex-shrink-0 bg-[#F73C5C] px-6 pt-6 pb-5 flex flex-col items-center">
            <div className="w-full aspect-[1/0.9] overflow-hidden bg-gray-200">
              <img
                src="/venugopal.png"
                alt="Venugopal B A - CEO, SkillKwiz"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <p className="text-white font-bold text-base sm:text-lg tracking-wide mt-5 text-center">
              CEO
            </p>
          </div>

          <div className="flex-1 md:pt-5 text-left text-[#1E293B] text-[15px] sm:text-[16px] leading-[1.6] space-y-5">
            <p>
              Venugopal B A, a veteran leader in the IT industry with experience
              spanning 24 years in senior leadership roles, has chosen to take on
              the mantle of leading SkillKwiz. His understanding of one of the key
              challenges faced by the services sector gave birth to the vision that
              is SkillKwiz today.
            </p>
            <p>
              With a rich background in the technology industry, he aims to
              establish SkillKwiz as an AI first and foremost company. He is poised
              to take SkillKwiz to its next level of growth by turning it into a
              company that is shaped entirely by the market it serves.
            </p>
          </div>
        </div>
      </section>

      <AboutVideoPlayer />

      <Footer />
    </main>
  );
}
