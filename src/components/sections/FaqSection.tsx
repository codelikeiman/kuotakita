"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { FAQ_ITEMS } from "@/data/packages";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { useAppStore } from "@/store/useAppStore";
import { playTick } from "@/lib/sound";
import { SPRING_LAYOUT, SPRING_SNAP } from "@/lib/motion";
import { SectionReveal } from "@/components/motion/SectionReveal";

// UX: Spring accordion with plus-to-minus SVG morph keeps common pre-purchase answers scannable on phones.
export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);
  const { reducedMotion } = useMotionPreference();
  const soundEnabled = useAppStore((s) => s.soundEnabled);

  const toggle = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
    if (soundEnabled) playTick("tap");
  };

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="relative py-16 sm:py-24 bg-paper"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          <SectionReveal className="lg:col-span-4 space-y-2">
            <div className="font-mono text-xs text-ink-muted">
              Tanya jawab konter
            </div>
            <h2
              id="faq-heading"
              className="font-display text-[clamp(1.9rem,4vw,2.9rem)] font-bold tracking-[-0.03em] text-ink leading-[1.05]"
            >
              Yang sering ditanyakan sebelum pesan
            </h2>
          </SectionReveal>

          <div className="lg:col-span-8 divide-y divide-rule border-y border-rule">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openId === item.id;
              const panelId = `${item.id}-panel`;
              const buttonId = `${item.id}-btn`;

              return (
                <motion.div
                  key={item.id}
                  layout={!reducedMotion}
                  initial={reducedMotion ? { opacity: 0.9 } : { opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={
                    reducedMotion
                      ? { duration: 0.14 }
                      : { ...SPRING_LAYOUT, delay: idx * 0.04 }
                  }
                >
                  <h3>
                    <button
                      id={buttonId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggle(item.id)}
                      className="w-full min-h-[56px] py-5 flex items-center justify-between gap-4 text-left group"
                    >
                      <span className="font-display text-lg sm:text-xl font-semibold text-ink group-hover:text-brand transition-colors">
                        {item.question}
                      </span>

                      {/* Plus morphs cleanly to minus via vertical bar rotation */}
                      <span
                        aria-hidden="true"
                        className="relative w-6 h-6 shrink-0 flex items-center justify-center rounded-sm border border-rule-strong text-ink group-hover:border-brand group-hover:text-brand transition-colors"
                      >
                        <span className="w-3 h-[2px] bg-current rounded-full" />
                        <motion.span
                          animate={
                            isOpen
                              ? { rotate: 90, opacity: 0, scaleY: 0 }
                              : { rotate: 0, opacity: 1, scaleY: 1 }
                          }
                          transition={reducedMotion ? { duration: 0.1 } : SPRING_SNAP}
                          className="absolute w-[2px] h-3 bg-current rounded-full"
                        />
                      </span>
                    </button>
                  </h3>

                  <AnimatePresence initial={false}>
                    {isOpen ? (
                      <motion.div
                        id={panelId}
                        role="region"
                        aria-labelledby={buttonId}
                        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                        animate={reducedMotion ? { opacity: 1 } : { opacity: 1, height: "auto" }}
                        exit={reducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                        transition={reducedMotion ? { duration: 0.14 } : SPRING_LAYOUT}
                        className="overflow-hidden"
                      >
                        <p className="pb-5 pr-8 text-sm sm:text-base text-ink-muted leading-relaxed max-w-2xl">
                          {item.answer}
                        </p>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
