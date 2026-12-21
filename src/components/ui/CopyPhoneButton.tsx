"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Copy } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { playTick } from "@/lib/sound";
import { SPRING_SNAP } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface CopyPhoneButtonProps {
  value: string;
  label?: string;
  className?: string;
}

// UX: Copy icon morphs into checkmark for 1.5s so buyers confirm the target number or promo code is copied.
export function CopyPhoneButton({
  value,
  label = "Salin",
  className,
}: CopyPhoneButtonProps) {
  const [copied, setCopied] = useState(false);
  const soundEnabled = useAppStore((s) => s.soundEnabled);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      if (soundEnabled) playTick("tap");
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      const { toast } = await import("sonner");
      toast.error("Gagal menyalin. Salin manual ya.");
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      disabled={!value.trim()}
      aria-label={copied ? "Tersalin" : `${label} ${value}`}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-3 rounded-md border border-rule-strong bg-paper-raised text-ink text-xs font-mono font-medium hover:border-ink transition-colors disabled:opacity-45",
        className
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        {copied ? (
          <motion.span
            key="check"
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.6, opacity: 0 }}
            transition={SPRING_SNAP}
            className="inline-flex items-center gap-1 text-status-open"
          >
            <Check className="w-4 h-4" aria-hidden="true" />
            <span>Disalin</span>
          </motion.span>
        ) : (
          <motion.span
            key="copy"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={SPRING_SNAP}
            className="inline-flex items-center gap-1"
          >
            <Copy className="w-4 h-4" aria-hidden="true" />
            <span>{label}</span>
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}
