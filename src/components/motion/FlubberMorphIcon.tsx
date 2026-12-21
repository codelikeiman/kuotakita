"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useMotionPreference } from "@/hooks/useMotionPreference";

interface FlubberMorphIconProps {
  paths: Record<string, string>;
  activeKey: string;
  size?: number;
  className?: string;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
}

// UX: Lazy-loads flubber only when shapes actually morph, keeping initial JS lean while preserving smooth transitions.
export function FlubberMorphIcon({
  paths,
  activeKey,
  size = 20,
  className,
  fill = "currentColor",
  stroke = "none",
  strokeWidth = 0,
}: FlubberMorphIconProps) {
  const { reducedMotion } = useMotionPreference();
  const [d, setD] = useState(paths[activeKey] ?? Object.values(paths)[0]);
  const prevPathRef = useRef(paths[activeKey] ?? Object.values(paths)[0]);

  const targetPath = useMemo(
    () => paths[activeKey] ?? Object.values(paths)[0],
    [paths, activeKey]
  );

  useEffect(() => {
    const from = prevPathRef.current;
    if (from === targetPath || reducedMotion) {
      prevPathRef.current = targetPath;
      return;
    }

    let cancelled = false;
    let raf = 0;

    void import("flubber").then(({ interpolate }) => {
      if (cancelled) return;
      const morph = interpolate(from, targetPath, { maxSegmentLength: 4 });
      const start = performance.now();
      const duration = 320;

      const step = (now: number) => {
        if (cancelled) return;
        const raw = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - raw, 3);
        setD(morph(eased));
        if (raw < 1) {
          raf = requestAnimationFrame(step);
        } else {
          prevPathRef.current = targetPath;
        }
      };

      raf = requestAnimationFrame(step);
    });

    return () => {
      cancelled = true;
      if (raf) cancelAnimationFrame(raf);
    };
  }, [targetPath, reducedMotion]);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d={reducedMotion ? targetPath : d}
        fill={fill}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
    </svg>
  );
}
