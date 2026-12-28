'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';

const slides = [
  {
    img: '/banner1.jpg', // public folder image name podunga
    badge: 'Verified Competencies, Trusted Results',
    title: 'Skill Assessment',
    desc: 'Evaluate your knowledge with our comprehensive skill tests in secure, authenticated environments.',
    btnText: 'Get Started',
    btnLink: '/services',
  },
  {
    img: '/banner2.jpg',
    badge: 'Precision Built by Industry Experts',
    title: 'Quiz Excellence',
    desc: 'Interactive assessments designed by domain experts to measure real-world technical and professional readiness.',
    btnText: 'Explore Services',
    btnLink: '/services',
  },
  {
    img: '/banner3.jpg',
    badge: 'Assessments in Secure Centers',
    title: 'Learning Journey',
    desc: 'Continuous improvement through authenticated evaluations and detailed, actionable feedback.',
    btnText: 'Learn More',
    btnLink: '/about',
  },
  {
    img: '/banner4.jpg',
    badge: 'Connect Verified Skills with Top Talent',
    title: 'Hiring Simplified',
    desc: 'Eliminate lengthy technical interviews with instant access to verified skill assessment reports.',
    btnText: 'Get Started',
    btnLink: '/services',
  },
];

export default function HeroBanner() {
  const [index, setIndex] = useState(0);
  const [transitionType, setTransitionType] = useState<'auto' | 'manual'>('auto');
  const [isPaused, setIsPaused] = useState(false);

  const handleNext = () => {
    setTransitionType('manual');
    setIndex((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
  };

  const handlePrev = () => {
    setTransitionType('manual');
    setIndex((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  const handleDotClick = (dotIndex: number) => {
    setTransitionType('manual');
    setIndex(dotIndex);
  };

  useEffect(() => {
    if (isPaused) return;

    const timer = setTimeout(() => {
      setTransitionType('auto');
      setIndex((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
    }, 5000);

    return () => clearTimeout(timer);
  }, [index, isPaused]);

  return (
    <section
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative w-full h-[500px] md:h-[560px] overflow-hidden bg-[#1d3557]"
    >
      {/* Smooth Sliding Track */}
      <div
        className={`flex w-full h-full will-change-transform ${
          transitionType === 'manual'
            ? 'transition-none duration-0'
            : 'transition-transform duration-700 ease-in-out'
        }`}
        style={{ transform: `translate3d(-${index * 100}%, 0, 0)` }}
      >
        {slides.map((slide, i) => (
          <div key={slide.img} className="relative w-full h-full flex-shrink-0">
            {/* Background Image with Next.js optimization and cool-blue color grading */}
            <Image
              src={slide.img}
              alt={slide.title}
              fill
              priority={i === 0}
              loading="eager"
              decoding="async"
              sizes="100vw"
              quality={80}
              className="object-cover object-center brightness-[0.88] contrast-[1.08] saturate-[1.12]"
            />

            {/* Cool Slate-Blue Multiply Tint */}
            <div className="absolute inset-0 bg-[#3a5a82]/45 mix-blend-multiply pointer-events-none" />

            {/* Directional Left-to-Right Blue/Slate Gradient Overlay */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(90deg, rgba(29, 53, 87, 0.78) 0%, rgba(69, 102, 138, 0.55) 55%, rgba(90, 122, 156, 0.25) 100%)',
              }}
            />

            {/* Content */}
            <div className="absolute inset-0 max-w-7xl mx-auto px-16 md:px-20 flex flex-col justify-center items-start">
              {/* Yellow Badge */}
              <span className="bg-[#f5cc42] text-gray-900 text-xs md:text-sm font-semibold px-4 py-1 rounded-full mb-4">
                {slide.badge}
              </span>

              {/* Title with White-to-Yellow Gradient Effect at the end */}
              <h1 className="text-3xl sm:text-4xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-white via-white to-[#f5cc42] bg-clip-text text-transparent pb-1">
                {slide.title}
              </h1>

              {/* Description */}
              <p className="text-white/90 text-base md:text-lg max-w-lg mb-8 leading-relaxed">
                {slide.desc}
              </p>

              {/* Action Button */}
              <Link
                href={slide.btnLink}
                className="bg-[#f04766] hover:bg-[#d93654] text-white font-semibold px-8 py-3 rounded-full transition-colors"
              >
                {slide.btnText}
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Left Arrow */}
      <button
        onClick={handlePrev}
        aria-label="Previous slide"
        className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 hover:bg-white text-gray-800 rounded-full flex items-center justify-center shadow-md cursor-pointer transition z-10"
      >
        &#10094;
      </button>

      {/* Right Arrow */}
      <button
        onClick={handleNext}
        aria-label="Next slide"
        className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 hover:bg-white text-gray-800 rounded-full flex items-center justify-center shadow-md cursor-pointer transition z-10"
      >
        &#10095;
      </button>

      {/* Indicator Dots */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 z-10">
        {slides.map((_, dotIndex) => (
          <button
            key={dotIndex}
            type="button"
            onClick={() => handleDotClick(dotIndex)}
            aria-label={`Go to slide ${dotIndex + 1}`}
            className={`h-2.5 rounded-full transition-[width,background-color] duration-150 cursor-pointer ${
              index === dotIndex
                ? 'w-8 bg-[#f04766]'
                : 'w-2.5 bg-white/70 hover:bg-white'
            }`}
          />
        ))}
      </div>
    </section>
  );
}