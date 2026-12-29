import React from 'react';
import Link from 'next/link';
import { BLOG_POSTS } from '@/component/blog/blogData';

function ArrowRightIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}

export default function BlogContent() {
  const topPosts = BLOG_POSTS.filter(
    (p) => p.section === 'featured' || p.section === 'spotlight'
  );
  const trendPosts = BLOG_POSTS.filter((p) => p.section === 'trends');

  return (
    <main className="w-full bg-[#F6F9FE] min-h-screen text-[#1E293B]">
      {/* Hero & Unified 5-Card Symmetric Grid */}
      <section className="w-full pb-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="pt-12 pb-10 text-center max-w-3xl mx-auto px-4">
            <span className="inline-flex items-center px-3.5 py-1 rounded-full text-xs font-semibold tracking-wider uppercase bg-[#EDF3FC] text-[#0B3B8C] border border-[#C8DAF5] mb-4">
              SKILLKWIZ INSIGHTS
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold text-black tracking-tight">
              Mastering Knowledge &amp; Growth
            </h1>
            <p className="text-slate-600 mt-3 text-base sm:text-lg leading-relaxed max-w-2xl mx-auto">
              In a world of constant change, continuous learning is the key to
              success.
            </p>
            <div className="w-14 h-1 rounded-full bg-[#0B3B8C] mx-auto mt-5" />
          </div>

          {/* Unified Symmetric Grid (3 top + 2 centered bottom on desktop) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-7 max-w-7xl mx-auto">
            {topPosts.map((post, index) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className={`group flex flex-col h-full bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-[#0B3B8C]/30 lg:col-span-2 ${
                  index === 3 && topPosts.length === 5 ? 'lg:col-start-2' : ''
                }`}
              >
                <div className="relative block w-full aspect-[16/10] overflow-hidden bg-slate-100">
                  <img
                    src={post.image}
                    alt={post.title}
                    className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
                  />
                </div>

                <div className="flex flex-col flex-1 p-6">
                  <h2 className="text-lg font-bold leading-snug text-black mb-4 line-clamp-2 min-h-[3.1rem]">
                    {post.title}
                  </h2>

                  <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <span className="text-sm font-medium text-[#0B3B8C] group-hover:text-[#1565C0] leading-snug line-clamp-2 flex-1 transition-colors">
                      {post.kicker}
                    </span>

                    <span className="shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-[#F73C5C] hover:scale-[1.03] transition-transform duration-200 shadow-sm">
                      <span>Read Article</span>
                      <ArrowRightIcon className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </div>
              </Link>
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
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="group bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md hover:border-[#0B3B8C]/30 transition-all duration-300 p-4 flex items-center gap-4"
              >
                <div className="w-24 h-20 sm:w-28 sm:h-24 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-[#0B3B8C] mb-1">
                    {post.kicker}
                  </p>
                  <h3 className="text-sm sm:text-base font-bold text-black leading-snug mb-2 group-hover:text-[#0B3B8C] transition-colors">
                    {post.title}
                  </h3>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-[#F73C5C] transition-transform duration-200 hover:scale-[1.03] shadow-sm">
                    <span>Read Article</span>
                    <ArrowRightIcon className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
