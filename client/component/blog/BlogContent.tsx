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

  const topPosts = BLOG_POSTS.filter(
    (p) => p.section === 'featured' || p.section === 'spotlight'
  );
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
    <main className="w-full bg-[#F6F9FE] min-h-screen text-[#1E293B]">
      {/* Hero & Unified 5-Card Symmetric Grid */}
      <section className="w-full pb-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="pt-12 pb-10 text-center max-w-3xl mx-auto">
            <h1 className="text-3xl sm:text-4xl font-bold text-black tracking-tight">
              Mastering Knowledge &amp; Growth
            </h1>
            <p className="text-slate-600 mt-3 text-base sm:text-lg leading-relaxed mb-6">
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
                        ? 'w-12 bg-[#0B3B8C]'
                        : 'w-9 bg-[#CBD5E1] hover:bg-[#1565C0]/50'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Unified Symmetric Grid (3 top + 2 centered bottom on desktop) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-7 max-w-7xl mx-auto">
            {topPosts.map((post, index) => (
              <article
                key={post.slug}
                className={`group flex flex-col h-full bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-[#0B3B8C]/30 lg:col-span-2 ${
                  index === 3 && topPosts.length === 5 ? 'lg:col-start-2' : ''
                }`}
              >
                <Link
                  href={`/blog/${post.slug}`}
                  className="relative block w-full aspect-[16/10] overflow-hidden bg-slate-100"
                >
                  <img
                    src={post.image}
                    alt={post.title}
                    className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
                  />
                </Link>

                <div className="flex flex-col flex-1 p-6">
                  <h2 className="text-lg font-bold leading-snug text-black mb-4 line-clamp-2 min-h-[3.1rem]">
                    <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                  </h2>

                  <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="text-sm font-semibold text-[#0B3B8C] hover:text-[#1565C0] hover:underline leading-snug line-clamp-2 flex-1 transition-colors"
                    >
                      {post.kicker}
                    </Link>

                    <button
                      type="button"
                      onClick={(e) => handleQuickDownload(e, post, 'txt')}
                      aria-label={`Download ${post.title}`}
                      title="Download article (.txt)"
                      className="shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-[#F73C5C] hover:scale-[1.03] transition-transform duration-200 shadow-sm cursor-pointer"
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
      <section className="relative w-full py-14 px-4 sm:px-6 lg:px-8 bg-white border-t border-slate-200/70 overflow-hidden">
        <img
          src="/blogpage/why_choose_banner_2.png"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-5 pointer-events-none"
        />

        <div className="relative z-10 max-w-6xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-black mb-3">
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
                  <p className="text-xs font-semibold text-[#0B3B8C] mb-1">
                    {post.kicker}
                  </p>
                  <h3 className="text-sm sm:text-base font-bold text-black leading-snug mb-2">
                    <Link href={`/blog/${post.slug}`} className="hover:underline">
                      {post.title}
                    </Link>
                  </h3>
                  <div className="flex items-center gap-3">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="text-xs font-medium text-[#475569] hover:text-[#1565C0] hover:underline transition-colors"
                    >
                      Read Article
                    </Link>
                    <button
                      type="button"
                      onClick={(e) => handleQuickDownload(e, post, 'txt')}
                      aria-label={`Download ${post.title}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold text-white bg-[#F73C5C] transition-transform duration-200 ease-out hover:scale-[1.03] cursor-pointer"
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
