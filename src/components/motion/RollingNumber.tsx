"use client";

import NumberFlow, { type Format } from "@number-flow/react";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { cn } from "@/lib/utils";

interface RollingNumberProps {
  value: number;
  format?: Format;
  prefix?: string;
  suffix?: string;
  className?: string;
}

// UX: Rolling digits help users track price and quota changes when switching providers.
export function RollingNumber({
  value,
  format,
  prefix,
  suffix,
  className,
}: RollingNumberProps) {
  const { reducedMotion, mounted } = useMotionPreference();

  const staticText = `${prefix ?? ""}${new Intl.NumberFormat(
    "id-ID",
    format as Intl.NumberFormatOptions | undefined
  ).format(value)}${suffix ?? ""}`;

  if (!mounted || reducedMotion) {
    return <span className={cn("tabular-nums", className)}>{staticText}</span>;
  }

  return (
    <NumberFlow
      value={value}
      format={format}
      locales="id-ID"
      prefix={prefix}
      suffix={suffix}
      className={cn("tabular-nums", className)}
      transformTiming={{ duration: 380, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }}
      spinTiming={{ duration: 380, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }}
      opacityTiming={{ duration: 220, easing: "ease-out" }}
    />
  );
}
