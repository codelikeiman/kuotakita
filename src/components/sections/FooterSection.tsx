"use client";

import Link from "next/link";
import { Volume2, VolumeX, MessageCircle, MapPin, Clock, ArrowUpRight } from "lucide-react";
import { STORE_CONFIG } from "@/data/config";
import { buildGeneralWaUrl } from "@/lib/whatsapp";
import { useAppStore } from "@/store/useAppStore";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { RollingNumber } from "@/components/motion/RollingNumber";
import { SectionReveal } from "@/components/motion/SectionReveal";
import { OpenStatusDot } from "@/components/ui/OpenStatusDot";
import { MagneticButton } from "@/components/ui/MagneticButton";

// UX: Final conversion strip plus transparent store details and persistent accessibility toggles.
export function FooterSection() {
  const { reducedMotion } = useMotionPreference();
  const setReduceMotionOverride = useAppStore((s) => s.setReduceMotionOverride);
  const soundEnabled = useAppStore((s) => s.soundEnabled);
  const setSoundEnabled = useAppStore((s) => s.setSoundEnabled);

  return (
    <footer className="relative z-20 border-t border-rule bg-paper-sunk text-ink">
      {/* Final CTA block with oversized rolling transaction figure (per owner override A1) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-12 sm:pt-20 sm:pb-16">
        <SectionReveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end pb-12 border-b border-dashed border-rule-strong">
            <div className="lg:col-span-7">
              <div className="font-mono text-xs text-ink-muted mb-3">
                Catatan transaksi konter
              </div>
              <div className="flex items-baseline gap-2 flex-wrap">
                <RollingNumber
                  value={STORE_CONFIG.statsTransactions}
                  className="font-display text-[clamp(3.2rem,9vw,6.2rem)] font-bold leading-none tracking-[-0.04em] text-ink"
                />
                <span className="font-display text-[clamp(2rem,5vw,3.5rem)] font-bold text-brand leading-none">
                  +
                </span>
                <span className="font-mono text-sm sm:text-base text-ink-muted ml-1">
                  transaksi kuota selesai
                </span>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col items-start lg:items-end gap-4">
              <p className="text-base text-ink-muted lg:text-right max-w-sm">
                Butuh paket di luar daftar atau mau cek nomor dulu? Langsung kirim pesan ke admin.
              </p>
              <MagneticButton
                as="a"
                href={buildGeneralWaUrl()}
                target="_blank"
                rel="noopener noreferrer"
                variant="brand"
                haptic
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Chat WA {STORE_CONFIG.whatsappDisplay}</span>
              </MagneticButton>
            </div>
          </div>
        </SectionReveal>

        {/* Grounded asymmetric UMKM footer columns */}
        <div className="pt-10 grid grid-cols-1 md:grid-cols-12 gap-8 text-sm">
          <div className="md:col-span-5 space-y-3">
            <div className="font-display text-2xl font-bold tracking-[-0.03em]">
              {STORE_CONFIG.name}
            </div>
            <p className="text-ink-muted max-w-sm leading-relaxed">
              {STORE_CONFIG.tagline} Melayani pelajar, mahasiswa, pekerja, dan keluarga di sekitar Depok maupun seluruh Indonesia via QRIS.
            </p>
            <OpenStatusDot />
          </div>

          <div className="md:col-span-4 space-y-3">
            <div className="font-mono text-xs text-ink-muted uppercase tracking-wider">
              Lokasi & jam buka
            </div>
            <div className="flex items-start gap-2.5 text-ink">
              <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-brand" aria-hidden="true" />
              <span>{STORE_CONFIG.address}</span>
            </div>
            <div className="flex items-start gap-2.5 text-ink">
              <Clock className="w-4 h-4 mt-0.5 shrink-0 text-brand" aria-hidden="true" />
              <span>
                {STORE_CONFIG.openDays}, {STORE_CONFIG.openLabel}
              </span>
            </div>
            <div className="pt-1 flex flex-wrap gap-x-5 gap-y-2">
              {STORE_CONFIG.socials.map((soc) => (
                <a
                  key={soc.label}
                  href={soc.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-draw inline-flex items-center gap-1 font-mono text-xs text-ink-muted hover:text-ink"
                >
                  <span>{soc.label}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          <div className="md:col-span-3 space-y-4">
            <div className="font-mono text-xs text-ink-muted uppercase tracking-wider">
              Preferensi & info
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                role="switch"
                aria-checked={reducedMotion}
                onClick={() => setReduceMotionOverride(!reducedMotion)}
                className="min-h-[44px] w-full flex items-center justify-between px-3 rounded-sm border border-rule-strong bg-paper-raised text-ink text-xs font-medium hover:border-ink transition-colors"
              >
                <span>Kurangi animasi</span>
                <span
                  aria-hidden="true"
                  className={`font-mono text-[11px] font-semibold px-1.5 py-0.5 rounded-[2px] ${
                    reducedMotion
                      ? "bg-brand-fill text-brand-on-fill"
                      : "bg-paper-sunk text-ink-muted"
                  }`}
                >
                  {reducedMotion ? "AKTIF" : "MATI"}
                </span>
              </button>

              <button
                type="button"
                role="switch"
                aria-checked={soundEnabled}
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="min-h-[44px] w-full flex items-center justify-between px-3 rounded-sm border border-rule-strong bg-paper-raised text-ink text-xs font-medium hover:border-ink transition-colors"
              >
                <span className="inline-flex items-center gap-1.5">
                  {soundEnabled ? (
                    <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>Suara klik</span>
                </span>
                <span
                  aria-hidden="true"
                  className={`font-mono text-[11px] font-semibold px-1.5 py-0.5 rounded-[2px] ${
                    soundEnabled
                      ? "bg-brand-fill text-brand-on-fill"
                      : "bg-paper-sunk text-ink-muted"
                  }`}
                >
                  {soundEnabled ? "AKTIF" : "MATI"}
                </span>
              </button>
            </div>

            <div className="pt-1">
              <Link
                href="/syarat"
                className="link-draw text-xs font-mono text-ink-muted hover:text-ink"
              >
                Syarat & ketentuan pesanan
              </Link>
            </div>
          </div>
        </div>

        {/* Spacer ensures mobile sticky bottom bar never overlaps final copyright row. */}
        <div className="mt-10 pt-5 border-t border-rule flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono text-ink-muted pb-20 md:pb-0">
          <span>
            &copy; {STORE_CONFIG.name}. Harga dapat berubah mengikuti kebijakan operator.
          </span>
          <span>Pembayaran: {STORE_CONFIG.paymentMethods.slice(0, 4).join(" / ")}</span>
        </div>
      </div>
    </footer>
  );
}
