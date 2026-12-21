"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { TESTIMONIALS, getProviderById } from "@/data/packages";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { SectionReveal } from "@/components/motion/SectionReveal";
import { SPRING_SNAP } from "@/lib/motion";

// UX: User-controlled drag carousel with inertia and keyboard arrows; never auto-advances while reading.
export function TestimonialsCarousel() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [maxDrag, setMaxDrag] = useState(0);
  const [offsetX, setOffsetX] = useState(0);
  const { reducedMotion } = useMotionPreference();

  useEffect(() => {
    const measure = () => {
      if (!viewportRef.current || !trackRef.current) return;
      const diff = Math.max(0, trackRef.current.scrollWidth - viewportRef.current.clientWidth);
      setMaxDrag(diff);
      setOffsetX((prev) => Math.max(-diff, Math.min(0, prev)));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const stepBy = (dir: -1 | 1) => {
    const step = 340;
    setOffsetX((prev) => Math.max(-maxDrag, Math.min(0, prev - dir * step)));
  };

  return (
    <section
      aria-labelledby="testimoni-heading"
      className="relative py-14 sm:py-20 bg-paper-sunk border-y border-rule overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionReveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="space-y-1.5">
              <div className="font-mono text-xs text-ink-muted">
                Kata pelanggan langganan
              </div>
              <h2
                id="testimoni-heading"
                className="font-display text-[clamp(1.85rem,4vw,2.9rem)] font-bold tracking-[-0.03em] text-ink"
              >
                Geser untuk baca pengalaman mereka
              </h2>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => stepBy(-1)}
                disabled={offsetX >= -4}
                aria-label="Testimoni sebelumnya"
                className="inline-flex items-center justify-center w-11 h-11 rounded-sm border border-rule-strong bg-paper-raised text-ink hover:border-ink disabled:opacity-40 transition-colors"
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => stepBy(1)}
                disabled={offsetX <= -maxDrag + 4}
                aria-label="Testimoni berikutnya"
                className="inline-flex items-center justify-center w-11 h-11 rounded-sm border border-rule-strong bg-paper-raised text-ink hover:border-ink disabled:opacity-40 transition-colors"
              >
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </SectionReveal>

        <div ref={viewportRef} className="overflow-hidden -mx-4 px-4 sm:mx-0 sm:px-0">
          <motion.div
            ref={trackRef}
            drag={reducedMotion ? false : "x"}
            dragConstraints={{ left: -maxDrag, right: 0 }}
            dragElastic={0.12}
            dragMomentum
            animate={{ x: offsetX }}
            transition={reducedMotion ? { duration: 0.14 } : SPRING_SNAP}
            onDragEnd={(_, info) => {
              const projected = offsetX + info.offset.x;
              setOffsetX(Math.max(-maxDrag, Math.min(0, projected)));
            }}
            className="flex gap-4 sm:gap-5 cursor-grab active:cursor-grabbing w-max py-1"
          >
            {TESTIMONIALS.map((item) => {
              const provider = getProviderById(item.providerId);
              return (
                <article
                  key={item.id}
                  className="w-[82vw] max-w-[350px] shrink-0 rounded-md border border-rule-strong bg-paper-raised p-5 sm:p-6 flex flex-col justify-between gap-6 select-none"
                >
                  <p className="text-sm sm:text-base text-ink leading-relaxed">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                  <div className="pt-4 border-t border-dashed border-rule flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        aria-hidden="true"
                        className="inline-flex items-center justify-center w-10 h-10 rounded-sm font-mono text-xs font-bold shrink-0"
                        style={{
                          backgroundColor: provider.fillLight,
                          color: provider.onFillLight,
                        }}
                      >
                        {item.initials}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-ink truncate">
                          {item.name}
                        </div>
                        <div className="text-xs text-ink-muted truncate">
                          {item.role}
                        </div>
                      </div>
                    </div>
                    <span className="font-mono text-[11px] font-medium text-ink-muted shrink-0">
                      {provider.name}
                    </span>
                  </div>
                </article>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
