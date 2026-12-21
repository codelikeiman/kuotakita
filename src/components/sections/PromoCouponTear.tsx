"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { useDrag } from "@use-gesture/react";
import { Check, Scissors } from "lucide-react";
import { STORE_CONFIG } from "@/data/config";
import { formatRupiah } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { playTick } from "@/lib/sound";
import { SPRING_SNAP, SPRING_STAMP } from "@/lib/motion";

const TEAR_THRESHOLD = 88;

// UX: Perforated stub tear makes claiming a promo tangible while keeping a one-click keyboard button fallback.
export function PromoCouponTear() {
  const couponTorn = useAppStore((s) => s.couponTorn);
  const applyCoupon = useAppStore((s) => s.applyCoupon);
  const soundEnabled = useAppStore((s) => s.soundEnabled);
  const { reducedMotion } = useMotionPreference();

  const [dragX, setDragX] = useState(0);
  const { code, discountAmount, minPurchase, label } = STORE_CONFIG.promoCoupon;

  const claimCoupon = async () => {
    if (couponTorn) return;
    applyCoupon(code);
    if (soundEnabled) playTick("tear");
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate(10);
    }
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // Clipboard may be blocked in non-HTTPS previews.
    }
    const { toast } = await import("sonner");
    toast.success(`Kupon ${code} aktif. Potongan otomatis tampil di struk.`);
  };

  const bind = useDrag(
    ({ movement: [mx], down, velocity: [vx] }) => {
      if (couponTorn) return;
      const clamped = Math.max(0, mx);
      if (down) {
        setDragX(clamped);
      } else if (clamped >= TEAR_THRESHOLD || vx > 0.65) {
        setDragX(0);
        void claimCoupon();
      } else {
        setDragX(0);
      }
    },
    { axis: "x", filterTaps: true }
  );

  return (
    <div className="mt-10 sm:mt-12 rounded-md border border-rule-strong bg-paper-raised overflow-hidden">
      <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
        <div className="md:col-span-8 p-5 sm:p-6 flex flex-col justify-center gap-1.5">
          <div className="font-mono text-[11px] font-semibold tracking-wider text-brand uppercase">
            Kupon konter / sekali sobek
          </div>
          <p className="font-display text-lg sm:text-xl font-bold text-ink leading-snug">
            {label}
          </p>
          <p className="text-xs font-mono text-ink-muted">
            Minimal pembelian {formatRupiah(minPurchase)}. Otomatis terpotong saat buka struk.
          </p>
        </div>

        {/* Perforated tear-off stub */}
        <div className="relative md:col-span-4 border-t md:border-t-0 md:border-l border-dashed border-rule-strong bg-paper-sunk/70 p-5 flex items-center justify-center overflow-hidden">
          {!couponTorn ? (
            <div className="w-full flex flex-col items-center gap-2">
              <motion.div
                {...(bind() as unknown as Record<string, unknown>)}
                animate={{ x: reducedMotion ? 0 : dragX }}
                transition={dragX > 0 ? { duration: 0 } : SPRING_SNAP}
                style={{ touchAction: "pan-y" }}
                className="w-full select-none cursor-grab active:cursor-grabbing rounded-sm border border-dashed border-brand bg-paper-raised px-4 py-3 text-center"
              >
                <div className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-brand">
                  <Scissors className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Geser kanan untuk sobek</span>
                </div>
                <div className="font-mono text-[11px] text-ink-muted mt-1">
                  Potongan {formatRupiah(discountAmount)}
                </div>
              </motion.div>

              <button
                type="button"
                onClick={claimCoupon}
                className="min-h-[40px] px-3 text-xs font-mono font-semibold text-ink underline underline-offset-4 hover:text-brand transition-colors"
              >
                Sobek kupon sekarang
              </button>
            </div>
          ) : (
            <motion.div
              initial={reducedMotion ? { opacity: 0 } : { scale: 1.4, rotate: -6, opacity: 0 }}
              animate={{ scale: 1, rotate: -2, opacity: 1 }}
              transition={reducedMotion ? { duration: 0.14 } : SPRING_STAMP}
              className="w-full rounded-sm border-2 border-status-open bg-paper-raised px-4 py-3 text-center"
            >
              <div className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-status-open">
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>Kupon aktif</span>
              </div>
              <div className="font-mono text-base font-bold tracking-wider text-ink mt-1">
                {code}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
