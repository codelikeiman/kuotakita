"use client";

import { motion } from "motion/react";
import { useMotionPreference } from "@/hooks/useMotionPreference";

// UX: Gives the empty filter state clear visual feedback instead of a blank message box.
export function BrokenSignalSvg() {
  const { reducedMotion } = useMotionPreference();

  return (
    <motion.svg
      width="72"
      height="56"
      viewBox="0 0 72 56"
      fill="none"
      aria-hidden="true"
      animate={reducedMotion ? undefined : { rotate: [-2.5, 2.5, -2.5] }}
      transition={
        reducedMotion
          ? undefined
          : { duration: 3.6, repeat: Infinity, ease: "easeInOut" }
      }
      className="mx-auto text-ink-muted"
    >
      <rect x="8" y="36" width="8" height="12" rx="1" fill="currentColor" opacity="0.45" />
      <rect x="22" y="28" width="8" height="20" rx="1" fill="currentColor" opacity="0.45" />
      <rect x="36" y="18" width="8" height="30" rx="1" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" />
      <rect x="50" y="8" width="8" height="40" rx="1" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" />
      <path d="M12 10L60 44" stroke="var(--brand)" strokeWidth="2.5" strokeLinecap="round" />
    </motion.svg>
  );
}
