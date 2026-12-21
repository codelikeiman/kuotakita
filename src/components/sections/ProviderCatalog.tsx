"use client";

import { useEffect, useState, type KeyboardEvent } from "react";
import dynamic from "next/dynamic";
import { parseAsStringLiteral, useQueryState } from "nuqs";
import { useDrag } from "@use-gesture/react";
import { AnimatePresence, motion } from "motion/react";
import { RotateCcw } from "lucide-react";
import {
  PACKAGES,
  PROVIDERS,
  getProviderById,
  type ProviderId,
} from "@/data/packages";
import { useAppStore, type DurationFilter } from "@/store/useAppStore";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { playTick } from "@/lib/sound";
import { SPRING_LAYOUT, SPRING_SNAP } from "@/lib/motion";
import { SignalBars } from "@/components/motion/SignalBars";
import { TextScramble } from "@/components/motion/TextScramble";
import { SectionReveal } from "@/components/motion/SectionReveal";
import { BrokenSignalSvg } from "@/components/ui/BrokenSignalSvg";
import { PackageCard } from "@/components/sections/PackageCard";
import { PromoCouponTear } from "@/components/sections/PromoCouponTear";

const PackageDetailModal = dynamic(
  () =>
    import("@/components/sections/PackageDetailModal").then((mod) => ({
      default: mod.PackageDetailModal,
    })),
  { ssr: false }
);

const PROVIDER_IDS = PROVIDERS.map((p) => p.id) as [ProviderId, ...ProviderId[]];

const DURATION_OPTIONS: Array<{ id: DurationFilter; label: string }> = [
  { id: "semua", label: "Semua" },
  { id: "harian", label: "Harian" },
  { id: "mingguan", label: "Mingguan" },
  { id: "bulanan", label: "Bulanan" },
];

export function PackageSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Memuat daftar paket"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 sm:gap-5"
    >
      <div className="sm:col-span-2 lg:col-span-7 h-56 rounded-md skeleton-shimmer" />
      <div className="sm:col-span-1 lg:col-span-5 h-56 rounded-md skeleton-shimmer" />
      <div className="sm:col-span-1 lg:col-span-5 h-52 rounded-md skeleton-shimmer" />
      <div className="sm:col-span-2 lg:col-span-7 h-52 rounded-md skeleton-shimmer" />
    </div>
  );
}

