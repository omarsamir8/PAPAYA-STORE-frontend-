"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  LayoutGrid,
  Mail,
} from "lucide-react";
import MotionCard from "../motion/MotionCard";
import { api, formatDate } from "@/lib/api";

type BlogPost = {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  image: string;
  featured: boolean;
  publishedAt?: string;
  createdAt: string;
};

export default function BlogSection() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Posts");
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [subscribeBusy, setSubscribeBusy] = useState(false);
  const [subscribeError, setSubscribeError] = useState("");

  useEffect(() => {
    api<{ data: { posts: BlogPost[] } }>("/blog?limit=100", { auth: false })
      .then((result) => setPosts(result.data.posts || []))
      .catch((reason) => setError((reason as Error).message))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(
    () => ["All Posts", ...new Set(posts.map((post) => post.category).filter(Boolean))],
    [posts],
  );
  const visiblePosts = selectedCategory === "All Posts"
    ? posts
    : posts.filter((post) => post.category === selectedCategory);

  async function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubscribeBusy(true);
    setSubscribeError("");
    try {
      await api("/newsletter", { method: "POST", auth: false, body: JSON.stringify({ email }) });
      setSubscribed(true);
      setEmail("");
    } catch (reason) {
      setSubscribeError((reason as Error).message);
    } finally {
      setSubscribeBusy(false);
    }
  }

  const featured = posts.find((post) => post.featured) || posts[0];

  return (
    <main className="blog-page min-h-screen overflow-x-hidden bg-background text-foreground">
      <section className="site-container pt-4 sm:pt-6">
        <div className="blog-hero relative isolate overflow-hidden rounded-[24px] border border-[#e8e1d3] bg-[#f4f0e7] shadow-[0_18px_45px_rgba(60,48,30,.09)] sm:rounded-[30px]">
          <Image src="/Assets/bloghero.webp" alt="PAPAYA oats and dates in a calm, natural kitchen" fill priority unoptimized sizes="(max-width:768px) 100vw,1280px" className="blog-hero-image" />
          <div className="blog-hero-content relative z-10 flex min-h-[440px] max-w-[650px] flex-col items-start justify-center px-6 py-10 sm:min-h-[470px] sm:px-10 lg:min-h-[500px] lg:px-14">
            <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-1.5 text-[11px] font-medium text-[#686452]"><Link href="/" className="transition hover:text-brand">Home</Link><ChevronRight size={13} /><span className="font-semibold text-[#3d4131]">Journal</span></nav>
            <span className="blog-hero-eyebrow"><BookOpen size={14} /> THE PAPAYA JOURNAL</span>
            <h1 className="blog-hero-title">Fresh ideas<br /><span>for every day.</span></h1>
            <p className="blog-hero-copy">Recipes, ingredient stories and simple inspiration for a naturally good life.</p>
            <Link href="#journal" className="blog-hero-link">Explore the stories <ArrowRight size={15} /></Link>
          </div>
          <div className="blog-hero-note"><span><BookOpen size={14} /></span><div><small>READ, MAKE, ENJOY</small><strong>Good things start at the table.</strong></div></div>
        </div>
      </section>

      <section id="journal" className="site-container scroll-mt-24 py-10 sm:py-14 lg:py-16">
        {featured && <Link href={`/blog/${featured.slug}`} className="blog-featured-story"><span className="blog-featured-copy"><span className="blog-section-kicker"><BookOpen size={13} /> EDITOR&apos;S PICK · {featured.category}</span><strong>{featured.title}</strong><span>{featured.excerpt}</span><small>Read the story <ArrowRight size={13} /></small></span></Link>}
        <div className="mb-6 mt-10 flex flex-wrap items-end justify-between gap-4"><div><span className="blog-section-kicker">FROM THE PAPAYA JOURNAL</span><h2 className="mt-2 font-serif text-[28px] font-bold tracking-[-.025em] sm:text-[34px]">Stories worth sharing.</h2><p className="mt-1.5 text-xs text-muted sm:text-sm">A little inspiration for your kitchen and everyday routine.</p></div><span className="hidden items-center gap-2 rounded-full border border-[#e9e5da] bg-[#fffdf9] px-3.5 py-2 text-[10px] font-semibold text-[#747365] sm:inline-flex"><BookOpen size={14} className="text-brand" /> Notes on naturally good living</span></div>
        <div className="blog-filter-bar"><div className="blog-filter-label"><LayoutGrid size={14} /><span>Browse topics</span></div><div className="blog-filter-list">{categories.map((category) => <button type="button" key={category} onClick={() => setSelectedCategory(category)} aria-pressed={selectedCategory === category} className={`blog-filter-chip ${selectedCategory === category ? "active" : ""}`}>{category}</button>)}</div></div>
        {error ? <div role="alert" className="blog-empty-state mt-6"><BookOpen size={20} /><h3>Stories are taking a little break.</h3><p>{error}</p></div> : loading ? <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{[1, 2, 3].map((item) => <div key={item} className="h-80 animate-pulse rounded-[18px] bg-surface" />)}</div> : visiblePosts.length ? <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">{visiblePosts.map((post, index) => <MotionCard as="article" key={post._id} delay={index * 0.05} className="blog-post-card group flex h-full flex-col overflow-hidden rounded-[18px] border border-[#e9e5da] bg-[#fffdf9] shadow-[0_5px_20px_rgba(68,52,32,.045)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_15px_35px_rgba(68,52,32,.12)]"><Link href={`/blog/${post.slug}`} className="blog-post-image relative block aspect-[16/10] overflow-hidden bg-[#f2efe7]" aria-label={`Read ${post.title}`}><Image src={post.image} alt={post.title} fill unoptimized sizes="(max-width:640px) 100vw, (max-width:1280px) 50vw, 33vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.045]" /><span className="blog-post-category">{post.category}</span></Link><div className="flex flex-1 flex-col p-4 sm:p-5"><div className="mb-3 flex items-center gap-1.5 text-[9px] font-medium text-[#898777]"><CalendarDays size={12} className="text-[#748258]" />{formatDate(post.publishedAt || post.createdAt)}</div><Link href={`/blog/${post.slug}`}><h3 className="line-clamp-2 min-h-[42px] font-serif text-[18px] font-bold leading-[1.25] text-[#34342b] transition-colors group-hover:text-brand sm:text-[19px]">{post.title}</h3></Link><p className="mt-2 line-clamp-3 min-h-[54px] text-[11px] leading-[1.7] text-[#777568]">{post.excerpt}</p><div className="mt-auto border-t border-[#efede6] pt-3.5"><Link href={`/blog/${post.slug}`} className="inline-flex items-center gap-1.5 text-[10px] font-bold text-[#5d7244]">Read the story <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" /></Link></div></div></MotionCard>)}</div> : <div className="blog-empty-state mt-6"><span><BookOpen size={20} /></span><h3>More stories are on the way.</h3><p>{posts.length ? `We’re preparing something for ${selectedCategory.toLowerCase()}.` : "New stories will appear here as soon as they are published."}</p>{posts.length > 0 && <button type="button" onClick={() => setSelectedCategory("All Posts")}>Browse all stories <ArrowRight size={13} /></button>}</div>}
      </section>

      <section className="site-container pb-12 sm:pb-16"><div className="blog-newsletter"><span className="blog-newsletter-icon"><Mail size={20} /></span><div className="blog-newsletter-copy"><span className="blog-section-kicker">A NOTE FROM PAPAYA</span><h2>Good things in your inbox.</h2><p>Get new recipes, ingredient notes and occasional offers from PAPAYA.</p></div>{subscribed ? <div className="blog-subscribed"><CheckCircle2 size={17} /> You&apos;re on the list. Thank you!</div> : <form onSubmit={subscribe} className="blog-newsletter-form"><input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Your email address" aria-label="Your email address" /> <button type="submit" disabled={subscribeBusy}>{subscribeBusy ? "Subscribing…" : <>Subscribe <ArrowRight size={14} /></>}</button>{subscribeError && <p role="alert" className="blog-subscribe-error">{subscribeError}</p>}</form>}</div></section>
    </main>
  );
}
