"use client";

import { useMemo, useState } from "react";
import { PACKAGES, getProviderById } from "@/data/packages";
import { useAppStore } from "@/store/useAppStore";
import { FlubberMorphIcon } from "@/components/motion/FlubberMorphIcon";
import { RollingNumber } from "@/components/motion/RollingNumber";
import { SectionReveal } from "@/components/motion/SectionReveal";
import { MagneticButton } from "@/components/ui/MagneticButton";

// Single-subpath geometric icons tailored for clean flubber morph interpolation.
const USAGE_PATHS: Record<string, string> = {
  chat: "M4 5h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9l-5 4V7a2 2 0 0 1 2-2z",
  video: "M4 6h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zm6 3.5v5l4.5-2.5L10 9.5z",
  game: "M6 8h12a4 4 0 0 1 4 4v2a4 4 0 0 1-4 4h-2l-2-2h-4l-2 2H6a4 4 0 0 1-4-4v-2a4 4 0 0 1 4-4z",
};

const USAGE_LABELS: Record<"chat" | "video" | "game", { title: string; desc: string }> = {
  chat: {
    title: "Chat & kerja ringan",
    desc: "Cukup untuk WhatsApp, Maps, email, dan browsing harian.",
  },
  video: {
    title: "Streaming & kelas online",
    desc: "Aman untuk nonton video HD, rapat daring, dan media sosial.",
  },
  game: {
    title: "Main game & hotspot",
    desc: "Kebutuhan kuota besar untuk mabar, download update, dan tethering.",
  },
};

