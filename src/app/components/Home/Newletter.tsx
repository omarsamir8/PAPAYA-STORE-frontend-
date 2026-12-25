"use client";

import React, { useState } from "react";
import { api } from "@/lib/api";

export default function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "subscribed" | "error">("idle");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim()) return;
    setBusy(true);
    try {
      await api("/newsletter", { method: "POST", auth: false, body: JSON.stringify({ email }) });
      setStatus("subscribed");
      setEmail("");
      setTimeout(() => setStatus("idle"), 3500);
    } catch { setStatus("error"); }
    finally { setBusy(false); }
  };

  return (
    <section className="w-full bg-background py-6 lg-py-8">
      {/* Full-width Olive Green Top-Rounded Banner */}
      <div className="relative w-full rounded-t-[26px] sm:rounded-[32px] bg-gradient-to-r from-brand via-brand to-brand-dark overflow-hidden shadow-[0_-4px_20px_rgba(45,58,20,0.08)]">
        {/* Subtle Botanical Leaves Watermark on the Left */}
        <svg
          aria-hidden="true"
          viewBox="0 0 320 180"
          fill="none"
          className="pointer-events-none absolute left-0 top-0 h-full w-[260px] sm:w-[340px] opacity-25"
        >
          <path
            d="M-20 160C30 90 110 55 190 65C135 125 60 165 -20 160Z"
            fill="#8CA354"
          />
          <path
            d="M20 40C75 10 145 15 205 52C145 75 75 72 20 40Z"
            fill="#7A9145"
          />
          <path
            d="M85 180C120 125 180 95 250 105C205 155 145 182 85 180Z"
            fill="#6D843B"
          />
        </svg>

        {/* Main Content Container */}
        <div className="site-container relative z-10 flex flex-col items-center justify-between gap-6 py-8 sm:py-10 lg:flex-row lg:gap-10">
          {/* Left Side: Botanical Envelope Illustration + Text */}
          <div className="flex items-center gap-4 sm:gap-5 text-left">
            {/* Custom Leaf-Styled Envelope SVG */}
            <div className="shrink-0 w-[54px] h-[48px] sm:w-[62px] sm:h-[54px] flex items-center justify-center">
              <svg
                viewBox="0 0 68 58"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-full h-full drop-shadow-sm"
              >
                {/* Decorative Leaf Sprouting Behind Top-Right */}
                <path
                  d="M44 19C49 11 57 7 65 8C62 16 55 22 46 23"
                  fill="#8EA456"
                />
                {/* Envelope Body */}
                <rect
                  x="6"
                  y="14"
                  width="48"
                  height="34"
                  rx="7"
                  fill="#B4C27D"
                  fillOpacity="0.85"
                />
                {/* Envelope Top Flap (Warm Golden-Olive) */}
                <path
                  d="M8 16.5L28.2 31.5C29.3 32.3 30.7 32.3 31.8 31.5L52 16.5C50.8 14.9 48.9 14 46.8 14H13.2C11.1 14 9.2 14.9 8 16.5Z"
                  fill="#D6BE7A"
                />
                {/* Envelope Inner Fold Lines */}
                <path
                  d="M8 17L30 32.5L52 17"
                  stroke="#526729"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M9 45L22 31M51 45L38 31"
                  stroke="#526729"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
                {/* Small Leaf Tail Bottom-Right */}
                <path
                  d="M48 45C52 46 56 49 58 53C53 52 49 49 47 46"
                  fill="#8EA456"
                />
              </svg>
            </div>

            {/* Heading & Subtext */}
            <div>
              <h2 className="text-[21px] sm:text-[25px] lg:text-[27px] font-semibold text-white tracking-[-0.01em] leading-snug">
                Subscribe to Our Newsletter
              </h2>
              <p className="text-[13.5px] sm:text-[15px] text-white font-normal mt-0.5">
                Get the latest updates &amp; special offers
              </p>
            </div>
          </div>

          {/* Right Side: Email Input + Subscribe Button */}
          <form
            onSubmit={handleSubmit}
            className="w-full lg:w-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-3.5"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              aria-label="Your email address"
              className="w-full sm:w-[300px] md:w-[340px] h-[50px] sm:h-[52px] px-5 rounded-[13px] bg-surface text-foreground text-[14.5px] placeholder:text-muted shadow-[0_2px_10px_rgba(0,0,0,0.06)] focus:outline-none focus:ring-2 focus:ring-[#C5D696] transition-all"
            />

            <button
              type="submit"
              className="h-[50px] sm:h-[52px] px-8 rounded-[13px] bg-brand hover:bg-brand active:scale-[0.99] text-white text-[15px] font-semibold tracking-[0.01em] shadow-[0_4px_12px_rgba(32,42,14,0.18)] transition-all duration-200 shrink-0 cursor-pointer"
            >
              {status === "subscribed" ? "Subscribed ✓" : status === "error" ? "Try again" : busy ? "Subscribing…" : "Subscribe"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
