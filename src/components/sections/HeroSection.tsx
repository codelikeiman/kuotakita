"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { MessageCircle } from "lucide-react";
import { PROVIDERS, getProviderById } from "@/data/packages";
import { STORE_CONFIG } from "@/data/config";
import { buildGeneralWaUrl } from "@/lib/whatsapp";
import { EASE_REVEAL, SPRING_SNAP } from "@/lib/motion";
import { useAppStore } from "@/store/useAppStore";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { SignalBars } from "@/components/motion/SignalBars";
import { StabiloHighlight } from "@/components/motion/StabiloHighlight";
import { MagneticButton } from "@/components/ui/MagneticButton";

const HEADLINE_LINES = ["Kuota jalan terus,", "harga jelas di papan."];

const MARQUEE_WORDS = [
  "PULSA",
  "KUOTA",
  "TOKEN LISTRIK",
  "E-WALLET",
  "INJECT LANGSUNG",
  "QRIS",
];

// UX: Full-width poster composition presents headline, carrier chips, and live signal state without generic split hero clutter.
export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);
  const selectedProvider = useAppStore((s) => s.selectedProvider);
  const setProvider = useAppStore((s) => s.setProvider);
  const { reducedMotion, allowHeavyMotion } = useMotionPreference();

  const [headlineWeight, setHeadlineWeight] = useState(760);
  const [marqueePaused, setMarqueePaused] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);

  const activeProvider = getProviderById(selectedProvider);

  // One subtle parallax layer driven by scroll (geometric tower waves in background).
  const { scrollY, scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], allowHeavyMotion ? [0, 68] : [0, 0]);
  const bgRotate = useTransform(scrollYProgress, [0, 1], allowHeavyMotion ? [0, 4] : [0, 0]);

  // Marquee shifts smoothly faster with scroll velocity, pauses on hover or reduced motion.
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { stiffness: 120, damping: 24 });
  const marqueeX = useMotionValue(0);

  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useAnimationFrame((_, delta) => {
    if (reducedMotion || marqueePaused || tabHidden) return;
    const baseSpeed = 0.045;
    const velBoost = allowHeavyMotion
      ? Math.min(0.18, Math.abs(smoothVelocity.get()) / 8000)
      : 0;
    let next = marqueeX.get() - (baseSpeed + velBoost) * (delta / 16.67);
    if (next <= -50) next += 50;
    marqueeX.set(next);
  });

  const marqueeTransform = useTransform(marqueeX, (v) => `${v}%`);

  const handleSelectChip = (id: typeof selectedProvider, idx: number) => {
    const currentIdx = PROVIDERS.findIndex((p) => p.id === selectedProvider);
    setProvider(id, idx >= currentIdx ? 1 : -1);
    const section = document.getElementById("paket");
    section?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
  };

  return (
    <section
      ref={heroRef}
      aria-labelledby="hero-heading"
      className="relative overflow-hidden border-b border-rule bg-paper"
    >
      {/* Single subtle intro hairline sweep (<= 0.7s) that never obscures hero text. */}
      {!reducedMotion ? (
        <motion.div
          aria-hidden="true"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.65, ease: EASE_REVEAL }}
          style={{ transformOrigin: "left center" }}
          className="absolute top-0 inset-x-0 h-[3px] bg-brand pointer-events-none"
        />
      ) : null}

      {/* Single subtle geometric SVG motif (concentric signal arcs echoing a local tower) with calm scroll parallax. */}
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 640 640"
        style={{ y: bgY, rotate: bgRotate }}
        className="pointer-events-none absolute -right-28 -top-16 w-[360px] h-[360px] sm:w-[460px] sm:h-[460px] lg:w-[560px] lg:h-[560px] text-brand opacity-[0.11] dark:opacity-[0.16]"
      >
        <circle cx="420" cy="240" r="96" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="8 8" />
        <circle cx="420" cy="240" r="168" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="420" cy="240" r="244" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="14 10" />
        <circle cx="420" cy="240" r="320" fill="none" stroke="currentColor" strokeWidth="1" />
        <line x1="420" y1="240" x2="420" y2="560" stroke="currentColor" strokeWidth="2" />
        <path d="M380 560 L420 260 L460 560" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="420" cy="240" r="8" fill="currentColor" />
      </motion.svg>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-8 sm:pt-14 sm:pb-10 lg:pt-20 lg:pb-12">
        {/* Receipt header rule line instead of generic eyebrow pill */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 sm:mb-10 border-b border-dashed border-rule-strong">
          <div className="flex items-center gap-3">
            <SignalBars level={activeProvider.signalBars} size="md" />
            <span className="font-mono text-xs text-ink-muted tracking-tight">
              NO. PAPAN 01 / 7 PROVIDER AKTIF / {STORE_CONFIG.openLabel}
            </span>
          </div>
          <span className="font-mono text-xs font-medium text-brand">
            Aktif: {activeProvider.name}
          </span>
        </div>

        {/* Full-width asymmetric price-board headline with masked line reveal and variable weight axis */}
        <h1
          id="hero-heading"
          onPointerEnter={() => !reducedMotion && setHeadlineWeight(800)}
          onPointerLeave={() => setHeadlineWeight(760)}
          style={{
            fontVariationSettings: `'wght' ${headlineWeight}, 'opsz' 96`,
            transition: "font-variation-settings 320ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
          className="font-display text-[clamp(2.55rem,8.4vw,6.4rem)] leading-[0.95] tracking-[-0.04em] text-ink max-w-5xl"
        >
          {HEADLINE_LINES.map((line, idx) => (
            <span key={line} className="block overflow-hidden py-[0.04em]">
              <motion.span
                initial={reducedMotion ? { opacity: 1 } : { y: "106%" }}
                animate={{ y: 0 }}
                transition={
                  reducedMotion
                    ? { duration: 0 }
                    : {
                        duration: 0.62,
                        delay: 0.06 + idx * 0.09,
                        ease: EASE_REVEAL,
                      }
                }
                className="block"
              >
                {line}
              </motion.span>
            </span>
          ))}
        </h1>

        {/* Offset subcopy + action strip below headline */}
        <div className="mt-8 sm:mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end">
          <div className="lg:col-span-6 lg:col-start-2">
            <p className="text-base sm:text-lg leading-relaxed text-ink-muted max-w-xl">
              Pesan paket data Telkomsel, Indosat, XL, Axis, Tri, Smartfren, dan
              by.U langsung ke WhatsApp konter. Masuk cepat{" "}
              <StabiloHighlight className="text-ink font-semibold">
                tanpa biaya admin
              </StabiloHighlight>{" "}
              tambahan.
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-wrap items-center gap-3 lg:justify-end">
            <MagneticButton
              as="a"
              href="#paket"
              variant="brand"
              haptic
              cursorTag="Lihat"
            >
              Pilih Provider
            </MagneticButton>
            <MagneticButton
              as="a"
              href={buildGeneralWaUrl()}
              target="_blank"
              rel="noopener noreferrer"
              variant="secondary"
              cursorTag="WA"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Chat WhatsApp</span>
            </MagneticButton>
          </div>
        </div>

        {/* Interactive row of carrier chips floating smoothly along the poster base */}
        <div className="mt-10 sm:mt-12 pt-6 border-t border-rule">
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            {PROVIDERS.map((provider, idx) => {
              const isSelected = provider.id === selectedProvider;
              return (
                <motion.button
                  key={provider.id}
                  type="button"
                  onClick={() => handleSelectChip(provider.id, idx)}
                  whileHover={reducedMotion ? undefined : { y: -2 }}
                  whileTap={reducedMotion ? undefined : { scale: 0.96 }}
                  transition={SPRING_SNAP}
                  className={`inline-flex items-center gap-2 min-h-[44px] px-3.5 rounded-sm border text-sm font-medium transition-colors duration-200 ${
                    isSelected
                      ? "bg-brand-fill text-brand-on-fill border-brand-fill"
                      : "bg-paper-raised text-ink border-rule-strong hover:border-ink"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{
                      backgroundColor: isSelected
                        ? "currentColor"
                        : provider.brandLight,
                    }}
                  />
                  <span>{provider.name}</span>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Scroll-velocity marquee tape echoing classic konter fascia signage */}
      <div
        onMouseEnter={() => setMarqueePaused(true)}
        onMouseLeave={() => setMarqueePaused(false)}
        className="relative border-t border-rule bg-paper-sunk overflow-hidden py-3 select-none"
        aria-label="Layanan konter: pulsa, kuota, token listrik, e-wallet"
      >
        <motion.div
          style={{ x: reducedMotion ? "0%" : marqueeTransform }}
          className="flex w-max items-center"
        >
          {[0, 1, 2, 3].map((copyIdx) => (
            <div
              key={copyIdx}
              aria-hidden={copyIdx > 0}
              className="flex items-center gap-8 pr-8 font-mono text-xs sm:text-sm font-medium tracking-[0.08em] text-ink-muted shrink-0"
            >
              {MARQUEE_WORDS.map((word) => (
                <span key={`${copyIdx}-${word}`} className="inline-flex items-center gap-8 whitespace-nowrap">
                  <span>{word}</span>
                  <span className="text-brand" aria-hidden="true">*</span>
                </span>
              ))}
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
