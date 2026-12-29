'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';

const slides = [
  {
    img: '/banner4.webp',
    title: 'Skill Assessment',
    imgClass: 'object-cover object-center',
  },
  {
    img: '/banner2.webp',
    title: 'Quiz Excellence',
    imgClass: 'object-cover object-bottom',
  },
  {
    img: '/banner3-mobile.webp',
    desktopImg: '/banner3.webp',
    title: 'Learning Journey',
    imgClass: 'object-cover object-[center_22%]',
  },
  {
    img: '/banner1.webp',
    title: 'Hiring Simplified',
    imgClass: 'object-contain object-center py-2 sm:py-3',
  },
];

// Clone last slide before first, and first slide after last for seamless infinite loop
const trackSlides = [slides[slides.length - 1], ...slides, slides[0]];

export default function HeroBanner() {
  const [trackIndex, setTrackIndex] = useState(1);
  const [isSnapping, setIsSnapping] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(false);
  const [interactionTick, setInteractionTick] = useState(0);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const trackIndexRef = useRef(1);
  const autoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const safetySnapRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const touchDeltaRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const realIndex =
    trackIndex === 0
      ? slides.length - 1
      : trackIndex === slides.length + 1
      ? 0
      : trackIndex - 1;

  const clearPendingTimers = () => {
    if (autoTimerRef.current) {
      clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }
    if (safetySnapRef.current) {
      clearTimeout(safetySnapRef.current);
      safetySnapRef.current = null;
    }
  };

  // Synchronously snap the track DOM node to a real index without transition
  const syncSnapTrackDom = (targetRealTrackIndex: number) => {
    const el = trackRef.current;
    if (el) {
      el.style.transition = 'none';
      el.style.transform = `translate3d(-${targetRealTrackIndex * 100}%, 0, 0)`;
      void el.offsetWidth;
      el.style.transition = '';
      el.style.transform = '';
    }
    trackIndexRef.current = targetRealTrackIndex;
  };

  // Pre-decode all unique slide images on mount
  useEffect(() => {
    slides.forEach((slide) => {
      const preloader = new window.Image();
      preloader.src = slide.img;
      preloader.decode().catch(() => {});
      if (slide.desktopImg) {
        const desktopPreloader = new window.Image();
        desktopPreloader.src = slide.desktopImg;
        desktopPreloader.decode().catch(() => {});
      }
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

  // Re-enable CSS transition on the frame after a passive clone-to-real snap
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

  const moveNext = (isManual: boolean) => {
    clearPendingTimers();
    if (isManual) {
      setInteractionTick((t) => t + 1);
    }

    if (trackIndexRef.current >= slides.length + 1) {
      syncSnapTrackDom(1);
    }

    const next = trackIndexRef.current + 1;
    trackIndexRef.current = next;
    setIsSnapping(false);
    setTrackIndex(next);
  };

  const movePrev = () => {
    clearPendingTimers();
    setInteractionTick((t) => t + 1);

    if (trackIndexRef.current <= 0) {
      syncSnapTrackDom(slides.length);
    }

    const prev = trackIndexRef.current - 1;
    trackIndexRef.current = prev;
    setIsSnapping(false);
    setTrackIndex(prev);
  };

  const handleDotClick = (dotIndex: number) => {
    clearPendingTimers();
    setInteractionTick((t) => t + 1);

    if (trackIndexRef.current === 0) {
      syncSnapTrackDom(slides.length);
    } else if (trackIndexRef.current === slides.length + 1) {
      syncSnapTrackDom(1);
    }

    const target = dotIndex + 1;
    trackIndexRef.current = target;
    setIsSnapping(false);
    setTrackIndex(target);
  };

  const normalizeIfClone = () => {
    if (trackIndexRef.current === 0) {
      trackIndexRef.current = slides.length;
      setIsSnapping(true);
      setTrackIndex(slides.length);
    } else if (trackIndexRef.current === slides.length + 1) {
      trackIndexRef.current = 1;
      setIsSnapping(true);
      setTrackIndex(1);
    }
  };

  const handleTrackTransitionEnd = (e: React.TransitionEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    if (safetySnapRef.current) {
      clearTimeout(safetySnapRef.current);
      safetySnapRef.current = null;
    }
    normalizeIfClone();
  };

  // Fallback normalization if resting on a clone when reduced-motion skips transitionend
  useEffect(() => {
    if (trackIndex !== 0 && trackIndex !== slides.length + 1) return;
    safetySnapRef.current = setTimeout(() => {
      normalizeIfClone();
    }, 380);
    return () => {
      if (safetySnapRef.current) {
        clearTimeout(safetySnapRef.current);
        safetySnapRef.current = null;
      }
    };
  }, [trackIndex]);

  // Auto-play timer (4500ms), resets immediately on any manual interaction or pause state
  useEffect(() => {
    if (isPaused || isTabHidden) return;

    autoTimerRef.current = setTimeout(() => {
      moveNext(false);
    }, 4500);

    return () => {
      if (autoTimerRef.current) {
        clearTimeout(autoTimerRef.current);
        autoTimerRef.current = null;
      }
    };
  }, [trackIndex, isPaused, isTabHidden, interactionTick]);

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    setIsPaused(true);
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
    touchDeltaRef.current = { x: 0, y: 0 };
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLElement>) => {
    if (!touchStartRef.current) return;
    const touch = e.touches[0];
    if (!touch) return;
    touchDeltaRef.current = {
      x: touch.clientX - touchStartRef.current.x,
      y: touch.clientY - touchStartRef.current.y,
    };
  };

  const handleTouchEnd = () => {
    setIsPaused(false);
    if (!touchStartRef.current) return;
    const { x, y } = touchDeltaRef.current;
    touchStartRef.current = null;
    touchDeltaRef.current = { x: 0, y: 0 };

    if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(y)) {
      if (x < 0) {
        moveNext(true);
      } else {
        movePrev();
      }
    }
  };

  return (
    <section
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="relative w-full h-[500px] md:h-[560px] overflow-hidden bg-white box-border border-t border-b border-slate-200 shadow-[0_6px_20px_-6px_rgba(15,23,42,0.10)] touch-pan-y"
    >
      {/* Horizontal GPU-Composited Sliding Track */}
      <div
        ref={trackRef}
        onTransitionEnd={handleTrackTransitionEnd}
        className={`flex w-full h-full will-change-transform transform-gpu [backface-visibility:hidden] ${
          isSnapping
            ? 'transition-none duration-0'
            : 'transition-transform duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:duration-0'
        }`}
        style={{ transform: `translate3d(-${trackIndex * 100}%, 0, 0)` }}
      >
        {trackSlides.map((slide, i) => {
          const isRealActive = i === trackIndex;
          return (
            <div
              key={`${slide.img}-${i}`}
              aria-hidden={!isRealActive}
              className="relative w-full h-full shrink-0 overflow-hidden bg-white [backface-visibility:hidden]"
            >
              {/* Slide Background Image (Zero Overlay) */}
              {slide.desktopImg ? (
                <>
                  <Image
                    src={slide.img}
                    alt={slide.title}
                    fill
                    priority={i === 1}
                    loading="eager"
                    decoding="async"
                    sizes="100vw"
                    quality={80}
                    className={`${slide.imgClass} md:hidden`}
                  />
                  <div className="hidden md:block absolute inset-0 bg-white">
                    <div className="relative w-full h-full md:[mask-image:linear-gradient(to_right,transparent_0%,black_5%,black_95%,transparent_100%)]">
                      <Image
                        src={slide.desktopImg}
                        alt={slide.title}
                        fill
                        loading="eager"
                        decoding="async"
                        sizes="100vw"
                        quality={84}
                        className="object-cover object-center"
                      />
                    </div>
                  </div>
                </>
              ) : (
                <Image
                  src={slide.img}
                  alt={slide.title}
                  fill
                  priority={i === 1}
                  loading="eager"
                  decoding="async"
                  sizes="100vw"
                  quality={80}
                  className={slide.imgClass}
                />
              )}

              {/* Uniform Top-Left Heading Title Only */}
              <div className="absolute top-5 left-5 sm:top-6 sm:left-8 md:top-7 md:left-10 max-w-[calc(100%-2.5rem)] text-left z-10 pointer-events-none">
                <h1 className="inline-block bg-gradient-to-r from-[#0B3B8C] via-[#1565C0] to-[#FACC15] bg-clip-text text-transparent font-bold tracking-tight leading-tight text-2xl sm:text-3xl md:text-4xl lg:text-[42px] md:whitespace-nowrap">
                  {slide.title}
                </h1>
              </div>
            </div>
          );
        })}
      </div>

      {/* Left Arrow */}
      <button
        type="button"
        onClick={movePrev}
        aria-label="Previous slide"
        className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 hover:bg-white text-gray-800 border border-gray-200/80 rounded-full flex items-center justify-center shadow-md cursor-pointer transition-transform duration-150 ease-out hover:scale-[1.05] z-10"
      >
        &#10094;
      </button>

      {/* Right Arrow */}
      <button
        type="button"
        onClick={() => moveNext(true)}
        aria-label="Next slide"
        className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 hover:bg-white text-gray-800 border border-gray-200/80 rounded-full flex items-center justify-center shadow-md cursor-pointer transition-transform duration-150 ease-out hover:scale-[1.05] z-10"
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
                ? 'w-8 bg-[#F73C5C]'
                : 'w-2.5 bg-slate-300 hover:bg-slate-400'
            }`}
          />
        ))}
      </div>
    </section>
  );
}
