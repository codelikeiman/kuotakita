"use client";

import { motion } from "motion/react";
import { RollingNumber } from "@/components/motion/RollingNumber";
import { SPRING_SOFT } from "@/lib/motion";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { cn } from "@/lib/utils";

interface QuotaGaugeProps {
  quotaGb: number;
  maxGb?: number;
  size?: number;
  className?: string;
}

// UX: Radial gauge turns abstract GB figures into an immediate visual comparison across tiers.
export function QuotaGauge({
  quotaGb,
  maxGb = 70,
  size = 84,
  className,
}: QuotaGaugeProps) {
  const { reducedMotion } = useMotionPreference();
  const stroke = 6;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const ratio = Math.max(0.08, Math.min(1, quotaGb / maxGb));
  const targetOffset = circumference * (1 - ratio);

  return (
    <div
      className={cn("relative inline-flex items-center justify-center shrink-0", className)}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="var(--paper-sunk)"
          strokeWidth={stroke}
          fill="none"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="var(--brand)"
          strokeWidth={stroke}
          strokeLinecap="butt"
          fill="none"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: reducedMotion ? targetOffset : circumference }}
          animate={{ strokeDashoffset: targetOffset }}
          transition={reducedMotion ? { duration: 0 } : SPRING_SOFT}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <RollingNumber
          value={quotaGb}
          className="font-mono text-xl font-semibold text-ink"
        />
        <span className="font-mono text-[10px] font-medium text-ink-muted tracking-wider mt-0.5">
          GB
        </span>
      </div>
    </div>
  );
}
