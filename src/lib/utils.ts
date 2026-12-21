import { PROVIDERS, type ProviderId } from "@/data/packages";
import { STORE_CONFIG } from "@/data/config";

const rupiahFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export function formatRupiah(value: number): string {
  return rupiahFormatter.format(value);
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("62")) {
    return "0" + digits.slice(2);
  }
  return digits;
}

export function isValidIndonesianPhone(raw: string): boolean {
  const normalized = normalizePhone(raw);
  return /^08\d{8,12}$/.test(normalized);
}

export function detectProviderFromPhone(raw: string): ProviderId | null {
  const normalized = normalizePhone(raw);
  if (normalized.length < 4) return null;
  const prefix = normalized.slice(0, 4);
  const match = PROVIDERS.find((provider) => provider.prefixes.includes(prefix));
  return match?.id ?? null;
}

export interface StoreOpenStatus {
  isOpen: boolean;
  label: string;
  timeText: string;
}

export function getWibStatus(now: Date = new Date()): StoreOpenStatus {
  const parts = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);

  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? "0");
  const minute = parts.find((p) => p.type === "minute")?.value ?? "00";
  const isOpen =
    hour >= STORE_CONFIG.openHourWib && hour < STORE_CONFIG.closeHourWib;

  const hh = String(hour).padStart(2, "0");
  return {
    isOpen,
    label: isOpen ? "Buka sekarang" : "Sedang tutup",
    timeText: `${hh}.${minute} WIB`,
  };
}
