'use client';

import React, { useRef, useState } from 'react';

export default function AboutVideoPlayer() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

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
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#F73C5C] text-white flex items-center justify-center shadow-lg transition-transform duration-200 ease-out hover:scale-105 cursor-pointer"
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
                aria-hidden="true"
              >
                <polygon points="6 4 20 12 6 20 6 4" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
