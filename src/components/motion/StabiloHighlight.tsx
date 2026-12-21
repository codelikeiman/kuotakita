"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { EASE_REVEAL, REVEAL_VIEWPORT } from "@/lib/motion";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { cn } from "@/lib/utils";

interface StabiloHighlightProps {
  children: ReactNode;
  className?: string;
}

// UX: Draws attention to the single promise word in copy like a counter marker stroke.
export function StabiloHighlight({ children, className }: StabiloHighlightProps) {
  const { reducedMotion } = useMotionPreference();

  return (
    <span className={cn("relative inline-block whitespace-nowrap px-0.5", className)}>
      <motion.span
        aria-hidden="true"
        initial={{ scaleX: reducedMotion ? 1 : 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={REVEAL_VIEWPORT}
        transition={
          reducedMotion
            ? { duration: 0 }
            : { duration: 0.55, delay: 0.25, ease: EASE_REVEAL }
        }
        style={{
          backgroundColor: "var(--highlight-bg)",
          transformOrigin: "left center",
        }}
        className="absolute inset-x-0 bottom-[0.06em] h-[0.38em] -z-10 rounded-[1px]"
      />
      {children}
    </span>
  );
}
