"use client";

import { useEffect, useRef, useState } from "react";
import { useMotionPreference } from "@/hooks/useMotionPreference";

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#";

interface TextScrambleProps {
  text: string;
  className?: string;
}

// UX: Short mono scramble signals state change on provider labels without delaying readability.
export function TextScramble({ text, className }: TextScrambleProps) {
  const { reducedMotion, mounted } = useMotionPreference();
  const [display, setDisplay] = useState(text);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }

    if (!mounted || reducedMotion) {
      return;
    }

    const duration = 320;
    const start = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const lockedCount = Math.floor(progress * text.length);

      let next = "";
      for (let i = 0; i < text.length; i += 1) {
        const ch = text[i];
        if (ch === " " || i < lockedCount) {
          next += ch;
        } else {
          next += CHARS[(i + Math.floor(now / 42)) % CHARS.length];
        }
      }

      setDisplay(next);
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        setDisplay(text);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [text, reducedMotion, mounted]);

  return <span className={className}>{!mounted || reducedMotion ? text : display}</span>;
}
