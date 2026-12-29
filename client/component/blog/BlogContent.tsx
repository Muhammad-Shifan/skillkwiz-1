'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { BLOG_POSTS, type BlogPost } from '@/component/blog/blogData';
import { downloadBlogPost } from '@/component/blog/downloadArticle';

function DownloadIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}

export default function BlogContent() {
  const [activeSegment, setActiveSegment] = useState(0);

  const featuredPosts = BLOG_POSTS.filter((p) => p.section === 'featured');
  const spotlightPosts = BLOG_POSTS.filter((p) => p.section === 'spotlight');
  const trendPosts = BLOG_POSTS.filter((p) => p.section === 'trends');

  const handleQuickDownload = (
    e: React.MouseEvent,
    post: BlogPost,
    format: 'txt' | 'md' = 'txt'
  ) => {
    e.preventDefault();
    e.stopPropagation();
    downloadBlogPost(post, format);
  };

  return (
    <main className="w-full bg-white text-[#1E293B]">
      {/* Hero & Featured 3-Column Grid */}
      <section className="w-full pt-12 pb-10 px-4 sm:px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h1 className="text-3xl sm:text-4xl md:text-[42px] font-bold text-[#1E88E5] tracking-tight mb-3">
              Mastering Knowledge &amp; Growth
            </h1>
            <p className="text-sm sm:text-base text-gray-600 leading-relaxed mb-6">
              In a world of constant change, continuous learning is the key to
              success...
            </p>

            {/* 4-segment horizontal indicator bar */}
            <div
              className="flex items-center justify-center gap-2.5 max-w-[240px] mx-auto"
              role="group"
              aria-label="Featured highlights indicator"
            >
              {[0, 1, 2, 3].map((segmentIndex) => {
                const isActive = activeSegment === segmentIndex;
                return (
                  <button
                    key={segmentIndex}
                    type="button"
                    onClick={() => setActiveSegment(segmentIndex)}
                    aria-label={`Highlight ${segmentIndex + 1}`}
                    aria-pressed={isActive}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      isActive
                        ? 'w-12 bg-[#1E88E5]'
                        : 'w-9 bg-[#4FC3F7]/30 hover:bg-[#4FC3F7]/60'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* 3-Column Featured Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7 mb-10">
            {featuredPosts.map((post) => (
              <article
                key={post.slug}
                className="group bg-white rounded-xl overflow-hidden border border-gray-100 shadow-[0_4px_20px_rgba(0,0,0,0.06)] hover:shadow-xl transition-all duration-300 flex flex-col"
              >
                <Link
                  href={`/blog/${post.slug}`}
                  className="block aspect-[16/10] w-full overflow-hidden bg-gray-100"
                >
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </Link>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-[#1E293B] leading-snug mb-3 group-hover:text-[#1E88E5] transition-colors">
                      <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                    </h2>
                  </div>

                  <div className="pt-2 flex items-center justify-between gap-3 border-t border-gray-100 mt-2">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="text-xs sm:text-sm font-semibold text-[#1E88E5] hover:underline"
                    >
                      {post.kicker}
                    </Link>

                    <button
                      type="button"
                      onClick={(e) => handleQuickDownload(e, post, 'txt')}
                      aria-label={`Download ${post.title}`}
                      title="Download article (.txt)"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-[#1E88E5] bg-[#1E88E5]/10 hover:bg-[#4FC3F7]/20 transition-colors cursor-pointer flex-shrink-0"
                    >
                      <DownloadIcon className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Spotlight 2-Column Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            {spotlightPosts.map((post) => (
              <article
                key={post.slug}
                className="group bg-white rounded-xl overflow-hidden border border-gray-100 shadow-[0_4px_20px_rgba(0,0,0,0.06)] hover:shadow-xl transition-all duration-300 flex flex-col"
              >
                <Link
                  href={`/blog/${post.slug}`}
                  className="block aspect-[16/9] w-full overflow-hidden bg-gray-100"
                >
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </Link>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-[#1E293B] leading-snug mb-3 group-hover:text-[#1E88E5] transition-colors">
                      <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                    </h2>
                  </div>

                  <div className="pt-2 flex items-center justify-between gap-3 border-t border-gray-100 mt-2">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="text-xs sm:text-sm font-semibold text-[#1E88E5] hover:underline"
                    >
                      {post.kicker}
                    </Link>

                    <button
                      type="button"
                      onClick={(e) => handleQuickDownload(e, post, 'txt')}
                      aria-label={`Download ${post.title}`}
                      title="Download article (.txt)"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-[#1E88E5] bg-[#1E88E5]/10 hover:bg-[#4FC3F7]/20 transition-colors cursor-pointer flex-shrink-0"
                    >
                      <DownloadIcon className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Secondary Section: Mastering Knowledge & Growth */}
      <section className="relative w-full py-14 px-4 sm:px-6 bg-[#f4f7fb] overflow-hidden">
        <img
          src="/blogpage/why_choose_banner_2.png"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-5 pointer-events-none"
        />

        <div className="relative z-10 max-w-6xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1E88E5] mb-3">
              Mastering Knowledge &amp; Growth
            </h2>
            <p className="text-sm sm:text-base text-gray-700 leading-relaxed">
              Knowledge is the foundation of growth. Embrace new ideas, sharpen
              your skills, and stay inspired with insights that empower you to
              achieve more in both your personal and professional journey.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {trendPosts.map((post) => (
              <article
                key={post.slug}
                className="group bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300 p-4 flex items-center gap-4"
              >
                <Link
                  href={`/blog/${post.slug}`}
                  className="w-24 h-20 sm:w-28 sm:h-24 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0"
                >
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </Link>

                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-[#1E88E5] mb-1">
                    {post.kicker}
                  </p>
                  <h3 className="text-sm sm:text-base font-bold text-[#1E293B] leading-snug mb-2 group-hover:text-[#1E88E5] transition-colors">
                    <Link href={`/blog/${post.slug}`} className="hover:underline">
                      {post.title}
                    </Link>
                  </h3>
                  <div className="flex items-center gap-3">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="text-xs font-medium text-gray-600 hover:text-[#1E88E5] hover:underline"
                    >
                      Read Article
                    </Link>
                    <button
                      type="button"
                      onClick={(e) => handleQuickDownload(e, post, 'txt')}
                      aria-label={`Download ${post.title}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E88E5] hover:underline cursor-pointer"
                    >
                      <DownloadIcon className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
