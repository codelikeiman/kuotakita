"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Drawer } from "vaul";
import { AnimatePresence, motion } from "motion/react";
import { Check, MessageCircle, X, AlertCircle, Loader2 } from "lucide-react";
import { getProviderById, type DataPackage, type NetworkGen } from "@/data/packages";
import { STORE_CONFIG } from "@/data/config";
import {
  detectProviderFromPhone,
  formatRupiah,
  isValidIndonesianPhone,
  normalizePhone,
} from "@/lib/utils";
import { buildPackageWaUrl } from "@/lib/whatsapp";
import { useAppStore } from "@/store/useAppStore";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { playTick } from "@/lib/sound";
import { SPRING_LAYOUT, SPRING_SNAP, SPRING_STAMP } from "@/lib/motion";
import { QuotaGauge } from "@/components/ui/QuotaGauge";
import { CopyPhoneButton } from "@/components/ui/CopyPhoneButton";
import { RollingNumber } from "@/components/motion/RollingNumber";

interface PackageDetailModalProps {
  pkg: DataPackage | null;
  onClose: () => void;
}

const GEN_STEPS: NetworkGen[] = ["3G", "4G", "5G"];

function useIsDesktop(): boolean {
  const [desktop, setDesktop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return desktop;
}

// Lightweight CSS/motion confetti particles tinted strictly in --brand.
function BrandConfetti() {
  const pieces = [
    { x: -64, y: -52, r: -45 },
    { x: -42, y: -68, r: 65 },
    { x: -16, y: -58, r: -20 },
    { x: 18, y: -64, r: 35 },
    { x: 46, y: -56, r: -70 },
    { x: 68, y: -42, r: 50 },
    { x: -52, y: -22, r: 80 },
    { x: 54, y: -18, r: -55 },
  ];

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-1/2 flex justify-center">
      {pieces.map((p, i) => (
        <motion.span
          key={i}
          initial={{ x: 0, y: 0, opacity: 1, scale: 1, rotate: 0 }}
          animate={{ x: p.x, y: p.y, opacity: 0, scale: 0.7, rotate: p.r }}
          transition={{ duration: 0.72, ease: "easeOut" }}
          className="absolute w-2 h-2 rounded-[1px]"
          style={{
            backgroundColor: i % 2 === 0 ? "var(--brand-fill)" : "var(--ink)",
          }}
        />
      ))}
    </div>
  );
}

// UX: Receipt slides out of a printer slot with staggered lines, live phone validation, and LUNAS stamp on WA order.
export function PackageDetailModal({ pkg, onClose }: PackageDetailModalProps) {
  if (!pkg) return null;
  return <PackageDetailInner key={pkg.id} pkg={pkg} onClose={onClose} />;
}

