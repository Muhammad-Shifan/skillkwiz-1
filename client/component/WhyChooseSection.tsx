'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

const features = [
  {
    gif: '/books.gif',
    title: 'Skill Library',
    desc: 'Access our extensive library of skill assessments covering technical, professional, and soft skills for comprehensive candidate evaluation.',
  },
  {
    gif: '/guard.gif',
    title: 'Secure Testing',
    desc: 'Our testing is done in secure content-aware environments. Candidates are authenticated through multiple identification layers including biometric verification such as facial recognition, security numbers, which are then periodically validated throughout the test.',
  },
  {
    gif: '/dollar.gif',
    title: 'Flexible Pricing',
    desc: 'Our pricing model is designed to scale with your needs. Pay only for what you use with our credit-based system. Larger organizations can benefit from our Enterprise plan with unlimited testing and custom features.',
  },
];

export default function WhyChooseSection() {
  const [activeIndex, setActiveIndex] = useState(0);

  // 2.5 seconds-ku oru murai next box-ku automatic-a highlight maarum
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % features.length);
    }, 2500);

    return () => clearInterval(timer);
  }, []);

  return (
    <section className="relative w-full py-20 px-6 overflow-hidden bg-[#0a234e]">
      <img
        src="/why_choose_banner_2.png"
        alt=""
        className="absolute top-0 left-0 w-full h-1/2 object-cover object-center pointer-events-none"
      />

      <img
        src="/why_choose_banner_2.png"
        alt=""
        className="absolute bottom-0 left-0 w-full h-1/2 object-cover object-center rotate-180 pointer-events-none"
      />

      <div className="absolute inset-0 bg-[#0c2d64]/40 pointer-events-none" />

      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[360px] h-[360px] sm:w-[460px] sm:h-[460px] pointer-events-none opacity-60">
        <img
          src="/home_globe.gif"
          alt="Global network"
          className="w-full h-full object-contain mix-blend-screen"
        />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4">
            Why Choose Skill<span className="text-[#F73C5C]">Kwiz</span> ?
          </h2>
          <p className="text-white/90 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            Discover our unique value propositions designed to enhance your recruitment strategy.
            Experience the difference SkillKwiz can make in your organization.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {features.map((item, idx) => {
            const isActive = activeIndex === idx;

            return (
              <div
                key={idx}
                className={`bg-white rounded-xl p-8 text-center transition-all duration-500 ease-in-out flex flex-col items-center border-2 ${
                  isActive
                    ? 'border-[#f5cc42] -translate-y-2 scale-[1.03] shadow-2xl'
                    : 'border-transparent translate-y-0 scale-100 shadow-lg'
                }`}
              >
                <div className="w-20 h-20 rounded-full bg-[#EDF3FC] border border-[#C8DAF5] flex items-center justify-center mb-6 overflow-hidden">
                  <img
                    src={item.gif}
                    alt={item.title}
                    className="w-12 h-12 object-contain"
                  />
                </div>

                <h3 className="text-xl font-bold text-black mb-3">
                  {item.title}
                </h3>

                <p className="text-gray-600 text-xs sm:text-sm leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>

        <div className="text-center mt-14">
          <h3 className="text-2xl sm:text-3xl font-bold text-white mb-3">
            Join the Talent Revolution
          </h3>
          <p className="text-white/90 text-xs sm:text-sm max-w-xl mx-auto mb-6 leading-relaxed">
            Take the first step towards transforming your hiring process. Make selections in line with our tried and tested platform.
          </p>
          <Link
            href="/services"
            className="inline-block bg-[#F73C5C] text-white font-semibold text-sm px-8 py-3 rounded-md shadow-md transition-transform duration-200 ease-out hover:scale-[1.03]"
          >
            Get Started
          </Link>
        </div>
      </div>
    </section>
  );
}