// UX: Core storefront board with URL-synced provider state, shared pill indicators, mobile swipe, and live filtering.
export function ProviderCatalog() {
  const [urlProvider, setUrlProvider] = useQueryState(
    "provider",
    parseAsStringLiteral(PROVIDER_IDS).withDefault("telkomsel")
  );

  const selectedProvider = useAppStore((s) => s.selectedProvider);
  const providerDirection = useAppStore((s) => s.providerDirection);
  const setProvider = useAppStore((s) => s.setProvider);
  const durationFilter = useAppStore((s) => s.durationFilter);
  const setDurationFilter = useAppStore((s) => s.setDurationFilter);
  const activePackage = useAppStore((s) => s.activePackage);
  const openPackage = useAppStore((s) => s.openPackage);
  const closePackage = useAppStore((s) => s.closePackage);
  const soundEnabled = useAppStore((s) => s.soundEnabled);
  const { reducedMotion } = useMotionPreference();

  const [isLoading, setIsLoading] = useState(false);

  // Sync URL -> store on initial mount and browser back/forward navigation.
  useEffect(() => {
    if (urlProvider && urlProvider !== selectedProvider) {
      setProvider(urlProvider, 1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlProvider]);

  const selectProvider = (nextId: ProviderId) => {
    if (nextId === selectedProvider) return;
    const prevIdx = PROVIDERS.findIndex((p) => p.id === selectedProvider);
    const nextIdx = PROVIDERS.findIndex((p) => p.id === nextId);
    const dir = nextIdx >= prevIdx ? 1 : -1;

    setProvider(nextId, dir);
    void setUrlProvider(nextId);
    if (soundEnabled) playTick("tap");
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate(8);
    }

    // Brief skeleton flash simulates real-time carrier price check without slowing interaction.
    setIsLoading(true);
    window.setTimeout(() => setIsLoading(false), reducedMotion ? 0 : 120);
  };

  // Horizontal mobile swipe switches provider in the direction of the gesture.
  const swipeBind = useDrag(
    ({ swipe: [swipeX] }) => {
      if (swipeX === 0) return;
      const idx = PROVIDERS.findIndex((p) => p.id === selectedProvider);
      const nextIdx = (idx - swipeX + PROVIDERS.length) % PROVIDERS.length;
      selectProvider(PROVIDERS[nextIdx].id);
    },
    { axis: "x", swipe: { distance: 50, velocity: 0.35 } }
  );

  const handleTabKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const idx = PROVIDERS.findIndex((p) => p.id === selectedProvider);
    if (e.key === "ArrowRight") {
      e.preventDefault();
      selectProvider(PROVIDERS[(idx + 1) % PROVIDERS.length].id);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      selectProvider(PROVIDERS[(idx - 1 + PROVIDERS.length) % PROVIDERS.length].id);
    } else if (e.key === "Home") {
      e.preventDefault();
      selectProvider(PROVIDERS[0].id);
    } else if (e.key === "End") {
      e.preventDefault();
      selectProvider(PROVIDERS[PROVIDERS.length - 1].id);
    }
  };

  const activeProvider = getProviderById(selectedProvider);

  const filteredPackages = PACKAGES.filter((pkg) => {
    if (pkg.providerId !== selectedProvider) return false;
    if (durationFilter !== "semua" && pkg.category !== durationFilter) {
      return false;
    }
    return true;
  }).sort((a, b) => Number(Boolean(b.popular)) - Number(Boolean(a.popular)));

  const announcement = `${filteredPackages.length} paket ${activeProvider.name} tersedia${
    durationFilter !== "semua" ? ` untuk filter ${durationFilter}` : ""
  }.`;

  return (
    <section
      id="paket"
      aria-labelledby="paket-heading"
      className="relative py-14 sm:py-20 bg-paper"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionReveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-3 font-mono text-xs text-ink-muted">
                <SignalBars level={activeProvider.signalBars} size="sm" />
                <span>
                  <TextScramble
                    text={activeProvider.name.toUpperCase()}
                    className="font-semibold text-brand"
                  />{" "}
                  / KUALITAS {activeProvider.signalBars}/4
                </span>
              </div>
              <h2
                id="paket-heading"
                className="font-display text-[clamp(2rem,4.5vw,3.4rem)] font-bold leading-[1.02] tracking-[-0.035em] text-ink"
              >
                Papan harga paket data
              </h2>
              <p className="text-sm sm:text-base text-ink-muted">
                {activeProvider.areaNote} Geser kiri atau kanan di HP untuk pindah provider.
              </p>
            </div>

            {/* Duration filter tabs with shared-element indicator */}
            <div
              role="group"
              aria-label="Filter masa aktif paket"
              className="inline-flex flex-wrap sm:flex-nowrap shrink-0 p-1 rounded-md border border-rule-strong bg-paper-sunk gap-1 self-start md:self-auto"
            >
              {DURATION_OPTIONS.map((opt) => {
                const active = durationFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setDurationFilter(opt.id);
                      if (soundEnabled) playTick("tap");
                    }}
                    className={`relative min-h-[40px] px-3.5 rounded-sm text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                      active ? "text-paper" : "text-ink-muted hover:text-ink"
                    }`}
                  >
                    {active ? (
                      <motion.span
                        layoutId={reducedMotion ? undefined : "duration-pill"}
                        transition={SPRING_LAYOUT}
                        className="absolute inset-0 rounded-sm bg-ink"
                      />
                    ) : null}
                    <span className="relative z-10">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </SectionReveal>

        {/* Provider Picker Rail with shared-element active pill */}
        <div
          role="tablist"
          aria-label="Pilih provider seluler"
          onKeyDown={handleTabKeyDown}
          className="mb-8 pb-3 border-b border-rule overflow-x-auto no-scrollbar"
        >
          <div className="inline-flex min-w-full sm:min-w-0 items-center gap-1.5 p-1 rounded-md bg-paper-sunk border border-rule">
            {PROVIDERS.map((provider) => {
              const isSelected = provider.id === selectedProvider;
              return (
                <button
                  key={provider.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => selectProvider(provider.id)}
                  className={`relative min-h-[44px] px-4 rounded-full text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    isSelected
                      ? "text-brand-on-fill"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  {isSelected ? (
                    <motion.span
                      layoutId={reducedMotion ? undefined : "provider-pill"}
                      transition={SPRING_SNAP}
                      className="absolute inset-0 rounded-full bg-brand-fill"
                    />
                  ) : null}
                  <span className="relative z-10 inline-flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="w-2 h-2 rounded-full"
                      style={{
                        backgroundColor: isSelected
                          ? "currentColor"
                          : provider.brandLight,
                      }}
                    />
                    <span>{provider.name}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Screen-reader live region announcing catalog updates */}
        <div aria-live="polite" className="sr-only">
          {announcement}
        </div>

        {/* Swipeable package grid */}
        <div
          {...(swipeBind() as unknown as Record<string, unknown>)}
          style={{ touchAction: "pan-y" }}
        >
          {isLoading ? (
            <PackageSkeleton />
          ) : (
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={selectedProvider}
                initial={
                  reducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, x: providerDirection * 22 }
                }
                animate={{ opacity: 1, x: 0 }}
                exit={
                  reducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, x: providerDirection * -18 }
                }
                transition={reducedMotion ? { duration: 0.14 } : SPRING_LAYOUT}
              >
                {filteredPackages.length === 0 ? (
                  <div className="rounded-md border border-dashed border-rule-strong bg-paper-raised p-10 text-center space-y-4">
                    <BrokenSignalSvg />
                    <div className="space-y-1">
                      <h3 className="font-display text-xl font-bold text-ink">
                        Belum ada paket cocok
                      </h3>
                      <p className="text-sm text-ink-muted max-w-md mx-auto">
                        Tidak ada paket {activeProvider.name} di kategori{" "}
                        {durationFilter}. Coba tampilkan semua masa aktif.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDurationFilter("semua")}
                      className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-sm border border-rule-strong bg-paper-sunk text-sm font-medium text-ink hover:border-ink transition-colors"
                    >
                      <RotateCcw className="w-4 h-4" aria-hidden="true" />
                      <span>Tampilkan semua paket</span>
                    </button>
                  </div>
                ) : (
                  <motion.div
                    layout={!reducedMotion}
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 sm:gap-5"
                  >
                    <AnimatePresence mode="popLayout">
                      {filteredPackages.map((pkg, idx) => (
                        <PackageCard
                          key={pkg.id}
                          pkg={pkg}
                          index={idx}
                          featured={
                            Boolean(pkg.popular) ||
                            (idx === 0 && filteredPackages.length > 2)
                          }
                          onSelect={openPackage}
                        />
                      ))}
                    </AnimatePresence>
                  </motion.div>
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </div>

        {/* Perforated tear-off promo coupon */}
        <PromoCouponTear />
      </div>

      {/* Receipt detail modal (desktop) / Vaul draggable drawer (mobile) */}
      <PackageDetailModal pkg={activePackage} onClose={closePackage} />
    </section>
  );
}
