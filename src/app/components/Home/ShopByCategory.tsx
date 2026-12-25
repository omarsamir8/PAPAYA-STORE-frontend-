"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ChevronLeft, ChevronRight, Leaf, Package } from "lucide-react";
import { api } from "@/lib/api";

interface CategoryCard { _id: string; name: string; slug?: string; description?: string; productCount: number; image?: string }
type ApiResponse = { data: { categories: CategoryCard[] } };

const fallbackImage = (name: string) => name.toLowerCase().includes("oat") ? "/Assets/Oats.jfif" : name.toLowerCase().includes("choc") ? "/Assets/Chocolate.jfif" : name.toLowerCase().includes("nut") ? "/Assets/Nuts.jfif" : "/Assets/Dates.jfif";

export default function ShopByCategory() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [categories, setCategories] = useState<CategoryCard[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api<ApiResponse>("/category/getAll?limit=20", { auth: false })
      .then((response) => { if (active) setCategories(response.data.categories || []); })
      .catch(() => { if (active) setCategories([]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const scrollCategories = (direction: "left" | "right") => {
    scrollRef.current?.scrollBy({ left: direction === "right" ? 320 : -320, behavior: "smooth" });
  };

  return <section className="w-full overflow-hidden bg-background py-8 lg:py-11"><div className="site-container">
    <div className="mb-6 flex items-end justify-between gap-4 sm:mb-8"><div><p className="text-[10px] font-bold tracking-[.18em] text-accent">FIND YOUR FAVORITES</p><h2 className="mt-2 font-serif text-[28px] font-bold leading-tight tracking-[-.02em] text-foreground sm:text-[34px] lg:text-[38px]">Shop by category</h2><p className="mt-1.5 text-xs text-muted sm:text-sm">Explore the good things we picked for you.</p></div><div className="flex shrink-0 items-center gap-2"><button type="button" aria-label="Previous categories" onClick={() => scrollCategories("left")} className="hidden h-9 w-9 items-center justify-center rounded-full border border-[#e7e3d8] bg-[#fffdf9] text-[#61764a] transition hover:border-[#cfd8c0] hover:bg-[#f2f5ec] sm:flex"><ChevronLeft size={17}/></button><button type="button" aria-label="Next categories" onClick={() => scrollCategories("right")} className="hidden h-9 w-9 items-center justify-center rounded-full border border-[#e7e3d8] bg-[#fffdf9] text-[#61764a] transition hover:border-[#cfd8c0] hover:bg-[#f2f5ec] sm:flex"><ChevronRight size={17}/></button><Link href="/shop" className="group ml-1 inline-flex items-center gap-1.5 text-xs font-bold text-brand transition hover:text-brand-dark sm:text-sm">View all <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5"/></Link></div></div>
    <div ref={scrollRef} className="motion-stagger flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-5 lg:grid lg:grid-flow-col lg:auto-cols-[calc((100%-60px)/4)] lg:grid-rows-1 lg:overflow-x-auto">
      {loading ? Array.from({ length: 4 }, (_, index) => <div key={index} className="h-[285px] w-[82vw] max-w-[300px] shrink-0 animate-pulse rounded-[20px] bg-[#eeeae0] sm:w-[300px] lg:w-full"/>) : categories.map((category) => {
        const categorySlug = category.slug?.trim() || category.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        return <Link key={category._id} href={`/shop?category=${encodeURIComponent(categorySlug)}`} className="category-feature-card group relative flex h-[285px] w-[82vw] max-w-[300px] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-[20px] border border-[#e8e3d7] bg-[#f0ede4] p-4 shadow-[0_5px_18px_rgba(68,52,32,.06)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_35px_rgba(55,46,29,.15)] sm:h-[305px] sm:w-[300px] sm:p-5 lg:w-full">
        <Image src={category.image || fallbackImage(category.name)} alt={`${category.name} collection`} fill sizes="(max-width:640px) 82vw, (max-width:1024px) 300px, 25vw" className="category-feature-image object-cover transition-transform duration-700 group-hover:scale-[1.06]"/>
        <div aria-hidden="true" className="category-feature-shade absolute inset-0"/>
        <div className="relative z-10 flex items-start justify-between gap-2"><span className="inline-flex items-center gap-1.5 rounded-full border border-white/35 bg-[#fffdf3]/90 px-2.5 py-1.5 text-[8px] font-bold tracking-[.12em] text-[#53683c] shadow-sm"><Leaf size={11}/> PAPAYA COLLECTION</span><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/40 bg-white/90 text-[#52683a] shadow-sm transition group-hover:bg-brand group-hover:text-white"><ArrowRight size={16}/></span></div>
        <div className="category-feature-copy relative z-10"><h3 className="font-serif text-[24px] font-bold leading-tight text-white drop-shadow-sm sm:text-[27px]">{category.name}</h3><p className="mt-1.5 line-clamp-2 min-h-[36px] max-w-[260px] text-[11px] leading-[1.55] text-white/90">{category.description?.trim() || `Discover our ${category.name.toLowerCase()} selection, thoughtfully chosen for your everyday.`}</p><div className="mt-3 flex items-center justify-between border-t border-white/30 pt-3"><span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-white/95"><Package size={13}/>{category.productCount} {category.productCount === 1 ? "product" : "products"}</span><span className="text-[9px] font-bold uppercase tracking-[.1em] text-white/90 transition group-hover:translate-x-0.5">Explore</span></div></div>
        </Link>;
      })}
    </div>
  </div></section>;
}
