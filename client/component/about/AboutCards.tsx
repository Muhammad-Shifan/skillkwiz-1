'use client';

import React, { useState } from 'react';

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
  const [activeCardIndex, setActiveCardIndex] = useState<number | null>(null);

  const toggleCard = (idx: number) => {
    setActiveCardIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <section className="w-full py-10 px-6">
      <div className="max-w-[1230px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        {cards.map((card, idx) => {
          const isOpen = activeCardIndex === idx;
          return (
            <div
              key={card.id}
              role="button"
              tabIndex={0}
              aria-expanded={isOpen}
              onClick={() => toggleCard(idx)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  toggleCard(idx);
                }
              }}
              className={`group rounded-lg px-6 sm:px-8 py-8 text-center border transition-all duration-500 ease-in-out flex flex-col items-center justify-center min-h-[230px] cursor-pointer ${
                isOpen
                  ? 'bg-gradient-to-br from-[#0B3B8C] to-[#072459] border-[#0B3B8C] shadow-xl'
                  : 'bg-white border-[#C8DAF5] hover:border-[#0B3B8C]/40 hover:bg-gradient-to-br hover:from-[#0B3B8C] hover:to-[#072459] shadow-[0_4px_20px_rgba(11,59,140,0.08)] hover:shadow-xl'
              }`}
            >
              <div
                className={`w-20 h-20 rounded-full bg-white border border-[#C8DAF5] shadow-sm flex items-center justify-center overflow-hidden mb-4 transition-transform duration-500 ${
                  isOpen ? 'scale-105' : 'group-hover:scale-105'
                }`}
              >
                <img
                  src={card.gif}
                  alt={card.alt}
                  className="w-12 h-12 object-contain"
                />
              </div>

              <h2
                className={`text-sm sm:text-base font-bold tracking-wide transition-colors duration-500 ${
                  isOpen ? 'text-white' : 'text-black group-hover:text-white'
                }`}
              >
                {card.title}
              </h2>

              <div
                className={`overflow-hidden transition-all duration-500 ease-in-out ${
                  isOpen
                    ? 'max-h-48 opacity-100 mt-4'
                    : 'max-h-0 opacity-0 group-hover:max-h-48 group-hover:opacity-100 group-hover:mt-4'
                }`}
              >
                <p className="text-xs sm:text-[13px] text-white/95 leading-relaxed">
                  {card.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
