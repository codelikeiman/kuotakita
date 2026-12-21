"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { WHY_POINTS } from "@/data/packages";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { SectionReveal } from "@/components/motion/SectionReveal";

function StackingCard({
  item,
  index,
  total,
}: {
  item: (typeof WHY_POINTS)[number];
  index: number;
  total: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { allowHeavyMotion } = useMotionPreference();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const targetScale = 1 - (total - 1 - index) * 0.032;
  const scale = useTransform(
    scrollYProgress,
    [0, 1],
    allowHeavyMotion ? [1, targetScale] : [1, 1]
  );

  return (
    <div
      ref={ref}
      style={{ top: `${92 + index * 20}px` }}
      className="sticky"
    >
      <motion.article
        style={{ scale, transformOrigin: "top center" }}
        className="rounded-md border border-rule-strong bg-paper-raised p-6 sm:p-8 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-dashed border-rule">
          <span className="font-mono text-xs font-medium text-ink-muted">
            {item.code}
          </span>
          <span className="font-mono text-xs font-semibold text-brand">
            {item.metric}
          </span>
        </div>
        <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-ink leading-tight mb-3">
          {item.title}
        </h3>
        <p className="text-sm sm:text-base text-ink-muted leading-relaxed max-w-xl">
          {item.body}
        </p>
      </motion.article>
    </div>
  );
}

// UX: Sticky stacked cards pace four practical buyer guarantees cleanly without a repetitive 4-box feature grid.
export function WhyBuyHere() {
  return (
    <section
      id="kenapa"
      aria-labelledby="kenapa-heading"
      className="relative py-16 sm:py-24 bg-paper"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <SectionReveal className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
            <div className="font-mono text-xs text-ink-muted">
              Kenapa belanja di konter lokal
            </div>
            <h2
              id="kenapa-heading"
              className="font-display text-[clamp(2rem,4.5vw,3.3rem)] font-bold leading-[1.03] tracking-[-0.03em] text-ink"
            >
              Simpel, jujur, tidak banyak janji.
            </h2>
            <p className="text-base text-ink-muted leading-relaxed max-w-md">
              Kami konter kecil yang jualan kuota setiap hari. Kalau ada gangguan dari pusat provider, kami bilang terus terang sebelum kamu transfer.
            </p>
          </SectionReveal>

          <div className="lg:col-span-7 flex flex-col gap-6 pb-8">
            {WHY_POINTS.map((point, idx) => (
              <StackingCard
                key={point.code}
                item={point}
                index={idx}
                total={WHY_POINTS.length}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
