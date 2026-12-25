"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { api } from "@/lib/api";
import {
  ChevronRight,
  Phone,
  Mail,
  MapPin,
  ChevronDown,
  Send,
  CheckCircle2,
  Leaf,
} from "lucide-react";

interface ContactFormData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export default function ContactSection() {
  const [formData, setFormData] = useState<ContactFormData>({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [messageSent, setMessageSent] = useState(false);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [contactBusy, setContactBusy] = useState(false);
  const [contactError, setContactError] = useState("");
  const [subscribeBusy, setSubscribeBusy] = useState(false);
  const [subscribeError, setSubscribeError] = useState("");

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      subject: formData.subject.trim(),
      message: formData.message.trim(),
    };
    if (!payload.name || !payload.email || !payload.message) {
      setContactError("Please add your name, email, and message before sending.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
      setContactError("Please enter a valid email address.");
      return;
    }
    setContactBusy(true);
    setContactError("");
    try {
      await api("/contact", {
        method: "POST",
        auth: false,
        body: JSON.stringify(payload),
      });
      setMessageSent(true);
      setFormData({ name: "", email: "", subject: "", message: "" });
    } catch (error) {
      setContactError(
        error instanceof Error
          ? error.message
          : "Could not send your message. Please try again.",
      );
    } finally {
      setContactBusy(false);
    }
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribeBusy(true);
    setSubscribeError("");
    try {
      await api("/newsletter", {
        method: "POST",
        auth: false,
        body: JSON.stringify({ email }),
      });
      setSubscribed(true);
      setEmail("");
    } catch (error) {
      setSubscribeError(
        error instanceof Error
          ? error.message
          : "Could not subscribe. Please try again.",
      );
    } finally {
      setSubscribeBusy(false);
    }
  };

  return (
    <section className="relative w-full overflow-hidden bg-background pb-12">
      <div className="site-container pt-4 sm:pt-6">
        <div className="contact-hero">
          <div className="contact-hero-copy" data-gsap-hero>
            <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-1.5 text-[11px] font-medium text-muted">
              <Link href="/" className="transition-colors hover:text-brand-dark">Home</Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="font-semibold text-brand-dark">Contact</span>
            </nav>
            <span className="contact-eyebrow"><Mail size={14} /> WE&apos;RE HERE TO HELP</span>
            <h1 className="contact-hero-title">Let&apos;s talk about<br /><span>the good stuff.</span></h1>
            <p className="contact-hero-description">Questions about an order, our products, or just want to say hello? Send us a note and the PAPAYA team will be happy to help.</p>
            <a href="#contact-form" className="contact-hero-cta">Send us a message <Send size={14} /></a>
          </div>
          <div className="contact-hero-visual">
            <Image src="/Assets/contactushero.webp" alt="PAPAYA natural foods arranged on a warm, sunlit table" fill priority unoptimized sizes="(max-width: 767px) 100vw, 50vw" />
            <div className="contact-image-caption"><span><Leaf size={15} /></span><strong>Good food. Thoughtful care.</strong></div>
          </div>
        </div>
      </div>

      {/* ================= CONTACT DETAILS & MESSAGE FORM ================= */}
      <div className="relative z-20  px-6 sm:px-8 lg:px-14 pt-7">
        <div className="motion-stagger mx-auto grid max-w-[1180px] grid-cols-1 items-stretch gap-5 lg:grid-cols-12 lg:gap-6">
          {/* CONTACT DETAILS */}
          <div className="contact-details contact-info-card motion-card motion-reveal rounded-2xl border border-border bg-surface p-6 shadow-[0_6px_24px_-6px_rgba(45,51,25,0.06)] sm:p-7 lg:col-span-4">
            <div className="contact-info-heading">
              <span>HERE FOR YOU</span>
              <h2>Let&apos;s connect.</h2>
              <p>Reach out in the way that works best for you.</p>
            </div>
            <div className="contact-info-list">
              <div className="contact-info-row contact-info-phone">
                <span className="contact-info-icon"><Phone size={18} /></span>
                <div><small>CALL OUR TEAM</small><a href="tel:+201558849371">+201558849371</a><span>Tap the number to call</span></div>
              </div>
              <div className="contact-info-row">
                <span className="contact-info-icon"><Mail size={18} /></span>
                <div><small>EMAIL US</small><a href="mailto:hello@papaya.com">hello@papaya.com</a><span>We usually reply within 24h</span></div>
              </div>
              <div className="contact-info-row">
                <span className="contact-info-icon"><MapPin size={18} /></span>
                <div><small>OUR LOCATION</small><strong>Cairo, Egypt</strong><span>Serving customers across Egypt</span></div>
              </div>
            </div>
            <div className="contact-info-hours"><span className="contact-hours-dot" /><span><strong>Customer care hours</strong><small>Sunday – Thursday · 9:00 AM – 6:00 PM</small></span></div>
          </div>
          {/* CENTER CARD: Elevated "Send Us a Message" Form (Overlaps hero slightly on desktop) */}
          <div id="contact-form" className="contact-form-card motion-card motion-reveal rounded-2xl border border-border bg-surface p-6 shadow-[0_14px_34px_-8px_rgba(45,51,25,0.1)] sm:p-7 lg:col-span-8">
            <div className="border-b border-border pb-4">
              <h2 className="text-xl font-bold tracking-tight text-foreground">
                Send Us a Message
              </h2>
              <p className="mt-1 text-xs text-muted">
                Share a few details and we&apos;ll get back to you as soon as possible.
              </p>
            </div>

            {messageSent ? (
              <div className="my-10 flex flex-col items-center justify-center rounded-xl border border-border bg-[#F4F8EC] px-6 py-10 text-center">
                <CheckCircle2 className="h-10 w-10 text-brand-dark" />
                <h3 className="mt-3 font-serif text-lg font-bold text-foreground">
                  Message Sent Successfully!
                </h3>
                <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted">
                  Thank you for reaching out to PAPAYA. Our team will reply to
                  your inquiry within 24 hours.
                </p>
                <button
                  type="button"
                  onClick={() => setMessageSent(false)}
                  className="mt-5 rounded-xl bg-brand-dark px-5 py-2 text-xs font-semibold text-white transition hover:bg-brand-dark cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="mt-5 space-y-4" aria-busy={contactBusy}>
                {/* Row 1: Your Name & Your Email */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-semibold text-foreground"
                    >
                      Your Name <span className="text-[#C85A32]">*</span>
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      className="mt-1.5 h-10 w-full rounded-xl border border-border bg-surface px-3.5 text-xs text-foreground outline-none transition focus:border-brand-dark focus:bg-surface"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-semibold text-foreground"
                    >
                      Your Email <span className="text-[#C85A32]">*</span>
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      className="mt-1.5 h-10 w-full rounded-xl border border-border bg-surface px-3.5 text-xs text-foreground outline-none transition focus:border-brand-dark focus:bg-surface"
                    />
                  </div>
                </div>

                {/* Row 2: Subject Dropdown */}
                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-xs font-semibold text-foreground"
                  >
                    Subject
                  </label>
                  <div className="relative mt-1.5">
                    <select
                      id="contact-subject"
                      value={formData.subject}
                      onChange={(e) =>
                        setFormData({ ...formData, subject: e.target.value })
                      }
                      className="h-10 w-full appearance-none rounded-xl border border-border bg-surface px-3.5 pr-9 text-xs text-brand outline-none transition focus:border-brand-dark focus:bg-surface cursor-pointer"
                    >
                      <option value="">Select Subject</option>
                      <option value="order">
                        Order &amp; Delivery Inquiry
                      </option>
                      <option value="wholesale">
                        Wholesale &amp; Partnerships
                      </option>
                      <option value="product">
                        Product &amp; Nutrition Question
                      </option>
                      <option value="feedback">General Feedback</option>
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  </div>
                </div>

                {/* Row 3: Your Message */}
                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-semibold text-foreground"
                  >
                    Your Message <span className="text-[#C85A32]">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    rows={4}
                    placeholder="Type your message..."
                    value={formData.message}
                    onChange={(e) =>
                      setFormData({ ...formData, message: e.target.value })
                    }
                    className="mt-1.5 w-full rounded-xl border border-border bg-surface p-3.5 text-xs text-foreground placeholder-[#959987] outline-none transition focus:border-brand-dark focus:bg-surface"
                  />
                </div>

                {/* Submit Button */}
                {contactError && (
                  <p
                    role="alert"
                    className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
                  >
                    {contactError}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={contactBusy}
                  className="contact-submit-button inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-dark px-6 text-xs font-semibold text-white shadow-sm transition-all duration-200 hover:bg-brand-dark hover:shadow-md cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{contactBusy ? "Sending..." : "Send Message"}</span>
                </button>
              </form>
            )}
          </div>

        </div>

        {/* ================= BOTTOM NEWSLETTER BANNER ================= */}
        <div className="relative mt-9">
          {/* Decorative Left Leaf Accent */}
          <svg
            aria-hidden="true"
            viewBox="0 0 120 120"
            className="pointer-events-none absolute -bottom-4 -left-8 z-20 hidden h-28 w-28 text-brand sm:block"
            fill="currentColor"
          >
            <path
              d="M25,105 C20,70 45,35 90,20 C75,60 55,85 25,105 Z"
              opacity="0.85"
            />
            <path
              d="M15,110 C5,85 15,55 45,35 C42,68 32,92 15,110 Z"
              fill="#7A8E46"
              opacity="0.9"
            />
            <path
              d="M35,112 C48,88 75,72 108,70 C85,92 62,106 35,112 Z"
              fill="#465624"
              opacity="0.9"
            />
          </svg>

          {/* Decorative Right Leaf Accent */}
          <svg
            aria-hidden="true"
            viewBox="0 0 120 120"
            className="pointer-events-none absolute -bottom-4 -right-8 z-20 hidden h-28 w-28 -scale-x-100 text-brand sm:block"
            fill="currentColor"
          >
            <path
              d="M25,105 C20,70 45,35 90,20 C75,60 55,85 25,105 Z"
              opacity="0.85"
            />
            <path
              d="M15,110 C5,85 15,55 45,35 C42,68 32,92 15,110 Z"
              fill="#7A8E46"
              opacity="0.9"
            />
            <path
              d="M35,112 C48,88 75,72 108,70 C85,92 62,106 35,112 Z"
              fill="#465624"
              opacity="0.9"
            />
          </svg>

          {/* Main Olive-Green Banner */}
          <div className="relative z-10 flex flex-col items-center justify-between gap-5 rounded-2xl bg-gradient-to-r from-brand via-brand to-brand px-6 py-5 shadow-md md:flex-row md:px-10">
            {/* Left Icon + Text */}
            <div className="flex items-center gap-4 text-center sm:text-left">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-soft/15 text-surface-soft">
                <Mail className="h-6 w-6 stroke-[1.75]" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-white">
                  Subscribe to our Newsletter
                </h3>
                <p className="text-xs text-gray-100">
                  Get the latest updates &amp; special offers
                </p>
              </div>
            </div>

            {/* Right Form */}
            {subscribed ? (
              <div className="flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-medium text-white">
                <CheckCircle2 className="h-4 w-4 text-brand" />
                <span>Thank you for subscribing!</span>
              </div>
            ) : (
              <form
                onSubmit={handleSubscribe}
                className="flex w-full max-w-md flex-col gap-3 sm:flex-row sm:items-center"
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  className="h-11 w-full flex-1 rounded-xl bg-surface px-4 text-xs text-brand-dark placeholder-[#8A8E7B] outline-none ring-2 ring-transparent transition focus:ring-[#D9E2C2]"
                />
                <button
                  type="submit"
                  disabled={subscribeBusy}
                  className="h-11 shrink-0 rounded-xl border border-white/75 bg-transparent px-6 text-xs font-semibold text-white transition-all hover:bg-surface hover:text-brand-dark cursor-pointer"
                >
                  {subscribeBusy ? "Subscribing…" : "Subscribe"}
                </button>
                {subscribeError && (
                  <p role="alert" className="w-full text-sm text-red-700">
                    {subscribeError}
                  </p>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
