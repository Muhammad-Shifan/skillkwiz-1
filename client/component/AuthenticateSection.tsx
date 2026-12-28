'use client';

import React, { useState, useEffect } from 'react';

export default function AuthenticateSection() {
  const [swap, setSwap] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setSwap((prev) => !prev);
    }, 3500);

    return () => clearInterval(timer);
  }, []);

  return (
    <section className="w-full bg-white py-20 px-6 overflow-hidden">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 items-center gap-12">
        
        <div className="relative h-[380px] sm:h-[420px] w-full max-w-[340px] mx-auto">
          <img
            src="/left1.png" 
            alt="Tech professional"
            className={`absolute w-[240px] sm:w-[270px] h-[300px] sm:h-[330px] object-cover rounded-xl border-4 border-white shadow-xl transition-all duration-700 ease-in-out ${
              !swap
                ? 'top-0 left-0 z-20 -rotate-6 scale-100 opacity-100'
                : 'top-10 left-12 z-10 rotate-6 scale-90 opacity-85'
            }`}
          />

          <img
            src="/left2.png" 
            alt="Developer coding"
            className={`absolute w-[240px] sm:w-[270px] h-[300px] sm:h-[330px] object-cover rounded-xl border-4 border-white shadow-xl transition-all duration-700 ease-in-out ${
              swap
                ? 'top-0 left-0 z-20 -rotate-6 scale-100 opacity-100'
                : 'top-10 left-12 z-10 rotate-6 scale-90 opacity-85'
            }`}
          />
        </div>

        <div className="text-center px-2">
          <h2 className="text-3xl sm:text-4xl font-bold text-[#143a68] leading-tight mb-5">
            Authenticate Skills,
            <br />
            Simplify Hiring
          </h2>
          <p className="text-gray-700 text-sm sm:text-base leading-relaxed max-w-md mx-auto">
            SkillKwiz ensures professionals are evaluated accurately in their
            chosen fields. Our secure testing centers provide authenticated skill
            assessments, giving you instant access to verified
            reports—eliminating the need for lengthy technical interviews.
          </p>
        </div>

        <div className="relative h-[380px] sm:h-[420px] w-full max-w-[340px] mx-auto">
          <img
            src="/right1.png" 
            alt="Office assessment"
            className={`absolute w-[240px] sm:w-[270px] h-[300px] sm:h-[330px] object-cover rounded-xl border-4 border-white shadow-xl transition-all duration-700 ease-in-out ${
              !swap
                ? 'top-0 right-0 z-20 rotate-6 scale-100 opacity-100'
                : 'top-10 right-12 z-10 -rotate-6 scale-90 opacity-85'
            }`}
          />

          <img
            src="/right2.png" 
            alt="Candidate working"
            className={`absolute w-[240px] sm:w-[270px] h-[300px] sm:h-[330px] object-cover rounded-xl border-4 border-white shadow-xl transition-all duration-700 ease-in-out ${
              swap
                ? 'top-0 right-0 z-20 rotate-6 scale-100 opacity-100'
                : 'top-10 right-12 z-10 -rotate-6 scale-90 opacity-85'
            }`}
          />
        </div>

      </div>
    </section>
  );
}