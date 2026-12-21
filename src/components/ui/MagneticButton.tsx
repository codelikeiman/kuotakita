"use client";

import {
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { useAppStore } from "@/store/useAppStore";
import { playTick } from "@/lib/sound";
import { SPRING_SNAP } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface CommonProps {
  children: ReactNode;
  className?: string;
  variant?: "primary" | "secondary" | "brand";
  haptic?: boolean;
  cursorTag?: string;
  ariaLabel?: string;
}

type ButtonProps = CommonProps & {
  as?: "button";
  href?: never;
  onClick?: (e: ReactMouseEvent<HTMLButtonElement>) => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
};

type AnchorProps = CommonProps & {
  as: "a";
  href: string;
  target?: string;
  rel?: string;
  onClick?: (e: ReactMouseEvent<HTMLAnchorElement>) => void;
  disabled?: never;
};

// UX: Directional fill and subtle magnetic pull clarify primary actions; touch users get tap ripple and optional haptic pulse.
export function MagneticButton(props: ButtonProps | AnchorProps) {
  const {
    children,
    className,
    variant = "primary",
    haptic = false,
    cursorTag,
    ariaLabel,
  } = props;

  const { finePointer, reducedMotion } = useMotionPreference();
  const soundEnabled = useAppStore((s) => s.soundEnabled);
  const setCursorLabel = useAppStore((s) => s.setCursorLabel);

  const wrapRef = useRef<HTMLDivElement>(null);
  const [ripple, setRipple] = useState<{ x: number; y: number; id: number } | null>(null);
  const [wipeOrigin, setWipeOrigin] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 50,
    active: false,
  });

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 320, damping: 24 });
  const y = useSpring(rawY, { stiffness: 320, damping: 24 });

  const baseStyles =
    "relative overflow-hidden inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-semibold tracking-[-0.01em] rounded-md border transition-colors duration-200 select-none disabled:opacity-50";

  const variantStyles =
    variant === "brand"
      ? "bg-brand-fill text-brand-on-fill border-brand-fill"
      : variant === "primary"
        ? "bg-ink text-paper border-ink"
        : "bg-paper-raised text-ink border-rule-strong hover:border-ink";

  const fillBg =
    variant === "brand"
      ? "bg-ink"
      : variant === "primary"
        ? "bg-brand-fill"
        : "bg-paper-sunk";

  const hoverText =
    variant === "secondary"
      ? "group-hover:text-ink"
      : variant === "brand"
        ? "group-hover:text-paper"
        : "group-hover:text-brand-on-fill";

  const handleMove = (e: ReactMouseEvent<HTMLElement>) => {
    if (!finePointer || !wrapRef.current) return;
    const rect = wrapRef.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    rawX.set(Math.max(-6, Math.min(6, dx * 0.14)));
    rawY.set(Math.max(-4, Math.min(4, dy * 0.14)));
  };

  const handleEnter = (e: ReactMouseEvent<HTMLElement>) => {
    if (cursorTag) setCursorLabel(cursorTag);
    if (!finePointer || !wrapRef.current) return;
    const rect = wrapRef.current.getBoundingClientRect();
    setWipeOrigin({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  const handleLeave = () => {
    if (cursorTag) setCursorLabel(null);
    rawX.set(0);
    rawY.set(0);
    setWipeOrigin((prev) => ({ ...prev, active: false }));
  };

  const triggerFeedback = (e: ReactMouseEvent<HTMLElement>) => {
    if (haptic && typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate(10);
    }
    if (soundEnabled) playTick("tap");

    if (!reducedMotion && wrapRef.current) {
      const rect = wrapRef.current.getBoundingClientRect();
      setRipple({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        id: Date.now(),
      });
    }
  };

  const innerContent = (
    <>
      {!reducedMotion ? (
        <span
          aria-hidden="true"
          style={{
            left: `${wipeOrigin.x}%`,
            top: `${wipeOrigin.y}%`,
            transform: `translate(-50%, -50%) scale(${wipeOrigin.active ? 2.8 : 0})`,
          }}
          className={cn(
            "pointer-events-none absolute w-[140%] aspect-square rounded-full transition-transform duration-300 ease-out",
            fillBg
          )}
        />
      ) : null}
      {ripple && !reducedMotion ? (
        <motion.span
          key={ripple.id}
          aria-hidden="true"
          initial={{ scale: 0, opacity: 0.35 }}
          animate={{ scale: 3.4, opacity: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          onAnimationComplete={() => setRipple(null)}
          style={{ left: ripple.x, top: ripple.y }}
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-current"
        />
      ) : null}
      <span
        className={cn(
          "relative z-10 inline-flex items-center gap-2 transition-colors duration-200",
          !reducedMotion && hoverText
        )}
      >
        {children}
      </span>
    </>
  );

  return (
    <motion.div
      ref={wrapRef}
      style={finePointer ? { x, y } : undefined}
      whileTap={reducedMotion ? undefined : { scale: 0.97 }}
      transition={SPRING_SNAP}
      className="inline-flex"
    >
      {props.as === "a" ? (
        <a
          href={props.href}
          target={props.target}
          rel={props.rel}
          aria-label={ariaLabel}
          onMouseMove={handleMove}
          onMouseEnter={handleEnter}
          onMouseLeave={handleLeave}
          onClick={(e) => {
            triggerFeedback(e);
            props.onClick?.(e);
          }}
          className={cn("group", baseStyles, variantStyles, className)}
        >
          {innerContent}
        </a>
      ) : (
        <button
          type={props.type ?? "button"}
          disabled={props.disabled}
          aria-label={ariaLabel}
          onMouseMove={handleMove}
          onMouseEnter={handleEnter}
          onMouseLeave={handleLeave}
          onClick={(e) => {
            triggerFeedback(e);
            props.onClick?.(e);
          }}
          className={cn("group", baseStyles, variantStyles, className)}
        >
          {innerContent}
        </button>
      )}
    </motion.div>
  );
}
