"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { cn } from "@/lib/utils";

interface PerforationEdgeProps {
  className?: string;
  flip?: boolean;
}

// UX: Subtle receipt-tear divider reinforces the counter-ticket motif and responds softly to scroll.
export function PerforationEdge({ className, flip = false }: PerforationEdgeProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { allowHeavyMotion } = useMotionPreference();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const x = useTransform(scrollYProgress, [0, 1], allowHeavyMotion ? [-28, 28] : [0, 0]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn(
        "relative w-full overflow-hidden h-5 select-none pointer-events-none",
        flip && "rotate-180",
        className
      )}
    >
      <motion.div
        style={{ x }}
        className="absolute inset-y-0 -left-16 -right-16 flex items-center"
      >
        <div
          className="w-full h-4 opacity-90"
          style={{
            backgroundImage:
              "radial-gradient(circle at 12px 0px, transparent 6px, var(--rule) 6.5px, var(--rule) 7.5px, transparent 8px)",
            backgroundSize: "24px 16px",
            backgroundRepeat: "repeat-x",
          }}
        />
      </motion.div>
    </div>
  );
}
