"use client";

import React from "react";
import Link from "next/link";

interface FooterLink {
  label: string;
  href: string;
}

const quickLinks: FooterLink[] = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

const customerCareLinks: FooterLink[] = [
  { label: "FAQ", href: "/faq" },
  { label: "Shipping", href: "/shipping" },
  { label: "Returns", href: "/returns" },
  { label: "Track Order", href: "/track-order" },
];

export default function Footer() {
  return (
    <footer className="w-full bg-gradient-to-b from-surface-soft to-surface-soft text-foreground">
      {/* Main Footer Columns */}
      <div className="site-container pt-12 pb-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 items-start">
          {/* Column 1: Brand Logo + Social Icons (4 cols on desktop) */}
          <div className="lg:col-span-4 flex flex-col items-start">
            {/* PAPAYA Botanical Logo */}
            <Link href="/" className="flex items-center gap-2.5 group">
              <svg
                width="44"
                height="40"
                viewBox="0 0 46 42"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="transition-transform duration-200 group-hover:scale-105"
              >
                {/* Left Leaf */}
                <path
                  d="M19.5 29.5C11.5 28.5 5.5 21.5 5 11.5C13.5 11.5 20.5 17 20.5 26.5"
                  fill="#5A6E31"
                />
                <path
                  d="M7.5 14C12.5 17.5 16.5 22.5 19.5 28.5"
                  stroke="#FAF0E2"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
                {/* Top Center Small Leaf */}
                <path
                  d="M22.5 19C19 14.5 19.5 8.5 24 4C28 8.5 28 14.5 23.5 19"
                  fill="#687D3B"
                />
                <path
                  d="M24 6.5C24 11 23.8 14.5 23.2 18.5"
                  stroke="#FAF0E2"
                  strokeWidth="1.1"
                  strokeLinecap="round"
                />
                {/* Right Leaf */}
                <path
                  d="M22 33.5C23 23.5 30 16.5 40 16C40 26.5 33.5 33.5 23.5 34.5"
                  fill="#53662C"
                />
                <path
                  d="M37.5 18.5C32 22.5 27 27.5 23 33.5"
                  stroke="#FAF0E2"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
                {/* Stem */}
                <path
                  d="M20.5 28.5C21.5 32.5 21.5 36.5 20.5 39.5"
                  stroke="#53662C"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>

              <div className="flex flex-col items-center leading-none">
                <span className="text-[24px] font-bold tracking-[0.05em] text-foreground">
                  PAPAYA
                </span>
                <span className="text-[11px] font-medium tracking-[0.02em] text-ink-soft mt-0.5">
                  Naturally Good
                </span>
              </div>
            </Link>

            {/* Social Media Icons Row */}
            <div className="mt-6 flex items-center gap-3.5">
              {/* Facebook */}
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="w-8 h-8 rounded-full bg-brand hover:bg-brand-dark text-surface-soft flex items-center justify-center transition-colors"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M13.5 21v-8.2h2.7l.4-3.2h-3.1V7.6c0-.9.3-1.6 1.6-1.6h1.7V3.1c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.2v2.4H7.7v3.2h2.7V21h3.1z" />
                </svg>
              </a>

              {/* Instagram */}
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="w-8 h-8 rounded-[9px] border-[2px] border-brand text-brand hover:bg-brand hover:text-surface-soft flex items-center justify-center transition-colors"
              >
                <svg
                  className="w-4 h-4 stroke-current"
                  viewBox="0 0 24 24"
                  fill="none"
                  strokeWidth="2.1"
                >
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle
                    cx="17.5"
                    cy="6.5"
                    r="1"
                    fill="currentColor"
                    stroke="none"
                  />
                </svg>
              </a>

              {/* YouTube */}
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
                className="w-8 h-8 rounded-[9px] bg-brand hover:bg-brand-dark text-surface-soft flex items-center justify-center transition-colors"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5a2.7 2.7 0 0 0-1.9 1.9C2 8.9 2 12 2 12s0 3.1.4 4.8a2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9c.4-1.7.4-4.8.4-4.8s0-3.1-.4-4.8zM10 15V9l5.2 3-5.2 3z" />
                </svg>
              </a>

              {/* X (Twitter) */}
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="X"
                className="w-8 h-8 text-brand hover:text-brand-dark flex items-center justify-center transition-colors"
              >
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links (2.5 cols) */}
          <div className="lg:col-span-2 flex flex-col items-start">
            <h3 className="text-[16px] sm:text-[17px] font-bold text-foreground mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2.5">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-[14px] sm:text-[14.5px] font-medium text-ink-soft hover:text-brand transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Customer Care (3 cols) */}
          <div className="lg:col-span-3 flex flex-col items-start">
            <h3 className="text-[16px] sm:text-[17px] font-bold text-foreground mb-4">
              Customer Care
            </h3>
            <ul className="space-y-2.5">
              {customerCareLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-[14px] sm:text-[14.5px] font-medium text-ink-soft hover:text-brand transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact Us (3 cols) */}
          <div className="lg:col-span-3 flex flex-col items-start">
            <h3 className="text-[16px] sm:text-[17px] font-bold text-foreground mb-4">
              Contact Us
            </h3>
            <ul className="space-y-3.5">
              {/* Phone */}
              <li>
                <a
                  href="tel:+20123456789"
                  className="flex items-center gap-3 text-[14px] sm:text-[14.5px] font-medium text-ink-soft hover:text-brand transition-colors"
                >
                  <span className="w-7 h-7 rounded-full border border-brand/40 bg-brand/10 text-brand flex items-center justify-center shrink-0">
                    <svg
                      className="w-3.5 h-3.5 stroke-current"
                      viewBox="0 0 24 24"
                      fill="none"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                    </svg>
                  </span>
                  <span>+20 123 456 789</span>
                </a>
              </li>

              {/* Email */}
              <li>
                <a
                  href="mailto:hello@papaya.com"
                  className="flex items-center gap-3 text-[14px] sm:text-[14.5px] font-medium text-ink-soft hover:text-brand transition-colors"
                >
                  <span className="w-7 h-7 rounded-full border border-brand/40 bg-brand/10 text-brand flex items-center justify-center shrink-0">
                    <svg
                      className="w-3.5 h-3.5 stroke-current"
                      viewBox="0 0 24 24"
                      fill="none"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="3" y="5" width="18" height="14" rx="3" />
                      <path d="M3 8l9 6 9-6" />
                    </svg>
                  </span>
                  <span>hello@papaya.com</span>
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Copyright & Payment Methods Strip */}
      <div className="border-t border-border">
        <div className="site-container flex flex-col items-center justify-between gap-4 py-5 sm:flex-row">
          {/* Copyright */}
          <p className="text-[13px] sm:text-[13.5px] font-medium text-ink-soft">
            © 2025 PAPAYA. All rights reserved.
          </p>

          {/* Payment Badges (VISA, Mastercard, Stripe) */}
          <div className="flex items-center gap-2.5">
            {/* VISA Badge */}
            <div className="h-[28px] px-2.5 rounded-[5px] bg-surface border border-border shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex items-center justify-center">
              <span className="text-[12.5px] font-extrabold italic tracking-tight text-[#1A1F71]">
                VISA
              </span>
            </div>

            {/* Mastercard Badge */}
            <div className="h-[28px] px-2.5 rounded-[5px] bg-surface border border-border shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex items-center justify-center">
              <div className="flex items-center">
                <span className="w-3.5 h-3.5 rounded-full bg-[#EB001B]" />
                <span className="w-3.5 h-3.5 rounded-full bg-[#F79E1B] -ml-1.5 opacity-90" />
              </div>
            </div>

            {/* Stripe Badge */}
            <div className="h-[28px] px-2.5 flex items-center justify-center">
              <span className="text-[15px] font-bold tracking-[-0.03em] text-[#635BFF]">
                stripe
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
