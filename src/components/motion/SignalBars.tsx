"use client";

import { motion } from "motion/react";
import { SPRING_SNAP } from "@/lib/motion";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { cn } from "@/lib/utils";

interface SignalBarsProps {
  level: 1 | 2 | 3 | 4;
  size?: "sm" | "md" | "lg";
  className?: string;
  label?: string;
}

const HEIGHTS = [0.32, 0.54, 0.76, 1];

// UX: Mirrors real carrier signal quality so buyers compare stability across providers at a glance.
export function SignalBars({
  level,
  size = "md",
  className,
  label,
}: SignalBarsProps) {
  const { reducedMotion } = useMotionPreference();

  const dims =
    size === "sm"
      ? { wrap: "h-3.5 gap-[2px]", bar: "w-[3px]" }
      : size === "lg"
        ? { wrap: "h-7 gap-1", bar: "w-1.5" }
        : { wrap: "h-5 gap-[3px]", bar: "w-1" };

  return (
    <span
      role="img"
      aria-label={label ?? `Kekuatan sinyal ${level} dari 4 batang`}
      className={cn("inline-flex items-end", dims.wrap, className)}
    >
      {HEIGHTS.map((ratio, idx) => {
        const active = idx < level;
        return (
          <motion.span
            key={idx}
            initial={reducedMotion ? { scaleY: 1 } : { scaleY: 0.15 }}
            animate={{
              scaleY: 1,
              opacity: active ? 1 : 0.25,
            }}
            transition={
              reducedMotion
                ? { duration: 0.12 }
                : { ...SPRING_SNAP, delay: idx * 0.055 }
            }
            style={{
              height: `${ratio * 100}%`,
              transformOrigin: "bottom center",
            }}
            className={cn(
              dims.bar,
              "rounded-[1px] transition-colors duration-300",
              active ? "bg-brand" : "bg-rule-strong"
            )}
          />
        );
      })}
    </span>
  );
}
