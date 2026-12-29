'use client';

import React, { useEffect, useRef, useState } from 'react';

const testimonials = [
    {
        name: 'Jennifer Cooper',
        role: 'Startup Founder, TechFlow',
        img: '/client1.png',
        quote:
            '"SkillKwiz has transformed our hiring process. We\'ve reduced our time-to-hire by 40% and improved candidate quality significantly. The detailed skill reports give us confidence in every hiring decision."',
    },
    {
        name: 'Michael Donovan',
        role: 'HR Director, Global Systems',
        img: '/client2.png',
        quote:
            '"As an enterprise with hundreds of technical hires annually, SkillKwiz has been invaluable. Their comprehensive skill assessments and secure testing environment ensure we get accurate insights into candidate capabilities."',
    },
    {
        name: 'Sarah Johnson',
        role: 'Talent Acquisition, InnovateTech',
        img: '/client2.png',
        quote:
            '"The flexibility of SkillKwiz\'s platform is what sets it apart. We can customize assessments to our specific needs, and the detailed reports help us make data-driven hiring decisions every time."',
    },
    {
        name: 'David Chen',
        role: 'CTO, FutureTech Solutions',
        img: '/client1.png',
        quote:
            '"The technical assessments from SkillKwiz have been spot-on. We\'re able to quickly identify candidates with the right skills, saving our engineering team countless hours of interview time."',
    },
    {
        name: 'Emily Rodriguez',
        role: 'Recruiting Manager, Innovate Inc',
        img: '/client2.png',
        quote:
            '"SkillKwiz has become an essential part of our hiring toolkit. The platform is intuitive, the assessments are comprehensive, and the customer support is exceptional."',
    },
];

function getCircularOffset(idx: number, active: number, total: number): number {
    let diff = idx - active;
    if (diff > Math.floor(total / 2)) diff -= total;
    if (diff < -Math.floor(total / 2)) diff += total;
    return diff;
}