function PackageDetailInner({
  pkg,
  onClose,
}: {
  pkg: DataPackage;
  onClose: () => void;
}) {
  const isDesktop = useIsDesktop();
  const { reducedMotion } = useMotionPreference();
  const couponCode = useAppStore((s) => s.couponCode);
  const soundEnabled = useAppStore((s) => s.soundEnabled);

  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [submitState, setSubmitState] = useState<"idle" | "loading" | "sent">("idle");
  const [stamped, setStamped] = useState(false);
  const [displayGen, setDisplayGen] = useState<NetworkGen>(
    reducedMotion ? pkg.network : "3G"
  );

  useEffect(() => {
    if (reducedMotion) return;

    // Brief 3G -> 4G -> 5G step morph ending at the package's real network generation.
    const targetIdx = GEN_STEPS.indexOf(pkg.network);
    const timers: number[] = [];
    for (let i = 1; i <= targetIdx; i += 1) {
      timers.push(
        window.setTimeout(() => setDisplayGen(GEN_STEPS[i]), i * 190)
      );
    }
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [pkg.network, reducedMotion]);

  useEffect(() => {
    if (!isDesktop) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isDesktop, onClose]);

  const provider = getProviderById(pkg.providerId);
  const discount =
    couponCode && pkg.price >= STORE_CONFIG.promoCoupon.minPurchase
      ? STORE_CONFIG.promoCoupon.discountAmount
      : 0;
  const finalPrice = Math.max(0, pkg.price - discount);
  const detectedProvider = detectProviderFromPhone(phone);
  const prefixMismatch =
    detectedProvider !== null && detectedProvider !== pkg.providerId;
  const detectedName = detectedProvider ? getProviderById(detectedProvider).name : null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!isValidIndonesianPhone(phone)) {
      setError("Masukkan nomor HP yang valid (diawali 08, 10 sampai 14 angka).");
      setShakeKey((k) => k + 1);
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate([12, 30, 12]);
      }
      return;
    }

    setError(null);
    setSubmitState("loading");
    if (soundEnabled) playTick("tap");

    const url = buildPackageWaUrl({
      provider,
      pkg,
      phone,
      promoCode: discount > 0 ? couponCode : null,
      discount,
    });

    window.setTimeout(async () => {
      setSubmitState("sent");
      setStamped(true);
      if (soundEnabled) playTick("stamp");
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate(14);
      }

      const { toast } = await import("sonner");
      toast.success("Struk siap. Mengarahkan ke WhatsApp...");
      window.open(url, "_blank", "noopener,noreferrer");
    }, reducedMotion ? 100 : 380);
  };

  const content = (
    <div className="flex flex-col gap-3.5 sm:gap-5">
      {/* Header summary with quota gauge and network gen morph */}
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            <span className="font-semibold text-brand">{provider.name}</span>
            <span className="text-rule-strong">/</span>
            <span className="px-1.5 py-0.5 rounded-[2px] bg-paper-sunk text-ink font-semibold">
              {displayGen}
            </span>
            <span className="text-ink-muted">{pkg.validityDays} hari</span>
          </div>
          <h2 className="font-display text-xl sm:text-[1.75rem] font-bold tracking-[-0.03em] text-ink leading-tight">
            {pkg.name}
          </h2>
          <p className="text-xs sm:text-sm text-ink-muted leading-snug">{pkg.note}</p>
        </div>
        <QuotaGauge quotaGb={pkg.quotaGb} size={68} />
      </div>

      {/* Thermal receipt printer slot */}
      <div className="relative pt-1 overflow-hidden">
        <div
          aria-hidden="true"
          className="h-2 w-full rounded-full bg-ink/85 shadow-inner"
        />
        <motion.div
          initial={reducedMotion ? { opacity: 0 } : { y: -28, opacity: 0 }}
          animate={
            stamped && !reducedMotion
              ? { y: 0, opacity: 1, x: [0, -3, 3, -2, 0] }
              : { y: 0, opacity: 1, x: 0 }
          }
          transition={
            stamped
              ? { duration: 0.28 }
              : reducedMotion
                ? { duration: 0.14 }
                : { ...SPRING_LAYOUT, delay: 0.08 }
          }
          className="relative -mt-1 mx-2 bg-paper border-x border-t border-rule-strong px-3.5 sm:px-4 pt-3 pb-5 receipt-bottom-mask font-mono text-xs"
        >
          <div className="flex items-center justify-between text-ink-muted pb-2.5 border-b border-dashed border-rule-strong">
            <span>STRUK {STORE_CONFIG.name.toUpperCase()}</span>
            <span>{pkg.id.toUpperCase()}</span>
          </div>

          <div className="py-3 space-y-2 text-ink">
            {[
              { k: "Provider", v: provider.name },
              { k: "Kuota utama", v: `${pkg.quotaGb} GB${pkg.bonusText ? ` (${pkg.bonusText})` : ""}` },
              { k: "Masa aktif", v: `${pkg.validityDays} hari` },
              { k: "Harga paket", v: formatRupiah(pkg.price) },
              ...(discount > 0
                ? [{ k: `Kupon ${couponCode}`, v: `-${formatRupiah(discount)}` }]
                : []),
            ].map((row, i) => (
              <motion.div
                key={row.k}
                initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={
                  reducedMotion
                    ? { duration: 0 }
                    : { delay: 0.14 + i * 0.05, duration: 0.2 }
                }
                className="flex items-center justify-between gap-4"
              >
                <span className="text-ink-muted">{row.k}</span>
                <span className="font-medium text-right">{row.v}</span>
              </motion.div>
            ))}
          </div>

          <div className="pt-2.5 border-t border-dashed border-rule-strong flex items-center justify-between text-sm font-semibold text-ink">
            <span>Total bayar</span>
            <RollingNumber
              value={finalPrice}
              format={{ style: "currency", currency: "IDR", maximumFractionDigits: 0 }}
            />
          </div>

          {/* LUNAS rubber stamp drops onto receipt once sent */}
          <AnimatePresence>
            {stamped ? (
              <motion.div
                initial={
                  reducedMotion
                    ? { opacity: 0 }
                    : { scale: 2.1, rotate: -18, opacity: 0 }
                }
                animate={{ scale: 1, rotate: -8, opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={reducedMotion ? { duration: 0.14 } : SPRING_STAMP}
                className="pointer-events-none absolute right-5 top-12 px-3 py-1 border-[3px] border-brand text-brand font-display text-lg font-extrabold tracking-widest uppercase bg-paper/85"
              >
                SIAP WA
              </motion.div>
            ) : null}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Phone input form with validation shake and prefix mismatch alert */}
      <form onSubmit={handleSubmit} noValidate className="space-y-3">
        <div>
          <label
            htmlFor="order-phone"
            className="block text-sm font-semibold text-ink mb-1.5"
          >
            Nomor HP tujuan
          </label>
          <motion.div
            key={shakeKey}
            animate={
              shakeKey > 0 && error && !reducedMotion
                ? { x: [0, -7, 7, -4, 4, 0] }
                : { x: 0 }
            }
            transition={{ duration: 0.34 }}
            className="flex items-stretch gap-2"
          >
            <input
              id="order-phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              placeholder="Contoh: 081234567890"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                if (error) setError(null);
              }}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "order-phone-error" : prefixMismatch ? "order-phone-warn" : undefined}
              className={`min-h-[46px] w-full px-3.5 rounded-sm bg-paper-raised border-0 border-b-2 font-mono text-base text-ink placeholder:text-ink-muted/70 focus:outline-none transition-colors ${
                error
                  ? "border-accent bg-accent/5"
                  : "border-rule-strong focus:border-brand"
              }`}
            />
            <CopyPhoneButton value={normalizePhone(phone)} label="Salin" />
          </motion.div>

          <AnimatePresence initial={false}>
            {error ? (
              <motion.p
                id="order-phone-error"
                role="alert"
                layout={!reducedMotion}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={SPRING_SNAP}
                className="mt-2 flex items-start gap-1.5 text-xs font-medium text-accent"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{error}</span>
              </motion.p>
            ) : prefixMismatch ? (
              <motion.p
                id="order-phone-warn"
                layout={!reducedMotion}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={SPRING_SNAP}
                className="mt-2 text-xs text-status-closed font-medium"
              >
                Catatan: awalan nomor ini biasanya {detectedName}, pastikan paket {provider.name} memang benar (abaikan jika nomor hasil pindah operator).
              </motion.p>
            ) : null}
          </AnimatePresence>
        </div>

        <div className="relative">
          {stamped && !reducedMotion ? <BrandConfetti /> : null}
          <button
            type="submit"
            disabled={submitState === "loading"}
            className="w-full min-h-[50px] px-5 rounded-md bg-brand-fill text-brand-on-fill font-semibold text-sm inline-flex items-center justify-center gap-2 hover:opacity-95 active:scale-[0.99] transition-all disabled:opacity-75"
          >
            <AnimatePresence mode="wait" initial={false}>
              {submitState === "loading" ? (
                <motion.span
                  key="load"
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.85 }}
                  className="inline-flex items-center gap-2"
                >
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Menyiapkan struk...</span>
                </motion.span>
              ) : submitState === "sent" ? (
                <motion.span
                  key="done"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={SPRING_SNAP}
                  className="inline-flex items-center gap-2"
                >
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Buka ulang WhatsApp</span>
                </motion.span>
              ) : (
                <motion.span
                  key="idle"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="inline-flex items-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Beli via WhatsApp</span>
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>

        <p className="text-[11px] font-mono text-ink-muted text-center">
          Pembayaran setelah admin konfirmasi ketersediaan paket. {STORE_CONFIG.responseNote}
        </p>
      </form>
    </div>
  );

  // Desktop modal with shared-element continuity from clicked card.
  if (isDesktop) {
    return (
      <AnimatePresence>
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Detail paket ${pkg.name}`}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-ink/55 backdrop-blur-[2px]"
          />
          <motion.div
            layoutId={reducedMotion ? undefined : `pkg-card-${pkg.id}`}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.97 }}
            transition={reducedMotion ? { duration: 0.14 } : SPRING_LAYOUT}
            className="relative z-10 w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-md border border-rule-strong bg-paper-raised p-6 shadow-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup detail paket"
              className="absolute top-3.5 right-3.5 inline-flex items-center justify-center w-10 h-10 rounded-sm text-ink-muted hover:text-ink hover:bg-paper-sunk transition-colors"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
            <div className="pr-8">{content}</div>
          </motion.div>
        </div>
      </AnimatePresence>
    );
  }

  // Mobile draggable drawer via vaul with smooth snap points and fading overlay.
  return (
    <Drawer.Root
      open={Boolean(pkg)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      snapPoints={[0.95, 1]}
    >
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-ink/55" />
        <Drawer.Content className="fixed bottom-0 left-0 right-0 z-50 flex flex-col max-h-[95svh] rounded-t-xl border-t border-rule-strong bg-paper-raised outline-none">
          <div className="mx-auto mt-2.5 mb-1.5 h-1.5 w-12 rounded-full bg-rule-strong/60" aria-hidden="true" />
          <Drawer.Title className="sr-only">Detail paket {pkg.name}</Drawer.Title>
          <div className="overflow-y-auto px-4 pb-6 pt-1">{content}</div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
