'use client';

import React, { useEffect, useState } from 'react';

const cards = [
  {
    id: 'vision',
    title: 'OUR VISION',
    gif: '/eye.gif',
    alt: 'Our Vision',
    desc: 'We envision a future where skill assessments empower companies to grow confidently by hiring and developing talent based on data, not guesswork.',
  },
  {
    id: 'mission',
    title: 'OUR MISSION',
    gif: '/mission.gif',
    alt: 'Our Mission',
    desc: 'Our mission is to deliver secure, unbiased, and accurate skill evaluations that help organizations identify and nurture top talent with speed and integrity.',
  },
  {
    id: 'purpose',
    title: 'OUR PURPOSE',
    gif: '/purpose.gif',
    alt: 'Our Purpose',
    desc: 'Our purpose is to bridge the gap between learning and hiring by giving professionals a trusted platform to prove their real-world capabilities.',
  },
];

export default function AboutCards() {
  const [activeCardIndex, setActiveCardIndex] = useState<number>(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(false);

  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsTabHidden(document.hidden);
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  useEffect(() => {
    if (isPaused || isTabHidden) return;
    const timer = setTimeout(() => {
      setActiveCardIndex((prev) => (prev + 1) % cards.length);
    }, 5000);
    return () => clearTimeout(timer);
  }, [activeCardIndex, isPaused, isTabHidden]);

  return (
    <section className="w-full py-10 px-6">
      <div className="max-w-[1230px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        {cards.map((card, idx) => {
          const isActive = activeCardIndex === idx;
          return (
            <div
              key={card.id}
              role="button"
              tabIndex={0}
              aria-expanded={isActive}
              onClick={() => setActiveCardIndex(idx)}
              onMouseEnter={() => {
                setIsPaused(true);
                setActiveCardIndex(idx);
              }}
              onMouseLeave={() => setIsPaused(false)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveCardIndex(idx);
                }
              }}
              className={`group relative overflow-hidden bg-white rounded-2xl px-6 sm:px-8 py-7 text-center border flex flex-col items-center justify-center h-[285px] sm:h-[295px] md:h-[310px] cursor-pointer transition-[transform,box-shadow,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                isActive
                  ? 'border-[#0B3B8C] shadow-xl'
                  : 'border-[#C8DAF5] hover:border-[#0B3B8C]/40 shadow-[0_4px_20px_rgba(11,59,140,0.08)] hover:shadow-md'
              }`}
            >
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 bg-gradient-to-br from-[#0B3B8C] to-[#061B44] transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                  isActive ? 'opacity-100' : 'opacity-0'
                }`}
              />

              <div className="relative z-10 flex flex-col items-center w-full">
                <div
                  className={`w-20 h-20 rounded-full bg-white border border-[#C8DAF5] shadow-sm flex items-center justify-center overflow-hidden mb-4 flex-shrink-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                    isActive ? 'scale-105 shadow-md' : 'group-hover:scale-105'
                  }`}
                >
                  <img
                    src={card.gif}
                    alt={card.alt}
                    className="w-12 h-12 object-contain"
                  />
                </div>

                <h2
                  className={`text-sm sm:text-base font-bold tracking-wide transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                    isActive ? 'text-white' : 'text-black'
                  }`}
                >
                  {card.title}
                </h2>

                <div
                  aria-hidden={isActive}
                  className={`grid transition-[grid-template-rows,opacity,transform,margin] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                    isActive
                      ? 'grid-rows-[0fr] opacity-0 -translate-y-1 mt-0 pointer-events-none'
                      : 'grid-rows-[1fr] opacity-100 translate-y-0 mt-2'
                  }`}
                >
                  <div className="overflow-hidden">
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#0B3B8C]/80 group-hover:text-[#0B3B8C] transition-colors duration-200">
                      <span>Read more</span>
                      <svg
                        className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-y-0.5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </span>
                  </div>
                </div>

                <div
                  className={`grid transition-[grid-template-rows,opacity,transform,margin] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                    isActive
                      ? 'grid-rows-[1fr] opacity-100 translate-y-0 mt-3'
                      : 'grid-rows-[0fr] opacity-0 translate-y-2 mt-0 pointer-events-none'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="text-xs sm:text-[13px] leading-relaxed text-blue-100/95">
                      {card.desc}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
