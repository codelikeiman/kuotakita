"use client";

import { useEffect, useState } from "react";
import { getWibStatus, type StoreOpenStatus } from "@/lib/utils";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { cn } from "@/lib/utils";

// UX: Live WIB open/closed state sets honest response-time expectations before users chat WhatsApp.
export function OpenStatusDot({ className }: { className?: string }) {
  const [status, setStatus] = useState<StoreOpenStatus | null>(null);
  const { reducedMotion } = useMotionPreference();

  useEffect(() => {
    const update = () => setStatus(getWibStatus(new Date()));
    update();
    const timer = window.setInterval(update, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const isOpen = status?.isOpen ?? true;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 text-xs font-mono font-medium transition-colors duration-300",
        status
          ? isOpen
            ? "text-status-open"
            : "text-status-closed"
          : "text-ink-muted",
        className
      )}
    >
      <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
        {status && isOpen && !reducedMotion ? (
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-status-open opacity-60" />
        ) : null}
        <span
          className={cn(
            "relative inline-flex rounded-full h-2 w-2",
            status
              ? isOpen
                ? "bg-status-open"
                : "bg-status-closed"
              : "bg-rule-strong"
          )}
        />
      </span>
      <span className="whitespace-nowrap">
        {status ? status.label : "07.00 - 23.00 WIB"}
      </span>
    </span>
  );
}