export default function TestimonialsSection() {
    const [{ current: activeIndex, prev: prevActiveIndex }, setSlideState] =
        useState({ current: 0, prev: 0 });
    const [isPaused, setIsPaused] = useState(false);
    const [isTabHidden, setIsTabHidden] = useState(false);
    const [interactionTick, setInteractionTick] = useState(0);

    const autoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const touchStartRef = useRef<{ x: number; y: number } | null>(null);
    const touchDeltaRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

    const clearAutoTimer = () => {
        if (autoTimerRef.current) {
            clearTimeout(autoTimerRef.current);
            autoTimerRef.current = null;
        }
    };

    const advanceNext = (isManual: boolean) => {
        clearAutoTimer();
        if (isManual) {
            setInteractionTick((t) => t + 1);
        }
        setSlideState((s) => ({
            current: (s.current + 1) % testimonials.length,
            prev: s.current,
        }));
    };

    const handlePrev = () => {
        clearAutoTimer();
        setInteractionTick((t) => t + 1);
        setSlideState((s) => ({
            current: (s.current - 1 + testimonials.length) % testimonials.length,
            prev: s.current,
        }));
    };

    const handleDotClick = (dotIndex: number) => {
        clearAutoTimer();
        setInteractionTick((t) => t + 1);
        setSlideState((s) => ({
            current: dotIndex,
            prev: s.current,
        }));
    };

    useEffect(() => {
        const handleVisibilityChange = () => {
            setIsTabHidden(document.hidden);
        };
        document.addEventListener('visibilitychange', handleVisibilityChange);
        return () =>
            document.removeEventListener('visibilitychange', handleVisibilityChange);
    }, []);

    useEffect(() => {
        if (isPaused || isTabHidden) return;

        autoTimerRef.current = setTimeout(() => {
            advanceNext(false);
        }, 4500);

        return () => {
            clearAutoTimer();
        };
    }, [activeIndex, isPaused, isTabHidden, interactionTick]);

    const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
        setIsPaused(true);
        const touch = e.touches[0];
        if (!touch) return;
        touchStartRef.current = { x: touch.clientX, y: touch.clientY };
        touchDeltaRef.current = { x: 0, y: 0 };
    };

    const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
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
                advanceNext(true);
            } else {
                handlePrev();
            }
        }
    };

    return (
        <section className="w-full bg-white py-20 px-4 overflow-hidden">
            <div className="max-w-7xl mx-auto">
                <h2 className="text-3xl sm:text-4xl font-bold text-center text-black mb-12">
                    What Our Clients Say
                </h2>

                <div
                    onMouseEnter={() => setIsPaused(true)}
                    onMouseLeave={() => setIsPaused(false)}
                    onFocus={() => setIsPaused(true)}
                    onBlur={() => setIsPaused(false)}
                    onTouchStart={handleTouchStart}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleTouchEnd}
                    className="relative flex items-center justify-center h-[380px] touch-pan-y"
                >
                    <div className="relative w-full h-[360px] flex items-center justify-center overflow-hidden">
                        {testimonials.map((item, idx) => {
                            const offset = getCircularOffset(
                                idx,
                                activeIndex,
                                testimonials.length
                            );
                            const prevOffset = getCircularOffset(
                                idx,
                                prevActiveIndex,
                                testimonials.length
                            );
                            const isCenter = offset === 0;
                            const isSide = Math.abs(offset) === 1;
                            const isOffscreenJump =
                                Math.abs(offset - prevOffset) > 1 &&
                                Math.abs(offset) > 1 &&
                                Math.abs(prevOffset) > 1;
                            const translateX = offset * 435;

                            return (
                                <div
                                    key={item.name}
                                    aria-hidden={!isCenter}
                                    style={{
                                        transform: `translate3d(${translateX}px, 0, 0) scale(${
                                            isCenter ? 1 : 0.9
                                        })`,
                                        opacity: isCenter ? 1 : isSide ? 0.72 : 0,
                                        zIndex: isCenter ? 20 : isSide ? 10 : 0,
                                        pointerEvents: isCenter || isSide ? 'auto' : 'none',
                                    }}
                                    className={`absolute rounded-md text-white text-center flex flex-col items-center justify-center [backface-visibility:hidden] will-change-[transform,opacity] ${
                                        isCenter
                                            ? 'bg-gradient-to-br from-[#0B3B8C] to-[#072459]'
                                            : 'bg-[#1E4E9C]/90'
                                    } ${
                                        isOffscreenJump
                                            ? 'transition-none duration-0'
                                            : 'transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none'
                                    } ${
                                        isCenter
                                            ? 'w-[86%] sm:w-[460px] md:w-[540px] min-h-[340px] h-auto sm:h-[340px] py-8 px-6 sm:py-10 sm:px-9'
                                            : 'w-[280px] md:w-[300px] h-[270px] py-6 px-5 hidden md:flex'
                                    }`}
                                >
                                    <div
                                        className={`rounded-full overflow-hidden border-2 border-white mb-4 flex-shrink-0 bg-white ${
                                            isCenter ? 'w-20 h-20' : 'w-14 h-14'
                                        }`}
                                    >
                                        <img
                                            src={item.img}
                                            alt={item.name}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>

                                    <h3
                                        className={`font-bold ${
                                            isCenter ? 'text-lg' : 'text-sm'
                                        }`}
                                    >
                                        {item.name}
                                    </h3>
                                    <p className="text-white/85 text-xs mb-2">{item.role}</p>

                                    <div className="flex items-center justify-center mb-3">
                                        <img
                                            src="/rating.png"
                                            alt="5 star rating"
                                            className={
                                                isCenter
                                                    ? 'h-5 w-auto object-contain'
                                                    : 'h-3.5 w-auto object-contain'
                                            }
                                        />
                                    </div>

                                    <p
                                        className={`text-white/95 leading-relaxed ${
                                            isCenter
                                                ? 'text-xs sm:text-sm'
                                                : 'text-[11px] line-clamp-4'
                                        }`}
                                    >
                                        {item.quote}
                                    </p>
                                </div>
                            );
                        })}
                    </div>

                    <button
                        type="button"
                        onClick={handlePrev}
                        aria-label="Previous testimonial"
                        className="absolute left-1 sm:left-2 md:left-[12%] top-1/2 -translate-y-1/2 w-9 h-9 bg-white hover:bg-gray-100 text-gray-800 rounded-full flex items-center justify-center shadow-md cursor-pointer z-30 transition-transform duration-150 hover:scale-105"
                    >
                        &#10094;
                    </button>

                    <button
                        type="button"
                        onClick={() => advanceNext(true)}
                        aria-label="Next testimonial"
                        className="absolute right-1 sm:right-2 md:right-[12%] top-1/2 -translate-y-1/2 w-9 h-9 bg-white hover:bg-gray-100 text-gray-800 rounded-full flex items-center justify-center shadow-md cursor-pointer z-30 transition-transform duration-150 hover:scale-105"
                    >
                        &#10095;
                    </button>
                </div>

                <div className="flex items-center justify-center gap-2 mt-6">
                    {testimonials.map((_, dotIndex) => (
                        <button
                            key={dotIndex}
                            type="button"
                            onClick={() => handleDotClick(dotIndex)}
                            aria-label={`Go to testimonial ${dotIndex + 1}`}
                            className={`h-2.5 w-2.5 rounded-full transition-colors duration-200 cursor-pointer ${
                                activeIndex === dotIndex
                                    ? 'bg-[#0B3B8C] scale-110'
                                    : 'bg-[#CBD5E1] hover:bg-slate-400'
                            }`}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}
