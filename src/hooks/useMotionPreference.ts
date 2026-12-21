"use client";

import { useSyncExternalStore } from "react";
import { useAppStore } from "@/store/useAppStore";

export interface MotionPreference {
  reducedMotion: boolean;
  lowEndDevice: boolean;
  allowHeavyMotion: boolean;
  finePointer: boolean;
  mounted: boolean;
}

const emptySubscribe = () => () => {};

function subscribeMedia(query: string, onChange: () => void): () => void {
  const mq = window.matchMedia(query);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

function getMediaSnapshot(query: string): boolean {
  return window.matchMedia(query).matches;
}

function getLowEndSnapshot(): boolean {
  // Throttle parallax, skew, and scroll velocity boosts on low-core or data-saver phones.
  const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
  const cores = navigator.hardwareConcurrency ?? 8;
  return cores <= 4 || Boolean(nav.connection?.saveData);
}

export function useMotionPreference(): MotionPreference {
  const override = useAppStore((s) => s.reduceMotionOverride);

  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const osReduced = useSyncExternalStore(
    (cb) => subscribeMedia("(prefers-reduced-motion: reduce)", cb),
    () => getMediaSnapshot("(prefers-reduced-motion: reduce)"),
    () => false
  );

  const finePointerRaw = useSyncExternalStore(
    (cb) => subscribeMedia("(hover: hover) and (pointer: fine)", cb),
    () => getMediaSnapshot("(hover: hover) and (pointer: fine)"),
    () => false
  );

  const lowEnd = useSyncExternalStore(
    emptySubscribe,
    getLowEndSnapshot,
    () => false
  );

  const reducedMotion = override !== null ? override : osReduced;
  const allowHeavyMotion = mounted && !reducedMotion && !lowEnd;

  return {
    reducedMotion,
    lowEndDevice: lowEnd,
    allowHeavyMotion,
    finePointer: mounted && finePointerRaw && !reducedMotion,
    mounted,
  };
}
