'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

const slides = [
  {
    img: '/banner1.webp',
    badge: 'Verified Competencies, Trusted Results',
    title: 'Skill Assessment',
    desc: 'Evaluate your knowledge with our comprehensive skill tests in secure, authenticated environments.',
    btnText: 'Get Started',
    btnLink: '/services',
  },
  {
    img: '/banner2.webp',
    badge: 'Precision Built by Industry Experts',
    title: 'Quiz Excellence',
    desc: 'Interactive assessments designed by domain experts to measure real-world technical and professional readiness.',
    btnText: 'Explore Services',
    btnLink: '/services',
  },
  {
    img: '/banner3.webp',
    badge: 'Assessments in Secure Centers',
    title: 'Learning Journey',
    desc: 'Continuous improvement through authenticated evaluations and detailed, actionable feedback.',
    btnText: 'Learn More',
    btnLink: '/about',
  },
  {
    img: '/banner4.webp',
    badge: 'Connect Verified Skills with Top Talent',
    title: 'Hiring Simplified',
    desc: 'Eliminate lengthy technical interviews with instant access to verified skill assessment reports.',
    btnText: 'Get Started',
    btnLink: '/services',
  },
];

// Clone last slide before first, and first slide after last for seamless infinite loop
const trackSlides = [slides[slides.length - 1], ...slides, slides[0]];

export default function HeroBanner() {
  const [trackIndex, setTrackIndex] = useState(1);
  const [isSnapping, setIsSnapping] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(false);

  const realIndex =
    trackIndex === 0
      ? slides.length - 1
      : trackIndex === slides.length + 1
      ? 0
      : trackIndex - 1;

  // Pre-decode all unique slide images on mount
  useEffect(() => {
    slides.forEach((slide) => {
      const preloader = new window.Image();
      preloader.src = slide.img;
      preloader.decode().catch(() => {});
    });
  }, []);

  // Pause auto-play when browser tab is hidden
  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsTabHidden(document.hidden);
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () =>
      document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  // Re-enable CSS transition on the frame after an instant clone-to-real snap
  useEffect(() => {
    if (!isSnapping) return;
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        setIsSnapping(false);
      });
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [isSnapping]);

  const handleNext = () => {
    setIsSnapping(false);
    setTrackIndex((prev) => {
      if (prev >= slides.length + 1) return 1;
      return prev + 1;
    });
  };

  const handlePrev = () => {
    setIsSnapping(false);
    setTrackIndex((prev) => {
      if (prev <= 0) return slides.length;
      return prev - 1;
    });
  };

  const handleDotClick = (dotIndex: number) => {
    setIsSnapping(false);
    setTrackIndex(dotIndex + 1);
  };

  const handleTrackTransitionEnd = (e: React.TransitionEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    if (trackIndex === 0) {
      setIsSnapping(true);
      setTrackIndex(slides.length);
    } else if (trackIndex === slides.length + 1) {
      setIsSnapping(true);
      setTrackIndex(1);
    }
  };

  // Auto-play timer (5000ms), resets on any manual click or pause state change
  useEffect(() => {
    if (isPaused || isTabHidden) return;

    const timer = setTimeout(() => {
      setIsSnapping(false);
      setTrackIndex((prev) => (prev >= slides.length + 1 ? 1 : prev + 1));
    }, 5000);

    return () => clearTimeout(timer);
  }, [trackIndex, isPaused, isTabHidden]);

  return (
    <section
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative w-full h-[500px] md:h-[560px] overflow-hidden bg-[#1d3557]"
    >
      {/* Horizontal GPU-Composited Sliding Track */}
      <div
        onTransitionEnd={handleTrackTransitionEnd}
        className={`flex w-full h-full will-change-transform transform-gpu [backface-visibility:hidden] ${
          isSnapping
            ? 'transition-none duration-0'
            : 'transition-transform duration-[550ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:duration-0'
        }`}
        style={{ transform: `translate3d(-${trackIndex * 100}%, 0, 0)` }}
      >
        {trackSlides.map((slide, i) => {
          const isRealActive = i === trackIndex;
          return (
            <div
              key={`${slide.img}-${i}`}
              aria-hidden={!isRealActive}
              className="relative w-full h-full shrink-0"
            >
              {/* Background Image */}
              <Image
                src={slide.img}
                alt={slide.title}
                fill
                priority={i === 1}
                loading="eager"
                decoding="async"
                sizes="100vw"
                quality={80}
                className="object-cover object-center"
              />

              {/* Cool Slate-Blue Multiply Tint */}
              <div className="absolute inset-0 bg-[#3a5a82]/50 mix-blend-multiply pointer-events-none" />

              {/* Directional Left-to-Right Blue/Slate Gradient Overlay */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(29, 53, 87, 0.80) 0%, rgba(69, 102, 138, 0.56) 55%, rgba(90, 122, 156, 0.28) 100%)',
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
                  tabIndex={isRealActive ? 0 : -1}
                  className="bg-[#f04766] hover:bg-[#d93654] text-white font-semibold px-8 py-3 rounded-full transition-colors"
                >
                  {slide.btnText}
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* Left Arrow */}
      <button
        type="button"
        onClick={handlePrev}
        aria-label="Previous slide"
        className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 hover:bg-white text-gray-800 rounded-full flex items-center justify-center shadow-md cursor-pointer transition z-10"
      >
        &#10094;
      </button>

      {/* Right Arrow */}
      <button
        type="button"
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
            className={`h-2.5 rounded-full transition-[width,background-color] duration-200 cursor-pointer ${
              realIndex === dotIndex
                ? 'w-8 bg-[#f04766]'
                : 'w-2.5 bg-white/70 hover:bg-white'
            }`}
          />
        ))}
      </div>
    </section>
  );
}
