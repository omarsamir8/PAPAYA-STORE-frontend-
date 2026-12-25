"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

function AnimatedRoute({ children }: Readonly<{ children: ReactNode }>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const root = rootRef.current;
    if (!root || shouldReduceMotion) return;

    gsap.registerPlugin(ScrollTrigger);

    const context = gsap.context(() => {
      const hero = root.querySelector<HTMLElement>("[data-gsap-hero]");

      if (hero) {
        const timeline = gsap.timeline({
          defaults: { ease: "power3.out" },
          scrollTrigger: {
            trigger: hero,
            start: "top 82%",
            once: true,
          },
        });

        timeline
          .fromTo(
            hero.querySelectorAll("h1, h2"),
            { autoAlpha: 0, y: 34 },
            { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.08 },
          )
          .fromTo(
            hero.querySelectorAll("p"),
            { autoAlpha: 0, y: 18 },
            { autoAlpha: 1, y: 0, duration: 0.55, stagger: 0.08 },
            "-=0.42",
          )
          .fromTo(
            hero.querySelectorAll("a, button"),
            { autoAlpha: 0, y: 12, scale: 0.96 },
            { autoAlpha: 1, y: 0, scale: 1, duration: 0.45, stagger: 0.07 },
            "-=0.3",
          );
      }

      const headings = gsap.utils
        .toArray<HTMLElement>("h1, h2", root)
        .filter((heading) => !heading.closest("[data-gsap-hero]"));

      headings.forEach((heading) => {
        gsap.fromTo(
          heading,
          { autoAlpha: 0, y: 22, filter: "blur(6px)" },
          {
            autoAlpha: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 0.65,
            ease: "power2.out",
            scrollTrigger: {
              trigger: heading,
              start: "top 90%",
              once: true,
            },
          },
        );
      });

      gsap.utils
        .toArray<HTMLElement>("[data-gsap-parallax]", root)
        .forEach((image) => {
          gsap.fromTo(
            image,
            { yPercent: -6, scale: 1.06 },
            {
              yPercent: 6,
              scale: 1.12,
              ease: "none",
              scrollTrigger: {
                trigger: image.parentElement ?? image,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.7,
              },
            },
          );
        });
    }, root);

    const refreshFrame = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(refreshFrame);
      context.revert();
      ScrollTrigger.refresh();
    };
  }, [shouldReduceMotion]);

  return (
    <motion.div
      ref={rootRef}
      className="flex flex-1 flex-col"
      initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export default function PageAnimations({
  children,
}: Readonly<{ children: ReactNode }>) {
  const pathname = usePathname();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <AnimatedRoute key={pathname}>{children}</AnimatedRoute>
    </AnimatePresence>
  );
}
