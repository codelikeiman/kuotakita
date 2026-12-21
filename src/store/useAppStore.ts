"use client";

import { create } from "zustand";
import type { DataPackage, DurationCategory, ProviderId } from "@/data/packages";

export type DurationFilter = "semua" | DurationCategory;

interface AppState {
  selectedProvider: ProviderId;
  providerDirection: number;
  durationFilter: DurationFilter;
  activePackage: DataPackage | null;
  couponCode: string | null;
  couponTorn: boolean;
  reduceMotionOverride: boolean | null;
  soundEnabled: boolean;
  easterEggActive: boolean;
  logoClicks: number;
  cursorLabel: string | null;
  setProvider: (id: ProviderId, direction?: number) => void;
  setDurationFilter: (filter: DurationFilter) => void;
  openPackage: (pkg: DataPackage) => void;
  closePackage: () => void;
  applyCoupon: (code: string) => void;
  setReduceMotionOverride: (value: boolean) => void;
  setSoundEnabled: (value: boolean) => void;
  registerLogoClick: () => boolean;
  resetEasterEgg: () => void;
  setCursorLabel: (label: string | null) => void;
  hydratePreferences: () => void;
}

const MOTION_STORAGE_KEY = "kuotakita:reduce-motion";
const SOUND_STORAGE_KEY = "kuotakita:sound-enabled";

export const useAppStore = create<AppState>((set, get) => ({
  selectedProvider: "telkomsel",
  providerDirection: 1,
  durationFilter: "semua",
  activePackage: null,
  couponCode: null,
  couponTorn: false,
  reduceMotionOverride: null,
  soundEnabled: false,
  easterEggActive: false,
  logoClicks: 0,
  cursorLabel: null,

  setProvider: (id, direction = 1) =>
    set({ selectedProvider: id, providerDirection: direction }),

  setDurationFilter: (filter) => set({ durationFilter: filter }),

  openPackage: (pkg) =>
    set({ activePackage: pkg, selectedProvider: pkg.providerId }),

  closePackage: () => set({ activePackage: null }),

  applyCoupon: (code) => set({ couponCode: code, couponTorn: true }),

  setReduceMotionOverride: (value) => {
    try {
      window.localStorage.setItem(MOTION_STORAGE_KEY, value ? "1" : "0");
    } catch {
      // Ignore storage quota or private-mode errors.
    }
    set({ reduceMotionOverride: value });
  },

  setSoundEnabled: (value) => {
    try {
      window.localStorage.setItem(SOUND_STORAGE_KEY, value ? "1" : "0");
    } catch {
      // Ignore storage errors.
    }
    set({ soundEnabled: value });
  },

  registerLogoClick: () => {
    const next = get().logoClicks + 1;
    if (next >= 5) {
      set({ logoClicks: 0, easterEggActive: true });
      return true;
    }
    set({ logoClicks: next });
    return false;
  },

  resetEasterEgg: () => set({ easterEggActive: false }),

  setCursorLabel: (label) => set({ cursorLabel: label }),

  hydratePreferences: () => {
    try {
      const savedMotion = window.localStorage.getItem(MOTION_STORAGE_KEY);
      const savedSound = window.localStorage.getItem(SOUND_STORAGE_KEY);
      set({
        reduceMotionOverride:
          savedMotion === null ? null : savedMotion === "1",
        soundEnabled: savedSound === "1",
      });
    } catch {
      // Keep defaults when localStorage is unavailable.
    }
  },
}));
