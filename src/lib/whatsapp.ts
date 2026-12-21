import { STORE_CONFIG } from "@/data/config";
import type { DataPackage, ProviderTheme } from "@/data/packages";
import { formatRupiah, normalizePhone } from "@/lib/utils";

export function buildGeneralWaUrl(customText?: string): string {
  const text =
    customText ??
    `Halo ${STORE_CONFIG.name}, saya mau tanya daftar paket kuota yang tersedia.`;
  return `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`;
}

interface PackageWaParams {
  provider: ProviderTheme;
  pkg: DataPackage;
  phone: string;
  promoCode?: string | null;
  discount?: number;
}

export function buildPackageWaUrl({
  provider,
  pkg,
  phone,
  promoCode,
  discount = 0,
}: PackageWaParams): string {
  const cleanedPhone = normalizePhone(phone);
  const finalPrice = Math.max(0, pkg.price - discount);
  const lines = [
    `Halo ${STORE_CONFIG.name}, saya mau pesan paket:`,
    `- Provider: ${provider.name}`,
    `- Paket: ${pkg.name} (${pkg.quotaGb} GB / ${pkg.validityDays} hari)`,
    `- Nomor tujuan: ${cleanedPhone || "(belum diisi)"}`,
  ];

  if (promoCode && discount > 0) {
    lines.push(`- Promo: ${promoCode} (-${formatRupiah(discount)})`);
    lines.push(`- Total bayar: ${formatRupiah(finalPrice)}`);
  } else {
    lines.push(`- Harga: ${formatRupiah(pkg.price)}`);
  }

  lines.push("Mohon info QRIS / rekening untuk pembayaran.");
  return `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(lines.join("\n"))}`;
}
