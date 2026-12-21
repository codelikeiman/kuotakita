"use client";

import { useRef, useState, type MouseEvent } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { Signal } from "lucide-react";
import type { DataPackage } from "@/data/packages";
import { RollingNumber } from "@/components/motion/RollingNumber";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { useAppStore } from "@/store/useAppStore";
import { SPRING_SNAP, SPRING_SOFT } from "@/lib/motion";
import { cn, formatRupiah } from "@/lib/utils";

interface PackageCardProps {
  pkg: DataPackage;
  index: number;
  featured: boolean;
  onSelect: (pkg: DataPackage) => void;
}

// UX: Spotlight and max-6deg tilt give tactile feedback on desktop; hover bar previews GB share relative to top tier.
export function PackageCard({ pkg, index, featured, onSelect }: PackageCardProps) {
  const cardRef = useRef<HTMLButtonElement>(null);
  const { finePointer, reducedMotion } = useMotionPreference();
  const setCursorLabel = useAppStore((s) => s.setCursorLabel);
  const [hovered, setHovered] = useState(false);

  const rawRotX = useMotionValue(0);
  const rawRotY = useMotionValue(0);
  const rotateX = useSpring(rawRotX, SPRING_SOFT);
  const rotateY = useSpring(rawRotY, SPRING_SOFT);

  const barRatio = Math.max(0.12, Math.min(1, pkg.quotaGb / 70));

  const handleMove = (e: MouseEvent<HTMLButtonElement>) => {
    if (!finePointer || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    cardRef.current.style.setProperty("--x", `${px}px`);
    cardRef.current.style.setProperty("--y", `${py}px`);

    const nx = (px / rect.width - 0.5) * 2;
    const ny = (py / rect.height - 0.5) * 2;
    rawRotY.set(nx * 5.2);
    rawRotX.set(-ny * 5.2);
  };

  const handleLeave = () => {
    setHovered(false);
    setCursorLabel(null);
    rawRotX.set(0);
    rawRotY.set(0);
  };

  const pricePerGb = Math.round(pkg.price / pkg.quotaGb);

  return (
    <motion.div
      layout={!reducedMotion}
      layoutId={reducedMotion ? undefined : `pkg-card-${pkg.id}`}
      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
      transition={
        reducedMotion
          ? { duration: 0.14 }
          : { ...SPRING_SNAP, delay: Math.min(index * 0.04, 0.2) }
      }
      style={finePointer ? { perspective: 900 } : undefined}
      className={cn(
        featured
          ? "sm:col-span-2 lg:col-span-7"
          : "sm:col-span-1 lg:col-span-5"
      )}
    >
      <motion.button
        ref={cardRef}
        type="button"
        onClick={() => onSelect(pkg)}
        onMouseEnter={() => {
          setHovered(true);
          setCursorLabel("Buka");
        }}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        whileTap={reducedMotion ? undefined : { scale: 0.985 }}
        style={finePointer ? { rotateX, rotateY, transformStyle: "preserve-3d" } : undefined}
        className={cn(
          "spotlight-card group relative w-full h-full text-left rounded-md p-5 sm:p-6 flex flex-col justify-between gap-5 transition-colors duration-200 overflow-hidden",
          featured
            ? "popular-border bg-paper-raised"
            : "border border-rule-strong bg-paper-raised hover:border-brand"
        )}
        aria-label={`${pkg.name}, ${pkg.quotaGb} GB, ${pkg.validityDays} hari, ${formatRupiah(pkg.price)}. Klik untuk detail pesanan.`}
      >
        {/* Top ticket strip */}
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-medium">
              <span className="inline-flex items-center gap-1 text-brand">
                <Signal className="w-3.5 h-3.5" aria-hidden="true" />
                {pkg.network}
              </span>
              <span className="text-rule-strong" aria-hidden="true">/</span>
              <span className="text-ink-muted">
                {pkg.validityDays} hari
              </span>
              {pkg.popular ? (
                <span className="px-2 py-0.5 rounded-[2px] bg-brand-fill text-brand-on-fill text-[10px] font-semibold tracking-wider uppercase">
                  Paling laris
                </span>
              ) : null}
            </div>

            <h3 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.025em] text-ink leading-tight">
              {pkg.name}
            </h3>
          </div>

          <div className="text-right shrink-0">
            <div className="flex items-baseline justify-end gap-0.5 leading-none">
              <RollingNumber
                value={pkg.quotaGb}
                className={cn(
                  "font-mono font-semibold text-ink",
                  featured ? "text-4xl sm:text-5xl" : "text-3xl sm:text-4xl"
                )}
              />
              <span className="font-mono text-xs font-medium text-ink-muted">
                GB
              </span>
            </div>
            {pkg.bonusText ? (
              <div className="font-mono text-[11px] text-brand mt-1">
                {pkg.bonusText}
              </div>
            ) : null}
          </div>
        </div>

        {/* Description */}
        <p className="text-sm text-ink-muted leading-relaxed max-w-lg">
          {pkg.note}
        </p>

        {/* Bottom dashed receipt price row */}
        <div className="pt-4 border-t border-dashed border-rule flex items-end justify-between gap-4">
          <div>
            <div className="font-mono text-[11px] text-ink-muted">
              Rp{pricePerGb.toLocaleString("id-ID")} / GB
            </div>
            <div className="font-mono text-2xl sm:text-[1.7rem] font-semibold tracking-[-0.02em] text-ink mt-0.5">
              <RollingNumber
                value={pkg.price}
                format={{
                  style: "currency",
                  currency: "IDR",
                  maximumFractionDigits: 0,
                }}
              />
            </div>
          </div>

          <span className="inline-flex items-center justify-center min-h-[40px] px-3.5 rounded-sm bg-paper-sunk text-ink text-xs font-mono font-semibold group-hover:bg-brand-fill group-hover:text-brand-on-fill transition-colors duration-200 whitespace-nowrap">
            Cek struk
          </span>
        </div>

        {/* Hover quota-capacity preview bar fills from 0 to relative GB ratio */}
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 right-0 h-[3px] bg-paper-sunk"
        >
          <motion.div
            initial={false}
            animate={{ scaleX: hovered || featured ? barRatio : 0.06 }}
            transition={reducedMotion ? { duration: 0.1 } : SPRING_SOFT}
            style={{ transformOrigin: "left center" }}
            className="h-full bg-brand"
          />
        </div>
      </motion.button>
    </motion.div>
  );
}
