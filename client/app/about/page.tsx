'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import Footer from '@/component/Footer';

const cards = [
    {
        gif: '/eye.gif',
        title: 'OUR VISION',
        desc: 'We envision a future where skill assessments empower companies to grow confidently by hiring and developing talent based on data, not guesswork.',
    },
    {
        gif: '/mission.gif',
        title: 'OUR MISSION',
        desc: 'We envision a future where skill assessments empower companies to grow confidently by hiring and developing talent based on data, not guesswork.',
    },
    {
        gif: '/purpose.gif',
        title: 'OUR PURPOSE',
        desc: 'We envision a future where skill assessments empower companies to grow confidently by hiring and developing talent based on data, not guesswork.',
    },
];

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
        <main className="w-full bg-white">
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

            <section className="relative w-full h-[280px] sm:h-[310px] overflow-hidden flex items-center justify-center bg-[#06183b]">
                <video
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="absolute inset-0 w-full h-full object-cover"
                >
                    <source src="/topvideo.mp4" type="video/mp4" />
                </video>

                <div className="absolute inset-0 bg-[#051b42]/45" />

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
                        className="bg-[#ef4460] hover:bg-[#dc3551] text-white font-semibold text-sm px-8 py-2.5 rounded-md transition-colors shadow-md"
                    >
                        Sign Up
                    </Link>
                </div>
            </section>

            <section className="w-full py-8 px-6">
                <div className="max-w-[1230px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
                    {cards.map((card, idx) => {
                        const isOpen = activeCardIndex === idx;
                        return (
                            <div
                                key={idx}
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
                                className={`group rounded-lg px-6 sm:px-8 py-8 text-center transition-all duration-500 ease-in-out flex flex-col items-center justify-center min-h-[230px] cursor-pointer ${
                                    isOpen
                                        ? 'bg-[#00408c] shadow-xl'
                                        : 'bg-white hover:bg-[#00408c] shadow-[0_4px_20px_rgba(0,0,0,0.08)] hover:shadow-xl'
                                }`}
                            >
                                <div
                                    className={`w-28 h-28 flex items-center justify-center mb-2 transition-transform duration-500 ${
                                        isOpen ? 'scale-105' : 'group-hover:scale-105'
                                    }`}
                                >
                                    <img
                                        src={card.gif}
                                        alt={card.title}
                                        className="w-full h-full object-contain"
                                    />
                                </div>

                                <h2
                                    className={`text-sm sm:text-base font-bold tracking-wide transition-colors duration-500 ${
                                        isOpen
                                            ? 'text-white'
                                            : 'text-gray-800 group-hover:text-white'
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
                        <h2 className="text-[32px] sm:text-[38px] lg:text-[42px] font-bold tracking-tight leading-tight text-[#00408c] mb-5">
                            Who We Are ?
                        </h2>
                        <p className="text-[15px] sm:text-[16px] text-gray-900 leading-[1.6] mb-6">
                            We are your partner in skill assessment. Our expertise lies in
                            assessing skill levels in people and quantifying them...
                        </p>
                        <p className="text-[13px] sm:text-[14px] italic text-gray-900 leading-relaxed mb-4">
                            &quot;SkillKwiz has a single purpose and that is to create
                            stakeholder value...&quot;
                        </p>
                        <div className="text-[13px] sm:text-[14px] font-medium text-gray-900 leading-[1.4]">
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
                    <div className="w-full max-w-[360px] md:w-[340px] lg:w-[360px] mx-auto md:mx-0 flex-shrink-0 bg-[#ef4460] px-6 pt-6 pb-5 flex flex-col items-center">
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

                    <div className="flex-1 md:pt-5 text-left text-gray-900 text-[15px] sm:text-[16px] leading-[1.6] space-y-5">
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
                                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#00408c] hover:bg-[#003270] text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105 cursor-pointer"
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