"use client";

import { useSyncExternalStore, type MouseEvent } from "react";
import { FlubberMorphIcon } from "@/components/motion/FlubberMorphIcon";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { useAppStore } from "@/store/useAppStore";
import { playTick } from "@/lib/sound";

// Sun disc and crescent moon polygons compatible with flubber interpolation.
const THEME_PATHS: Record<string, string> = {
  light: "M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9z",
  dark: "M16.5 14.8a6.8 6.8 0 0 1-7.3-9.3 7.8 7.8 0 1 0 9.8 9.8 6.9 6.9 0 0 1-2.5-.5z",
};

const SUN_RAYS = [
  [12, 2.2, 12, 4.6],
  [12, 19.4, 12, 21.8],
  [2.2, 12, 4.6, 12],
  [19.4, 12, 21.8, 12],
  [5.1, 5.1, 6.8, 6.8],
  [17.2, 17.2, 18.9, 18.9],
  [18.9, 5.1, 17.2, 6.8],
  [6.8, 17.2, 5.1, 18.9],
] as const;

function subscribeTheme(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => observer.disconnect();
}

function getThemeSnapshot(): boolean {
  return document.documentElement.classList.contains("dark");
}

// UX: Flubber morph plus circular View Transition reveal makes light/dark switching spatially anchored to the button.
export function ThemeToggle() {
  const isDark = useSyncExternalStore(subscribeTheme, getThemeSnapshot, () => false);
  const { reducedMotion } = useMotionPreference();
  const soundEnabled = useAppStore((s) => s.soundEnabled);

  const toggle = (e: MouseEvent<HTMLButtonElement>) => {
    const nextDark = !isDark;
    if (soundEnabled) playTick("tap");

    const apply = () => {
      document.documentElement.classList.toggle("dark", nextDark);
      try {
        window.localStorage.setItem("kuotakita:theme", nextDark ? "dark" : "light");
      } catch {
        // Ignore storage errors.
      }
    };

    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { ready: Promise<void> };
    };

    if (!doc.startViewTransition || reducedMotion) {
      apply();
      return;
    }

    const x = e.clientX || window.innerWidth - 40;
    const y = e.clientY || 32;
    const maxRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const transition = doc.startViewTransition(apply);
    void transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${maxRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 420,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          pseudoElement: "::view-transition-new(root)",
        }
      );
    });
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? "Ubah ke mode terang" : "Ubah ke mode gelap"}
      title={isDark ? "Mode terang" : "Mode gelap"}
      className="inline-flex items-center justify-center w-11 h-11 rounded-md border border-rule-strong bg-paper-raised text-ink hover:border-ink transition-colors duration-200"
    >
      <span className="relative inline-flex items-center justify-center w-[18px] h-[18px]">
        <FlubberMorphIcon
          paths={THEME_PATHS}
          activeKey={isDark ? "dark" : "light"}
          size={18}
        />
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 text-current transition-all duration-300 ${
            isDark ? "opacity-0 scale-50 rotate-45" : "opacity-100 scale-100 rotate-0"
          }`}
        >
          {SUN_RAYS.map(([x1, y1, x2, y2], idx) => (
            <line
              key={idx}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
          ))}
        </svg>
      </span>
    </button>
  );
}
