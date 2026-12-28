'use client';

import React, { useState, useEffect } from 'react';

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

export default function TestimonialsSection() {
    const [activeIndex, setActiveIndex] = useState(0);

    const handleNext = () => {
        setActiveIndex((prev) => (prev + 1) % testimonials.length);
    };

    const handlePrev = () => {
        setActiveIndex(
            (prev) => (prev - 1 + testimonials.length) % testimonials.length
        );
    };

    useEffect(() => {
        const timer = setInterval(() => {
            setActiveIndex((prev) => (prev + 1) % testimonials.length);
        }, 3500);

        return () => clearInterval(timer);
    }, []);

    const getOffset = (idx: number) => {
        const total = testimonials.length;
        let diff = idx - activeIndex;
        if (diff > Math.floor(total / 2)) diff -= total;
        if (diff < -Math.floor(total / 2)) diff += total;
        return diff;
    };

    return (
        <section className="w-full bg-white py-20 px-4 overflow-hidden">
            <div className="max-w-7xl mx-auto">
                <h2 className="text-3xl sm:text-4xl font-bold text-center text-black mb-12">
                    What Our Clients Say
                </h2>

                <div className="relative flex items-center justify-center h-[380px]">
                    <div className="relative w-full h-[360px] flex items-center justify-center overflow-hidden">
                        {testimonials.map((item, idx) => {
                            const offset = getOffset(idx);
                            const isCenter = offset === 0;
                            const isSide = Math.abs(offset) === 1;
                            const translateX = offset * 435;

                            return (
                                <div
                                    key={item.name}
                                    style={{
                                        transform: `translate3d(${translateX}px, 0, 0) scale(${isCenter ? 1 : 0.9
                                            })`,
                                        transitionTimingFunction: 'cubic-bezier(0.25, 0.8, 0.25, 1)',
                                        opacity: isCenter ? 1 : isSide ? 0.72 : 0,
                                        zIndex: isCenter ? 20 : isSide ? 10 : 0,
                                        pointerEvents: isCenter || isSide ? 'auto' : 'none',
                                    }}
                                    className={`absolute rounded-md bg-[#00408c] text-white text-center flex flex-col items-center justify-center transition-[transform,opacity] duration-700 will-change-transform ${isCenter
                                            ? 'w-[86%] sm:w-[460px] md:w-[540px] min-h-[340px] h-auto sm:h-[340px] py-8 px-6 sm:py-10 sm:px-9'
                                            : 'w-[280px] md:w-[300px] h-[270px] py-6 px-5 hidden md:flex'
                                        }`}
                                >
                                    <div
                                        className={`rounded-full overflow-hidden border-2 border-white mb-4 flex-shrink-0 bg-white transition-all duration-700 ${isCenter ? 'w-20 h-20' : 'w-14 h-14'
                                            }`}
                                    >
                                        <img
                                            src={item.img}
                                            alt={item.name}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>

                                    <h3
                                        className={`font-bold ${isCenter ? 'text-lg' : 'text-sm'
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
                                        className={`text-white/95 leading-relaxed ${isCenter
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
                        onClick={handlePrev}
                        aria-label="Previous testimonial"
                        className="absolute left-1 sm:left-2 md:left-[12%] top-1/2 -translate-y-1/2 w-9 h-9 bg-white hover:bg-gray-100 text-gray-800 rounded-full flex items-center justify-center shadow-md cursor-pointer z-30 transition"
                    >
                        &#10094;
                    </button>

                    <button
                        onClick={handleNext}
                        aria-label="Next testimonial"
                        className="absolute right-1 sm:right-2 md:right-[12%] top-1/2 -translate-y-1/2 w-9 h-9 bg-white hover:bg-gray-100 text-gray-800 rounded-full flex items-center justify-center shadow-md cursor-pointer z-30 transition"
                    >
                        &#10095;
                    </button>
                </div>

                <div className="flex items-center justify-center gap-2 mt-6">
                    {testimonials.map((_, dotIndex) => (
                        <button
                            key={dotIndex}
                            onClick={() => setActiveIndex(dotIndex)}
                            aria-label={`Go to testimonial ${dotIndex + 1}`}
                            className={`h-2.5 w-2.5 rounded-full transition-all duration-300 cursor-pointer ${activeIndex === dotIndex
                                    ? 'bg-[#00408c] scale-110'
                                    : 'bg-gray-300 hover:bg-gray-400'
                                }`}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}