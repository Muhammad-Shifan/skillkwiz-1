'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import Footer from '@/component/Footer';

const cards = [
    {
        id: 'vision',
        title: 'OUR VISION',
        desc: 'We envision a future where skill assessments empower companies to grow confidently by hiring and developing talent based on data, not guesswork.',
    },
    {
        id: 'mission',
        title: 'OUR MISSION',
        desc: 'We envision a future where skill assessments empower companies to grow confidently by hiring and developing talent based on data, not guesswork.',
    },
    {
        id: 'purpose',
        title: 'OUR PURPOSE',
        desc: 'We envision a future where skill assessments empower companies to grow confidently by hiring and developing talent based on data, not guesswork.',
    },
];

function FeatureCardIcon({ id, isOpen }: { id: string; isOpen: boolean }) {
    const primaryStroke = isOpen ? '#FFFFFF' : '#1E88E5';
    const accentStroke = '#4FC3F7';

    if (id === 'vision') {
        return (
            <svg
                className="w-12 h-12 transition-colors duration-300"
                viewBox="0 0 48 48"
                fill="none"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
            >
                <path
                    d="M4 24s7.5-12 20-12 20 12 20 12-7.5 12-20 12S4 24 4 24Z"
                    stroke={primaryStroke}
                />
                <circle cx="24" cy="24" r="6" stroke={accentStroke} />
                <circle cx="24" cy="24" r="2" fill={primaryStroke} stroke="none" />
            </svg>
        );
    }

    if (id === 'mission') {
        return (
            <svg
                className="w-12 h-12 transition-colors duration-300"
                viewBox="0 0 48 48"
                fill="none"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
            >
                <circle cx="24" cy="24" r="18" stroke={primaryStroke} />
                <circle cx="24" cy="24" r="11" stroke={accentStroke} />
                <circle cx="24" cy="24" r="4" stroke={primaryStroke} />
            </svg>
        );
    }

    return (
        <svg
            className="w-12 h-12 transition-colors duration-300"
            viewBox="0 0 48 48"
            fill="none"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path
                d="M24 6a12 12 0 0 0-7.5 21.4c1.2 1 2 2.4 2.2 4h10.6c.2-1.6 1-3 2.2-4A12 12 0 0 0 24 6Z"
                stroke={primaryStroke}
            />
            <line x1="19" y1="36" x2="29" y2="36" stroke={accentStroke} />
            <line x1="21" y1="41" x2="27" y2="41" stroke={accentStroke} />
            <path d="M24 14v6" stroke={accentStroke} />
            <path d="M21 17h6" stroke={accentStroke} />
        </svg>
    );
}

export default function AboutPage() {
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [activeCardIndex, setActiveCardIndex] = useState<number | null>(null);

    const toggleCard = (idx: number) => {
        setActiveCardIndex((prev) => (prev === idx ? null : idx));
    };

    const handleLoadedMetadata = () => {
        if (videoRef.current && videoRef.current.currentTime < 1) {
            videoRef.current.currentTime = 1;
        }
    };

    const handlePlayVideo = () => {
        if (!videoRef.current) return;
        if (videoRef.current.ended) {
            videoRef.current.currentTime = 0;
        }
        videoRef.current.play();
        setIsPlaying(true);
    };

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

            <section className="relative w-full h-[280px] sm:h-[310px] overflow-hidden flex items-center justify-center bg-[#1565C0]">
                <video
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="absolute inset-0 w-full h-full object-cover opacity-35"
                >
                    <source src="/topvideo.mp4" type="video/mp4" />
                </video>

                <div className="absolute inset-0 bg-gradient-to-r from-[#1565C0]/85 via-[#1E88E5]/75 to-[#1565C0]/85" />

                <div className="relative z-10 max-w-4xl mx-auto px-6 text-center text-white flex flex-col items-center">
                    <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-wide uppercase mb-3">
                        ELEVATE YOUR BUSINESS
                    </h1>
                    <p className="text-xs sm:text-sm md:text-[15px] text-white/95 leading-relaxed max-w-3xl mb-6">
                        Skill Assessments Done With The Utmost Knowledge, Integrity, Trust,
                        Respect And Security. Our Objective Is To Provide You With Accurate
                        Insights Into The Skill Levels Of Your Current And Prospective
                        Workforce.
                    </p>
                    <Link
                        href="/services"
                        className="bg-[#F84266] hover:bg-[#e03255] text-white font-semibold text-sm px-8 py-2.5 rounded-md transition-colors shadow-md"
                    >
                        Sign Up
                    </Link>
                </div>
            </section>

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
                                        ? 'bg-gradient-to-br from-[#1565C0] to-[#1E88E5] border-[#4FC3F7] shadow-xl'
                                        : 'bg-white border-[#4FC3F7]/30 hover:border-[#4FC3F7] hover:bg-gradient-to-br hover:from-[#1565C0] hover:to-[#1E88E5] shadow-[0_4px_20px_rgba(30,136,229,0.08)] hover:shadow-xl'
                                }`}
                            >
                                <div
                                    className={`w-20 h-20 rounded-full flex items-center justify-center mb-4 transition-all duration-500 ${
                                        isOpen
                                            ? 'bg-white/15 scale-105'
                                            : 'bg-[#1E88E5]/10 group-hover:bg-white/15 group-hover:scale-105'
                                    }`}
                                >
                                    <FeatureCardIcon id={card.id} isOpen={isOpen} />
                                </div>

                                <h2
                                    className={`text-sm sm:text-base font-bold tracking-wide transition-colors duration-500 ${
                                        isOpen
                                            ? 'text-white'
                                            : 'text-[#1E293B] group-hover:text-white'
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

            <section className="w-full py-12 sm:py-16 px-6 bg-white">
                <div className="max-w-[1090px] mx-auto flex flex-col md:flex-row items-center justify-between gap-10 lg:gap-16">
                    <div className="flex flex-col items-start text-left md:flex-1 max-w-[550px]">
                        <h2 className="text-[32px] sm:text-[38px] lg:text-[42px] font-bold tracking-tight leading-tight text-[#1E88E5] mb-5">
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
                    <div className="w-full max-w-[360px] md:w-[340px] lg:w-[360px] mx-auto md:mx-0 flex-shrink-0 bg-[#F84266] px-6 pt-6 pb-5 flex flex-col items-center">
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

            <section className="w-full pt-6 pb-20 px-6 bg-white">
                <div className="max-w-[1160px] mx-auto">
                    <div className="relative w-full aspect-video rounded-xl overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,0.18)] bg-black">
                        <video
                            ref={videoRef}
                            src="/about-video.mp4#t=1"
                            preload="metadata"
                            controls
                            playsInline
                            onLoadedMetadata={handleLoadedMetadata}
                            onPlay={() => setIsPlaying(true)}
                            onPause={() => setIsPlaying(false)}
                            onEnded={() => setIsPlaying(false)}
                            className="w-full h-full object-cover"
                        />

                        {!isPlaying && (
                            <button
                                type="button"
                                onClick={handlePlayVideo}
                                aria-label="Play video"
                                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#1E88E5] hover:bg-[#1565C0] text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105 cursor-pointer"
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="w-6 h-6 sm:w-7 sm:h-7 ml-1"
                                >
                                    <polygon points="6 4 20 12 6 20 6 4" />
                                </svg>
                            </button>
                        )}
                    </div>
                </div>
            </section>

            <Footer />
        </main>
    );
}