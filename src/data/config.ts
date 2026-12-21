export const STORE_CONFIG = {
  name: "KuotaKita",
  tagline: "Papan harga kuota lokal, pesan langsung lewat WhatsApp.",
  // Ganti nomor ini dengan nomor WhatsApp bisnis asli (format 628...).
  whatsappNumber: "6281234567890",
  whatsappDisplay: "0812-3456-7890",
  address: "Jl. Margonda Raya No. 48B, Depok, Jawa Barat",
  openHourWib: 7,
  closeHourWib: 23,
  openLabel: "07.00 - 23.00 WIB",
  openDays: "Setiap hari",
  email: "halo@kuotakita.id",
  responseNote: "Rata-rata dibalas 1 sampai 3 menit di jam buka.",
  statsTransactions: 1240,
  promoCoupon: {
    code: "SINYALHEMAT",
    discountAmount: 2000,
    minPurchase: 20000,
    label: "Potongan Rp2.000 untuk transaksi pertama di atas Rp20.000",
  },
  paymentMethods: ["QRIS semua bank & e-wallet", "BCA", "BRI", "DANA", "GoPay", "Tunai di konter"],
  socials: [
    { label: "Instagram", handle: "@kuotakita.id", href: "https://instagram.com" },
    { label: "TikTok", handle: "@kuotakita.id", href: "https://tiktok.com" },
    { label: "WhatsApp", handle: "0812-3456-7890", href: "https://wa.me/6281234567890" },
  ],
} as const;
