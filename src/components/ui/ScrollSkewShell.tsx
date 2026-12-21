"use client";

import type { ReactNode } from "react";
import { motion, useScroll, useSpring, useTransform, useVelocity } from "motion/react";
import { useMotionPreference } from "@/hooks/useMotionPreference";

// UX: Barely perceptible scroll-velocity skew (<= 1.6deg) gives the price board tactile momentum on capable desktops.
export function ScrollSkewShell({ children }: { children: ReactNode }) {
  const { allowHeavyMotion } = useMotionPreference();
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(velocity, { stiffness: 180, damping: 28 });
  const rawSkew = useTransform(smoothVelocity, [-2400, 0, 2400], [-1.5, 0, 1.5]);

  if (!allowHeavyMotion) {
    return <>{children}</>;
  }

  return (
    <motion.div style={{ skewY: rawSkew, willChange: "transform" }}>
      {children}
    </motion.div>
  );
}
