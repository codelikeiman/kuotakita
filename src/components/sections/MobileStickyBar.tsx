"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useMotionValueEvent } from "motion/react";
import { MessageCircle } from "lucide-react";
import { buildGeneralWaUrl } from "@/lib/whatsapp";
import { SPRING_SNAP } from "@/lib/motion";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { getProviderById } from "@/data/packages";
import { useAppStore } from "@/store/useAppStore";

// UX: Keeps a thumb-friendly WA order CTA accessible on phones; shrinks on fast scroll down to avoid blocking content.
export function MobileStickyBar() {
  const [visible, setVisible] = useState(false);
  const [compact, setCompact] = useState(false);
  const lastYRef = useRef(0);
  const stopTimerRef = useRef<number | null>(null);
  const { scrollY } = useScroll();
  const { reducedMotion } = useMotionPreference();
  const selectedProvider = useAppStore((s) => s.selectedProvider);
  const provider = getProviderById(selectedProvider);

  useMotionValueEvent(scrollY, "change", (latest) => {
    const delta = latest - lastYRef.current;
    lastYRef.current = latest;

    setVisible(latest > 440);

    if (delta > 18) {
      setCompact(true);
    } else if (delta < -6) {
      setCompact(false);
    }

    if (stopTimerRef.current) window.clearTimeout(stopTimerRef.current);
    stopTimerRef.current = window.setTimeout(() => {
      setCompact(false);
    }, 320);
  });

  useEffect(() => {
    return () => {
      if (stopTimerRef.current) window.clearTimeout(stopTimerRef.current);
    };
  }, []);

  return (
    <div
      style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
      className="md:hidden fixed bottom-0 left-0 right-0 z-30 flex justify-end px-4 pointer-events-none"
    >
      <AnimatePresence>
        {visible ? (
          <motion.a
            layout={!reducedMotion}
            href={buildGeneralWaUrl()}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat WhatsApp untuk pesan kuota"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
            transition={reducedMotion ? { duration: 0.14 } : SPRING_SNAP}
            className={`pointer-events-auto inline-flex items-center justify-center gap-2 min-h-[48px] bg-brand-fill text-brand-on-fill border border-ink/20 shadow-lg font-semibold text-sm ${
              compact ? "w-12 rounded-full px-0" : "rounded-md px-5"
            }`}
          >
            <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
            {!compact ? (
              <span className="whitespace-nowrap">
                Pesan {provider.shortName} via WA
              </span>
            ) : null}
          </motion.a>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
