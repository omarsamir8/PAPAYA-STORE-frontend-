"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

interface MotionCardProps {
  as?: "article" | "div";
  children: ReactNode;
  className?: string;
  delay?: number;
}

export default function MotionCard({
  as = "div",
  children,
  className,
  delay = 0,
}: MotionCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const MotionElement = as === "article" ? motion.article : motion.div;

  return (
    <MotionElement
      className={`motion-card ${className ?? ""}`}
      initial={shouldReduceMotion ? false : { opacity: 0, y: 24, rotateX: 2 }}
      whileInView={
        shouldReduceMotion ? undefined : { opacity: 1, y: 0, rotateX: 0 }
      }
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.65,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={
        shouldReduceMotion
          ? undefined
          : {
              y: -5,
              rotateX: 1.2,
              rotateY: -1,
              scale: 1.01,
              boxShadow: "0 16px 32px rgba(68, 52, 32, 0.1)",
            }
      }
      whileTap={shouldReduceMotion ? undefined : { scale: 0.985 }}
      style={{ transformPerspective: 1000, transformStyle: "preserve-3d" }}
    >
      {children}
    </MotionElement>
  );
}
