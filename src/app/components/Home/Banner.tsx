"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function HealthyBannerSection() {
  return (
    <section className="w-full bg-background py-6 lg:py-8">
      <div className="site-container">
        <div className="relative flex min-h-[280px] items-center overflow-hidden rounded-[24px] shadow-[0_8px_28px_rgba(68,52,32,0.08)] sm:min-h-[360px] lg:min-h-[410px]">
          <Image
            src="/Assets/newhero2.webp"
            alt="PAPAYA healthy natural products"
            fill
            priority
            sizes="(max-width: 1440px) 100vw, 1440px"
            className="object-cover object-center"
          />

          <div className="home-hero-copy relative z-10 max-w-[580px] px-7 sm:px-12 lg:px-16">
            <span className="mb-3 inline-flex items-center gap-2 text-[10px] font-bold tracking-[.2em] text-brand sm:text-xs">
              <i className="h-1.5 w-1.5 rounded-full bg-brand" /> NATURALLY GOOD
            </span>
            <h2
              style={{ fontFamily: "var(--font-serif), Georgia, serif" }}
              className="text-[42px] font-bold leading-[1.02] tracking-[-0.035em] text-[#29321e] sm:text-[58px] lg:text-[68px]"
            >
              PAPAYA
            </h2>
            <p className="mt-3 max-w-[340px] text-sm leading-6 text-[#575747] sm:text-base">
              Wholesome natural foods for brighter, better everyday living.
            </p>

            <Link
              href="/about"
              className="group mt-6 inline-flex items-center gap-2.5 rounded-full bg-brand px-7 py-3.5 text-[13px] font-semibold text-white shadow-[0_6px_18px_rgba(79,99,40,0.28)] transition-all duration-200 hover:bg-brand-dark active:scale-[0.99]"
            >
              <span>Discover our collection</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
