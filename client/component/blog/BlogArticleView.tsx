'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import type { BlogPost } from '@/component/blog/blogData';
import { downloadBlogPost, type DownloadFormat } from '@/component/blog/downloadArticle';

export default function BlogArticleView({
  post,
  relatedPosts,
}: {
  post: BlogPost;
  relatedPosts: BlogPost[];
}) {
  const [downloadedFormat, setDownloadedFormat] = useState<DownloadFormat | null>(null);

  const handleDownload = (format: DownloadFormat) => {
    downloadBlogPost(post, format);
    setDownloadedFormat(format);
    setTimeout(() => setDownloadedFormat(null), 2500);
  };

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <main className="w-full bg-white text-gray-900 py-10 px-4 sm:px-6 print:block print:min-h-0 print:h-auto print:p-0 print:m-0 print:bg-white">
      <article className="max-w-4xl mx-auto print:shadow-none print:border-0 print:rounded-none print:p-0 print:m-0 print:pb-0 print:mb-0 print:max-w-none">
        <div className="no-print print:hidden mb-6 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B3B8C] hover:text-[#1565C0] hover:underline transition-colors"
          >
            <span aria-hidden="true">&larr;</span>
            <span>Back to Blog</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleDownload('txt')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#F73C5C] text-white text-xs sm:text-sm font-semibold transition-transform duration-200 ease-out hover:scale-[1.03] cursor-pointer shadow-sm"
            >
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              <span>Download (.txt)</span>
            </button>

            <button
              type="button"
              onClick={() => handleDownload('md')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#F73C5C] text-white text-xs sm:text-sm font-semibold transition-transform duration-200 ease-out hover:scale-[1.03] cursor-pointer shadow-sm"
            >
              <span>Download (.md)</span>
            </button>

            <button
              type="button"
              onClick={handlePrintPdf}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-gray-300 hover:bg-gray-50 text-gray-800 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              <span>Print / Save PDF</span>
            </button>
          </div>
        </div>

        {downloadedFormat && (
          <div
            role="status"
            className="no-print print:hidden mb-6 px-4 py-2.5 rounded-md bg-green-50 border border-green-200 text-green-800 text-xs sm:text-sm font-medium"
          >
            Downloaded complete article as .{downloadedFormat}
          </div>
        )}

        <header className="mb-8">
          <p className="text-xs sm:text-sm font-semibold uppercase tracking-wide text-[#0B3B8C] mb-2">
            {post.kicker}
          </p>
          <h1 className="text-2xl sm:text-4xl font-bold text-black leading-tight mb-4">
            {post.title}
          </h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-gray-500">
            <span>By {post.author}</span>
            <span aria-hidden="true">•</span>
            <span>{post.date}</span>
            <span aria-hidden="true">•</span>
            <span>{post.readTime}</span>
          </div>
        </header>

        <div className="w-full aspect-[16/9] rounded-xl overflow-hidden bg-gray-100 mb-8 shadow-md print:shadow-none print:mb-5 print:max-h-[220px]">
          <img
            src={post.image}
            alt={post.title}
            className="w-full h-full object-cover print:max-h-[220px] print:object-cover"
          />
        </div>

        <div className="rounded-lg bg-[#EDF3FC] border-l-4 border-[#0B3B8C] p-5 mb-8">
          <p className="text-sm sm:text-base text-gray-800 leading-relaxed font-medium">
            {post.summary}
          </p>
        </div>

        <div className="space-y-8">
          {post.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="text-xl sm:text-2xl font-bold text-black mb-3">
                {section.heading}
              </h2>
              <div className="space-y-4">
                {section.paragraphs.map((paragraph, pIdx) => (
                  <p
                    key={pIdx}
                    className="text-sm sm:text-base text-gray-700 leading-relaxed"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
              {section.bullets && section.bullets.length > 0 && (
                <ul className="mt-4 space-y-2 list-disc list-inside text-sm sm:text-base text-gray-700">
                  {section.bullets.map((bullet, bIdx) => (
                    <li key={bIdx} className="leading-relaxed">
                      {bullet}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        {relatedPosts.length > 0 && (
          <aside className="no-print print:hidden mt-14 pt-10 border-t border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-5">
              More from SkillKwiz Blog
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {relatedPosts.map((related) => (
                <Link
                  key={related.slug}
                  href={`/blog/${related.slug}`}
                  className="group rounded-lg border border-[#C8DAF5] p-4 flex items-center gap-4 hover:border-[#0B3B8C] hover:shadow-sm transition-all"
                >
                  <img
                    src={related.image}
                    alt={related.title}
                    className="w-20 h-16 rounded-md object-cover flex-shrink-0 bg-gray-100"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#0B3B8C] mb-1 truncate">
                      {related.kicker}
                    </p>
                    <h3 className="text-sm font-bold text-black group-hover:text-[#1565C0] line-clamp-2">
                      {related.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </aside>
        )}
      </article>
    </main>
  );
}
