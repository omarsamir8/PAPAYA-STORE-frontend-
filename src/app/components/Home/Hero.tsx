"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Leaf, PackageCheck, ShieldCheck, Sparkles } from "lucide-react";

const promises = [
  { label: "Thoughtfully sourced", icon: Leaf },
  { label: "Packed fresh", icon: PackageCheck },
  { label: "Made for everyday", icon: ShieldCheck },
];

export default function HeroSection() {
  return (
    <section className="w-full overflow-hidden bg-background pb-6 lg:pb-8">
      <div className="home-hero-canvas relative isolate flex w-full items-center overflow-hidden bg-[#f5f0e5]">
        <Image
          src="/Assets/newhero.webp"
          alt="PAPAYA natural foods and wholesome oats"
          fill
          priority
          unoptimized
          sizes="100vw"
          className="home-hero-image"
        />
        <div aria-hidden="true" className="home-hero-overlay absolute inset-0" />

        <div className="home-hero-content site-container relative z-10 grid w-full grid-cols-1 items-center lg:grid-cols-12">
          <div className="home-hero-copy lg:col-span-6 xl:col-span-5">
            <span className="home-hero-eyebrow">
              <span><Sparkles size={13} /></span>
              NATURAL GOODNESS, EVERY DAY
            </span>
            <h1 className="home-hero-title">
              Nature’s <em>goodness</em>
              <br className="hidden sm:block" /> in every bite.
            </h1>
            <p className="home-hero-description">
              Thoughtfully chosen natural foods to make your everyday feel a little better.
            </p>

            <div className="home-hero-actions">
              <Link href="/shop" className="home-hero-primary group">
                Shop the collection
                <span><ArrowRight size={16} /></span>
              </Link>
              <Link href="/about" className="home-hero-secondary">
                Our story <ArrowRight size={14} />
              </Link>
            </div>

            <div className="home-hero-promises" aria-label="PAPAYA promises">
              {promises.map(({ label, icon: Icon }) => (
                <span key={label}><Icon size={15} /> {label}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="home-hero-image-note">
          <span><Leaf size={15} /></span>
          <div><strong>Goodness, kept simple.</strong><small>Natural choices for your table</small></div>
        </div>
      </div>
    </section>
  );
}
