"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { EASE_REVEAL, REDUCED_FADE, REVEAL_VIEWPORT } from "@/lib/motion";
import { useMotionPreference } from "@/hooks/useMotionPreference";

interface SectionRevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

// UX: Single consistent 16px rise-and-fade rhythm gives calm visual separation between sections.
export function SectionReveal({
  children,
  delay = 0,
  className,
}: SectionRevealProps) {
  const { reducedMotion } = useMotionPreference();

  return (
    <motion.div
      initial={reducedMotion ? { opacity: 0.92 } : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={REVEAL_VIEWPORT}
      transition={
        reducedMotion
          ? REDUCED_FADE
          : { duration: 0.52, delay, ease: EASE_REVEAL }
      }
      className={className}
    >
      {children}
    </motion.div>
  );
}