// UX: Translates daily streaming/gaming habits into one concrete package recommendation instead of forcing GB guesswork.
export function UsageCalculator() {
  const [monthlyBaseGb, setMonthlyBaseGb] = useState(14);
  const [dailyMediaHours, setDailyMediaHours] = useState(2);
  const [matchCurrentProvider, setMatchCurrentProvider] = useState(true);

  const selectedProvider = useAppStore((s) => s.selectedProvider);
  const openPackage = useAppStore((s) => s.openPackage);

  const usageType: "chat" | "video" | "game" =
    dailyMediaHours <= 1 ? "chat" : dailyMediaHours <= 4 ? "video" : "game";

  // Estimate monthly GB: base browsing + ~0.55 GB/hr/day * 30 for moderate HD/gaming blend.
  const estimatedGb = useMemo(() => {
    return Math.round(monthlyBaseGb + dailyMediaHours * 7.5);
  }, [monthlyBaseGb, dailyMediaHours]);

  const recommendation = useMemo(() => {
    const pool = PACKAGES.filter((p) =>
      matchCurrentProvider
        ? p.providerId === selectedProvider && p.category === "bulanan"
        : p.category === "bulanan"
    );
    const candidates = pool.length > 0 ? pool : PACKAGES;
    const meetingNeed = candidates
      .filter((p) => p.quotaGb >= estimatedGb)
      .sort((a, b) => a.price - b.price);

    if (meetingNeed.length > 0) return meetingNeed[0];
    return [...candidates].sort((a, b) => b.quotaGb - a.quotaGb)[0];
  }, [estimatedGb, matchCurrentProvider, selectedProvider]);

  const recProvider = getProviderById(recommendation.providerId);

  return (
    <section
      id="kalkulator"
      aria-labelledby="kalkulator-heading"
      className="relative py-14 sm:py-20 bg-paper-sunk border-y border-rule"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionReveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left controls */}
            <div className="lg:col-span-6 space-y-8">
              <div className="space-y-2">
                <div className="font-mono text-xs text-ink-muted">
                  Kalkulator kebutuhan / estimasi bulanan
                </div>
                <h2
                  id="kalkulator-heading"
                  className="font-display text-[clamp(1.9rem,4vw,3rem)] font-bold leading-[1.04] tracking-[-0.03em] text-ink"
                >
                  Bingung butuh berapa GB?
                </h2>
                <p className="text-sm sm:text-base text-ink-muted">
                  Geser perkiraan pemakaianmu. Rekomendasi paket ikut berubah otomatis.
                </p>
              </div>

              <div className="space-y-6 select-none">
                <div>
                  <div className="flex items-baseline justify-between gap-4 mb-1">
                    <label
                      htmlFor="slider-base-gb"
                      className="text-sm font-semibold text-ink"
                    >
                      Kuota dasar per bulan (chat, Maps, medsos)
                    </label>
                    <span className="font-mono text-lg font-semibold text-brand shrink-0">
                      <RollingNumber value={monthlyBaseGb} suffix=" GB" />
                    </span>
                  </div>
                  <input
                    id="slider-base-gb"
                    type="range"
                    min={4}
                    max={40}
                    step={2}
                    value={monthlyBaseGb}
                    onChange={(e) => setMonthlyBaseGb(Number(e.target.value))}
                    className="kuota-range"
                  />
                  <div className="flex justify-between font-mono text-[11px] text-ink-muted">
                    <span>4 GB</span>
                    <span>20 GB</span>
                    <span>40 GB</span>
                  </div>
                </div>

                <div>
                  <div className="flex items-baseline justify-between gap-4 mb-1">
                    <label
                      htmlFor="slider-media-hours"
                      className="text-sm font-semibold text-ink"
                    >
                      Jam streaming / main game per hari
                    </label>
                    <span className="font-mono text-lg font-semibold text-brand shrink-0">
                      <RollingNumber value={dailyMediaHours} suffix=" jam" />
                    </span>
                  </div>
                  <input
                    id="slider-media-hours"
                    type="range"
                    min={0}
                    max={8}
                    step={1}
                    value={dailyMediaHours}
                    onChange={(e) => setDailyMediaHours(Number(e.target.value))}
                    className="kuota-range"
                  />
                  <div className="flex justify-between font-mono text-[11px] text-ink-muted">
                    <span>0 jam (chat)</span>
                    <span>4 jam</span>
                    <span>8 jam</span>
                  </div>
                </div>

                <label className="inline-flex items-center gap-3 min-h-[44px] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={matchCurrentProvider}
                    onChange={(e) => setMatchCurrentProvider(e.target.checked)}
                    className="w-5 h-5 accent-[var(--brand-fill)] rounded-sm"
                  />
                  <span className="text-sm text-ink">
                    Fokus rekomendasi untuk{" "}
                    <strong>{getProviderById(selectedProvider).name}</strong> saja
                  </span>
                </label>
              </div>
            </div>

            {/* Right live recommendation ticket */}
            <div className="lg:col-span-5 lg:col-start-8">
              <div className="rounded-md border border-rule-strong bg-paper-raised p-6 sm:p-7 space-y-6">
                <div className="flex items-center gap-4 pb-5 border-b border-dashed border-rule">
                  <div className="w-14 h-14 rounded-md bg-paper-sunk border border-rule flex items-center justify-center text-brand shrink-0">
                    <FlubberMorphIcon
                      paths={USAGE_PATHS}
                      activeKey={usageType}
                      size={28}
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="font-mono text-[11px] text-ink-muted">
                      Pola pemakaian
                    </div>
                    <div className="font-display text-lg font-bold text-ink">
                      {USAGE_LABELS[usageType].title}
                    </div>
                    <div className="text-xs text-ink-muted mt-0.5">
                      {USAGE_LABELS[usageType].desc}
                    </div>
                  </div>
                </div>

                <div className="flex items-end justify-between gap-4">
                  <div>
                    <div className="font-mono text-[11px] text-ink-muted">
                      Perkiraan butuh
                    </div>
                    <div className="font-mono text-3xl font-semibold text-ink">
                      <RollingNumber value={estimatedGb} suffix=" GB" />
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono text-[11px] text-ink-muted">
                      Cocok dengan
                    </div>
                    <div className="font-mono text-sm font-semibold text-brand">
                      {recProvider.name}
                    </div>
                  </div>
                </div>

                <div className="rounded-sm bg-paper p-4 border border-rule space-y-1.5">
                  <div className="font-display text-xl font-bold text-ink">
                    {recommendation.name}
                  </div>
                  <div className="font-mono text-xs text-ink-muted">
                    {recommendation.quotaGb} GB / {recommendation.validityDays} hari / {recommendation.network}
                  </div>
                  <div className="font-mono text-2xl font-semibold text-ink pt-1">
                    <RollingNumber
                      value={recommendation.price}
                      format={{
                        style: "currency",
                        currency: "IDR",
                        maximumFractionDigits: 0,
                      }}
                    />
                  </div>
                  {recommendation.quotaGb < estimatedGb ? (
                    <p className="text-xs text-status-closed pt-1">
                      Ini kapasitas terbesar yang tersedia untuk pilihan saat ini.
                    </p>
                  ) : null}
                </div>

                <MagneticButton
                  variant="brand"
                  onClick={() => openPackage(recommendation)}
                  className="w-full"
                  haptic
                >
                  Pesan {recommendation.name}
                </MagneticButton>
                <p className="text-[11px] font-mono text-ink-muted text-center">
                  Angka estimasi untuk pemakaian normal, bisa berubah tergantung resolusi video.
                </p>
              </div>
            </div>
          </div>
        </SectionReveal>
      </div>
    </section>
  );
}
