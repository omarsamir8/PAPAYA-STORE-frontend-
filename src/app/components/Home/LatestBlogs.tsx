"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, BookOpen, CalendarDays } from "lucide-react";
import MotionCard from "../motion/MotionCard";
import { api, formatDate } from "@/lib/api";

type BlogPost = {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  image: string;
  publishedAt?: string;
  createdAt: string;
};

export default function LatestBlogs() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api<{ data: { posts: BlogPost[] } }>("/blog?limit=3", { auth: false })
      .then(({ data }) => {
        if (!active) return;
        const latest = [...(data.posts || [])]
          .sort((a, b) => new Date(b.publishedAt || b.createdAt).getTime() - new Date(a.publishedAt || a.createdAt).getTime())
          .slice(0, 3);
        setPosts(latest);
      })
      .catch(() => { if (active) setPosts([]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  if (!loading && posts.length === 0) return null;

  return (
    <section className="w-full overflow-hidden bg-[#f1eee5] py-12 sm:py-16 lg:py-20" aria-labelledby="latest-blogs-title">
      <div className="site-container">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4 sm:mb-9">
          <div>
            <p className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.2em] text-[#9a7048]"><BookOpen size={14} /> The PAPAYA journal</p>
            <h2 id="latest-blogs-title" className="mt-2 font-serif text-[28px] font-bold tracking-[-.03em] text-[#302e25] sm:text-[36px]">A little inspiration</h2>
            <p className="mt-1.5 max-w-xl text-xs leading-6 text-[#777568] sm:text-sm">Fresh ideas, thoughtful ingredients, and good things to bring to your table.</p>
          </div>
          <Link href="/blog" className="group inline-flex shrink-0 items-center gap-2 rounded-full border border-[#d9d7c9] bg-[#fffdf8] px-4 py-2.5 text-xs font-bold text-[#536638] transition hover:border-[#536638]/40 hover:bg-white">Explore the journal <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" /></Link>
        </div>

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading latest stories">
            {[1, 2, 3].map((item) => <div key={item} className="overflow-hidden rounded-[20px] border border-[#e5e1d5] bg-[#fffdf9]"><div className="aspect-[16/10] animate-pulse bg-[#e8e4d9]" /><div className="space-y-3 p-5"><div className="h-3 w-1/3 animate-pulse rounded bg-[#e8e4d9]" /><div className="h-5 w-4/5 animate-pulse rounded bg-[#e8e4d9]" /><div className="h-10 animate-pulse rounded bg-[#e8e4d9]" /></div></div>)}
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post, index) => (
              <MotionCard as="article" key={post._id} delay={index * 0.06} className="group h-full overflow-hidden rounded-[20px] border border-[#e5e1d5] bg-[#fffdf9] shadow-[0_5px_20px_rgba(68,52,32,.045)] transition-shadow duration-300 hover:shadow-[0_16px_36px_rgba(68,52,32,.12)]">
                <Link href={`/blog/${post.slug}`} aria-label={`Read ${post.title}`} className="relative block aspect-[16/10] overflow-hidden bg-[#e8e4d9]">
                  <Image src={post.image} alt={post.title} fill unoptimized sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 33vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.045]" />
                  <span className="absolute left-4 top-4 rounded-full border border-white/70 bg-[#fffdf8]/95 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[.1em] text-[#536638]">{post.category}</span>
                </Link>
                <div className="flex min-h-[205px] flex-col p-4 sm:p-5">
                  <p className="mb-3 inline-flex items-center gap-1.5 text-[10px] text-[#898777]"><CalendarDays size={12} className="text-[#748258]" />{formatDate(post.publishedAt || post.createdAt)}</p>
                  <Link href={`/blog/${post.slug}`}><h3 className="line-clamp-2 font-serif text-[19px] font-bold leading-snug text-[#34342b] transition-colors group-hover:text-[#536638]">{post.title}</h3></Link>
                  <p className="mt-2 line-clamp-2 text-xs leading-[1.7] text-[#777568]">{post.excerpt}</p>
                  <Link href={`/blog/${post.slug}`} className="mt-auto inline-flex items-center gap-1.5 border-t border-[#efede6] pt-4 text-[11px] font-bold text-[#536638]">Read the story <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" /></Link>
                </div>
              </MotionCard>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
