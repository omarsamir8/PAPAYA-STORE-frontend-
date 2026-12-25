"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, CalendarDays, Leaf } from "lucide-react";
import { api, formatDate } from "@/lib/api";

type Post = { title: string; slug: string; excerpt: string; content: string; category: string; image: string; publishedAt?: string; createdAt: string };

export default function BlogPostPage({ slug }: { slug: string }) {
  const [post, setPost] = useState<Post | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api<{ data: { post: Post } }>(`/blog/${encodeURIComponent(slug)}`, { auth: false })
      .then((result) => setPost(result.data.post))
      .catch((reason) => setError((reason as Error).message))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <main className="site-container min-h-[65vh] py-12"><div className="mx-auto h-[460px] max-w-5xl animate-pulse rounded-[26px] bg-surface" /></main>;
  if (!post) return <main className="site-container grid min-h-[60vh] place-items-center py-12"><section className="blog-empty-state"><BookOpen size={25} /><h1>We couldn&apos;t find that story.</h1><p>{error}</p><Link href="/blog" className="mt-5 inline-flex items-center gap-2 rounded-full bg-brand px-5 py-3 text-xs font-bold text-white"><ArrowLeft size={15} /> Back to the journal</Link></section></main>;

  return (
    <main className="site-container py-5 pb-14 sm:py-8">
      <nav aria-label="Breadcrumb" className="mx-auto mb-5 flex max-w-5xl items-center gap-2 text-[11px] text-muted">
        <Link href="/" className="hover:text-brand">Home</Link><span>/</span>
        <Link href="/blog" className="hover:text-brand">Journal</Link><span>/</span>
        <span className="truncate text-foreground">{post.title}</span>
      </nav>
      <article className="blog-article mx-auto max-w-5xl">
        <section className="blog-article-hero">
          <header className="blog-article-heading">
            <span className="blog-section-kicker"><Leaf size={13} /> {post.category}</span>
            <h1>{post.title}</h1>
            <p>{post.excerpt}</p>
            <span className="blog-article-date"><CalendarDays size={14} /> {formatDate(post.publishedAt || post.createdAt)}</span>
            <Link href="/blog" className="blog-article-back"><ArrowLeft size={14} /> All journal stories</Link>
          </header>
          <div className="blog-article-image">
            <Image src={post.image} alt={post.title} fill priority unoptimized sizes="(max-width:700px) 100vw, 45vw" />
            <span className="blog-article-image-caption"><Leaf size={13} /> A little goodness, every day</span>
          </div>
        </section>
        <div className="blog-article-content">
          <span className="blog-article-content-label">THE STORY</span>
          {post.content.split(/\n\s*\n/).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          <aside className="blog-reading-note"><span><BookOpen size={17} /></span><p><strong>Thoughtfully shared by PAPAYA</strong><small>Simple ideas for a naturally good everyday.</small></p></aside>
        </div>
        <footer className="blog-article-footer"><span><Leaf size={16} /> Made for your everyday table</span><Link href="/blog">More stories <ArrowRight size={14} /></Link></footer>
      </article>
    </main>
  );
}
