"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Pause, Play } from "lucide-react";
import { TICKER_ITEMS, getProviderById } from "@/data/packages";
import { useAppStore } from "@/store/useAppStore";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { SPRING_SNAP } from "@/lib/motion";

// UX: Surfaces popular current prices above the fold with pause control for comfortable reading.
export function PriceTicker() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const setProvider = useAppStore((s) => s.setProvider);
  const { reducedMotion } = useMotionPreference();

  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    if (paused || tabHidden || reducedMotion) return;
    const id = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % TICKER_ITEMS.length);
    }, 3600);
    return () => window.clearInterval(id);
  }, [paused, tabHidden, reducedMotion]);

  const item = TICKER_ITEMS[index];
  const provider = getProviderById(item.providerId);

  const jumpToProvider = () => {
    setProvider(item.providerId, 1);
    const el = document.getElementById("paket");
    el?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
  };

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative z-40 bg-ink text-paper border-b border-ink/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0 overflow-hidden">
          <span className="shrink-0 font-mono text-[10px] font-semibold tracking-wider uppercase px-1.5 py-0.5 bg-brand-fill text-brand-on-fill rounded-[2px]">
            Harga
          </span>
          <div className="relative h-6 overflow-hidden flex items-center min-w-0">
            <AnimatePresence mode="wait" initial={false}>
              <motion.button
                key={item.id}
                type="button"
                onClick={jumpToProvider}
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
                transition={SPRING_SNAP}
                className="text-left text-xs font-mono text-paper hover:underline underline-offset-2 truncate"
                aria-label={`Lihat paket ${provider.name}: ${item.text}`}
              >
                {item.text}
              </motion.button>
            </AnimatePresence>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? "Lanjutkan ticker harga" : "Jeda ticker harga"}
          className="shrink-0 inline-flex items-center justify-center w-7 h-7 rounded-[2px] text-paper/85 hover:text-paper hover:bg-paper/10 transition-colors"
        >
          {paused ? (
            <Play className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <Pause className="w-3.5 h-3.5" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}
