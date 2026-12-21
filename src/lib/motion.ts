import type { Transition } from "motion/react";

// Centralized springs keep tactile feedback consistent across every section.
export const SPRING_SNAP: Transition = {
  type: "spring",
  stiffness: 460,
  damping: 34,
  mass: 0.8,
};

export const SPRING_LAYOUT: Transition = {
  type: "spring",
  stiffness: 360,
  damping: 30,
  mass: 0.9,
};

export const SPRING_STAMP: Transition = {
  type: "spring",
  stiffness: 520,
  damping: 18,
  mass: 0.9,
};

export const SPRING_SOFT: Transition = {
  type: "spring",
  stiffness: 220,
  damping: 28,
  mass: 1,
};

export const REDUCED_FADE: Transition = {
  duration: 0.15,
  ease: "easeOut",
};

export const EASE_REVEAL = [0.22, 1, 0.36, 1] as const;

export const REVEAL_VIEWPORT = {
  once: true,
  amount: 0.18,
} as const;
