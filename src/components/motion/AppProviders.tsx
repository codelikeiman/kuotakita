"use client";

import { useEffect, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { MotionConfig } from "motion/react";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import Lenis from "lenis";
import { useAppStore } from "@/store/useAppStore";
import { useMotionPreference } from "@/hooks/useMotionPreference";

// Lazy-load toast container so sonner stays out of the critical first-paint path.
const LazyToaster = dynamic(
  () => import("sonner").then((mod) => ({ default: mod.Toaster })),
  { ssr: false }
);

export function AppProviders({ children }: { children: ReactNode }) {
  const selectedProvider = useAppStore((s) => s.selectedProvider);
  const hydratePreferences = useAppStore((s) => s.hydratePreferences);
  const { reducedMotion, allowHeavyMotion } = useMotionPreference();

  useEffect(() => {
    hydratePreferences();
  }, [hydratePreferences]);

  // Keep root CSS variables synchronized with selected provider across the whole page.
  useEffect(() => {
    document.documentElement.dataset.provider = selectedProvider;
  }, [selectedProvider]);

  useEffect(() => {
    if (reducedMotion) {
      document.documentElement.dataset.reduceMotion = "true";
    } else {
      delete document.documentElement.dataset.reduceMotion;
    }
  }, [reducedMotion]);

  // Run Lenis via rAF and notify any lazy-loaded ScrollTrigger listener via custom event.
  useEffect(() => {
    if (reducedMotion || !allowHeavyMotion) {
      return;
    }

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.15,
    });

    lenis.on("scroll", () => {
      window.dispatchEvent(new CustomEvent("kuotakita:lenis-scroll"));
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [reducedMotion, allowHeavyMotion]);

  return (
    <NuqsAdapter>
      <MotionConfig reducedMotion={reducedMotion ? "always" : "user"}>
        {/* Static grain overlay echoing warm thermal receipt paper. */}
        <div
          aria-hidden="true"
          className="paper-grain fixed inset-0 z-50 pointer-events-none"
        />
        {/* Scroll progress hairline tied to native CSS scroll-timeline. */}
        <div
          aria-hidden="true"
          className="scroll-progress-bar fixed top-0 left-0 right-0 z-[70] h-[3px] bg-brand pointer-events-none"
        />
        {children}
        <LazyToaster
          position="bottom-center"
          toastOptions={{
            className:
              "!bg-paper-raised !text-ink !border !border-rule-strong !rounded-md !font-sans !shadow-md",
          }}
        />
      </MotionConfig>
    </NuqsAdapter>
  );
}
