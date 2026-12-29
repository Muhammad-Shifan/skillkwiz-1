import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BLOG_POSTS, getBlogPostBySlug } from '@/component/blog/blogData';
import BlogArticleView from '@/component/blog/BlogArticleView';
import Footer from '@/component/Footer';

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) {
    return { title: 'Article Not Found | SkillKwiz' };
  }
  return {
    title: `${post.title} | SkillKwiz Blog`,
    description: post.summary,
  };
}

function BlogArticleSkeleton() {
  return (
    <main className="w-full bg-white py-10 px-4 sm:px-6 print:hidden" aria-hidden="true">
      <div className="max-w-4xl mx-auto animate-pulse">
        <div className="h-5 w-28 bg-slate-100 rounded mb-6" />
        <div className="h-4 w-40 bg-slate-100 rounded mb-3" />
        <div className="h-9 w-3/4 bg-slate-100 rounded mb-4" />
        <div className="h-4 w-56 bg-slate-100 rounded mb-8" />
        <div className="w-full aspect-[16/9] rounded-xl bg-slate-100 mb-8" />
        <div className="h-24 w-full rounded-lg bg-slate-100 mb-8" />
        <div className="space-y-3">
          <div className="h-4 w-full bg-slate-100 rounded" />
          <div className="h-4 w-11/12 bg-slate-100 rounded" />
          <div className="h-4 w-4/5 bg-slate-100 rounded" />
        </div>
      </div>
    </main>
  );
}

async function BlogArticleContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const relatedPosts = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 2);

  return <BlogArticleView post={post} relatedPosts={relatedPosts} />;
}

export default function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-white print:block print:min-h-0 print:h-auto print:p-0 print:m-0 print:bg-white">
      <Suspense fallback={<BlogArticleSkeleton />}>
        <BlogArticleContent params={params} />
      </Suspense>
      <Footer />
    </div>
  );
}
