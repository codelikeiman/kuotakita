"use client";

import { useEffect } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";
import { useAppStore } from "@/store/useAppStore";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { SPRING_SNAP } from "@/lib/motion";

// UX: Contextual fine-pointer tag ("Pilih" / "Buka") clarifies clickable ticket cards without hiding the native cursor.
export function CustomCursor() {
  const { finePointer } = useMotionPreference();
  const cursorLabel = useAppStore((s) => s.cursorLabel);

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);
  const x = useSpring(rawX, { stiffness: 620, damping: 42, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 620, damping: 42, mass: 0.4 });

  useEffect(() => {
    if (!finePointer) return;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      rawX.set(e.clientX + 16);
      rawY.set(e.clientY + 16);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [finePointer, rawX, rawY]);

  if (!finePointer) return null;

  return (
    <AnimatePresence>
      {cursorLabel ? (
        <motion.div
          aria-hidden="true"
          style={{ x, y }}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={SPRING_SNAP}
          className="fixed top-0 left-0 z-[80] pointer-events-none px-2.5 py-1 rounded-sm bg-ink text-paper font-mono text-[11px] font-medium tracking-wide uppercase shadow-sm"
        >
          {cursorLabel}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
