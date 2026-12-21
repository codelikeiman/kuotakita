"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useScroll, useMotionValueEvent } from "motion/react";
import { MessageCircle } from "lucide-react";
import { STORE_CONFIG } from "@/data/config";
import { buildGeneralWaUrl } from "@/lib/whatsapp";
import { SPRING_SNAP } from "@/lib/motion";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { useAppStore } from "@/store/useAppStore";
import { playTick } from "@/lib/sound";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { OpenStatusDot } from "@/components/ui/OpenStatusDot";
import { SignalBars } from "@/components/motion/SignalBars";

const NAV_LINKS = [
  { href: "/#paket", label: "Daftar Paket" },
  { href: "/#kalkulator", label: "Kalkulator GB" },
  { href: "/#cara-pesan", label: "Cara Pesan" },
  { href: "/#faq", label: "FAQ" },
];

// UX: Auto-hides while scrolling down so mobile readers keep maximum vertical canvas; reappears on scroll up.
export function Navbar() {
  const [hidden, setHidden] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const lastYRef = useRef(0);
  const { scrollY } = useScroll();
  const { reducedMotion } = useMotionPreference();
  const registerLogoClick = useAppStore((s) => s.registerLogoClick);
  const easterEggActive = useAppStore((s) => s.easterEggActive);
  const resetEasterEgg = useAppStore((s) => s.resetEasterEgg);
  const soundEnabled = useAppStore((s) => s.soundEnabled);

  useMotionValueEvent(scrollY, "change", (latest) => {
    const prev = lastYRef.current;
    if (mobileOpen) {
      setHidden(false);
      lastYRef.current = latest;
      return;
    }
    if (latest > 140 && latest > prev + 6) {
      setHidden(true);
    } else if (latest < prev - 6 || latest < 80) {
      setHidden(false);
    }
    lastYRef.current = latest;
  });

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  const handleLogoClick = async () => {
    const triggered = registerLogoClick();
    if (soundEnabled) playTick("tap");
    if (triggered) {
      if (soundEnabled) playTick("stamp");
      const { toast } = await import("sonner");
      toast.success("Sinyal penuh! Semua batang siap dipakai.");
      window.setTimeout(() => resetEasterEgg(), 4000);
    }
  };

  return (
    <motion.header
      initial={false}
      animate={{ y: hidden ? "-105%" : "0%" }}
      transition={reducedMotion ? { duration: 0.12 } : SPRING_SNAP}
      className="sticky top-0 z-40 w-full bg-paper/95 backdrop-blur-sm border-b border-rule"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={handleLogoClick}
            className="inline-flex items-center gap-2.5 min-h-[44px] pr-2 text-left rounded-sm"
            aria-label={`${STORE_CONFIG.name}, kembali ke atas atau cek sinyal`}
          >
            <SignalBars
              level={easterEggActive ? 4 : 3}
              size="sm"
              label={easterEggActive ? "Sinyal penuh" : "Ikon sinyal KuotaKita"}
            />
            <span
              style={{ viewTransitionName: "site-logo" }}
              className="font-display text-xl font-bold tracking-[-0.03em] text-ink"
            >
              {STORE_CONFIG.name}
            </span>
          </button>

          <div className="hidden lg:inline-flex pl-3 border-l border-rule">
            <OpenStatusDot />
          </div>
        </div>

        <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-6">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="link-draw py-2 text-sm font-medium text-ink-muted hover:text-ink transition-colors whitespace-nowrap"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <ThemeToggle />

          <a
            href={buildGeneralWaUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-2 min-h-[44px] px-4 rounded-md bg-ink text-paper text-sm font-semibold hover:bg-brand-fill hover:text-brand-on-fill transition-colors duration-200 whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>Chat WA</span>
          </a>

          {/* Mobile menu trigger keeps visible "Menu" text and morphs hamburger lines into an X. */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            className="md:hidden inline-flex items-center gap-2 min-h-[44px] px-3 rounded-md border border-rule-strong bg-paper-raised text-ink text-sm font-medium"
          >
            <span className="text-xs font-mono">{mobileOpen ? "Tutup" : "Menu"}</span>
            <span className="relative w-4 h-3.5 flex flex-col justify-between" aria-hidden="true">
              <motion.span
                animate={
                  mobileOpen ? { rotate: 45, y: 6 } : { rotate: 0, y: 0 }
                }
                transition={SPRING_SNAP}
                className="block w-full h-[2px] bg-current rounded-full origin-center"
              />
              <motion.span
                animate={mobileOpen ? { opacity: 0, scaleX: 0 } : { opacity: 1, scaleX: 1 }}
                transition={{ duration: 0.14 }}
                className="block w-full h-[2px] bg-current rounded-full"
              />
              <motion.span
                animate={
                  mobileOpen ? { rotate: -45, y: -6 } : { rotate: 0, y: 0 }
                }
                transition={SPRING_SNAP}
                className="block w-full h-[2px] bg-current rounded-full origin-center"
              />
            </span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen ? (
          <motion.nav
            id="mobile-menu"
            aria-label="Navigasi seluler"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={reducedMotion ? { duration: 0.14 } : SPRING_SNAP}
            className="md:hidden border-t border-rule bg-paper-raised"
          >
            <div className="px-4 py-4 flex flex-col gap-1">
              <div className="pb-3 mb-2 border-b border-dashed border-rule flex items-center justify-between">
                <OpenStatusDot />
                <span className="font-mono text-[11px] text-ink-muted">
                  {STORE_CONFIG.openLabel}
                </span>
              </div>
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="min-h-[44px] flex items-center justify-between px-2 rounded-sm text-base font-medium text-ink hover:bg-paper-sunk transition-colors"
                >
                  <span>{link.label}</span>
                  <span className="font-mono text-xs text-ink-muted">→</span>
                </Link>
              ))}
              <a
                href={buildGeneralWaUrl()}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="mt-3 min-h-[48px] flex items-center justify-center gap-2 rounded-md bg-brand-fill text-brand-on-fill text-sm font-semibold"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Chat WhatsApp Sekarang</span>
              </a>
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </motion.header>
  );
}
