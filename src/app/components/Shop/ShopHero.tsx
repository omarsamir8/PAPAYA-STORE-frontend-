"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, Leaf, LoaderCircle, Sparkles } from "lucide-react";

export default function ProductsBanner() {
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    let timer: number | undefined;

    const refreshHero = () => {
      setRefreshing(true);
      timer = window.setTimeout(() => setRefreshing(false), 650);
    };

    const storedRefresh = sessionStorage.getItem("papaya-shop-refresh");
    if (storedRefresh) {
      refreshHero();
    }

    window.addEventListener("papaya-shop-open", refreshHero);
    return () => {
      window.removeEventListener("papaya-shop-open", refreshHero);
      if (timer) window.clearTimeout(timer);
    };
  }, []);

  return (
    <section className="w-full bg-background pt-4 sm:pt-6">
      <div className="site-container">
        <div className={`shop-hero relative isolate overflow-hidden rounded-[24px] border border-[#e8e1d3] bg-[#f5f0e5] shadow-[0_18px_45px_rgba(60,48,30,.09)] transition-opacity duration-300 sm:rounded-[30px] ${refreshing ? "opacity-90" : "opacity-100"}`}>
          <Image
            src="/Assets/shophero.webp"
            alt="PAPAYA natural dates, oats and wholesome foods"
            fill
            priority
            unoptimized
            sizes="(max-width: 768px) 100vw, 1280px"
            className="shop-hero-image"
          />
          {refreshing && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#f5f0e5]/75 backdrop-blur-[2px]" role="status" aria-label="Refreshing shop">
              <div className="flex items-center gap-2 rounded-full border border-white/80 bg-white/90 px-5 py-3 text-sm font-bold text-brand shadow-lg">
                <LoaderCircle size={18} className="animate-spin" />
                Opening the shop…
              </div>
            </div>
          )}
          <div className="shop-hero-content relative z-10 flex min-h-[390px] max-w-[590px] flex-col items-start justify-center px-6 py-10 sm:min-h-[430px] sm:px-10 lg:min-h-[460px] lg:px-14">
            <span className="shop-hero-eyebrow"><Leaf size={14}/> THE PAPAYA COLLECTION</span>
            <h1 className="shop-hero-title">Good food,<br/><span>made with care.</span></h1>
            <p className="shop-hero-description">Thoughtfully selected natural foods to make your everyday feel a little better.</p>
            <div className="shop-hero-points"><span><i/> Naturally sourced</span><span><i/> Packed with care</span></div>
            <Link href="#shop-products" className="shop-hero-cta">Explore the collection <ArrowDown size={15}/></Link>
            <span className="shop-hero-note"><Sparkles size={13}/> Simple ingredients. Good things.</span>
          </div>
        </div>
      </div>
    </section>
  );
}
