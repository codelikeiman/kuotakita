export type ProviderId =
  | "telkomsel"
  | "indosat"
  | "xl"
  | "axis"
  | "tri"
  | "smartfren"
  | "byu";

export type DurationCategory = "harian" | "mingguan" | "bulanan";
export type NetworkGen = "3G" | "4G" | "5G";

export interface DataPackage {
  id: string;
  providerId: ProviderId;
  name: string;
  quotaGb: number;
  bonusText?: string;
  validityDays: number;
  category: DurationCategory;
  price: number;
  network: NetworkGen;
  popular?: boolean;
  note: string;
  suitableFor: Array<"chat" | "video" | "game">;
}

export interface ProviderTheme {
  id: ProviderId;
  name: string;
  shortName: string;
  prefixes: string[];
  signalBars: 3 | 4;
  areaNote: string;
  // brandLight and brandDark stay >= 5.3:1 against paper/raised surfaces for text and icons.
  brandLight: string;
  brandDark: string;
  fillLight: string;
  onFillLight: string;
  fillDark: string;
  onFillDark: string;
}

export const PROVIDERS: ProviderTheme[] = [
  {
    id: "telkomsel",
    name: "Telkomsel",
    shortName: "Tsel",
    prefixes: ["0811", "0812", "0813", "0821", "0822", "0823", "0852", "0853"],
    signalBars: 4,
    areaNote: "Stabil sampai dalam gang dan daerah luar kota.",
    brandLight: "#C41820",
    brandDark: "#FF6B70",
    fillLight: "#C41820",
    onFillLight: "#FFFDF8",
    fillDark: "#FF6B70",
    onFillDark: "#141210",
  },
  {
    id: "indosat",
    name: "Indosat",
    shortName: "ISAT",
    prefixes: ["0814", "0815", "0816", "0855", "0856", "0857", "0858"],
    signalBars: 4,
    areaNote: "Cocok buat pelajar dan pekerja area perkotaan.",
    brandLight: "#8A5A00",
    brandDark: "#FACC15",
    fillLight: "#EAB308",
    onFillLight: "#181614",
    fillDark: "#FACC15",
    onFillDark: "#141210",
  },
  {
    id: "xl",
    name: "XL",
    shortName: "XL",
    prefixes: ["0817", "0818", "0819", "0859", "0877", "0878"],
    signalBars: 4,
    areaNote: "Kuota gede buat nonton, rapat, dan tethering laptop.",
    brandLight: "#0044B3",
    brandDark: "#6BA3FF",
    fillLight: "#0044B3",
    onFillLight: "#FFFDF8",
    fillDark: "#6BA3FF",
    onFillDark: "#141210",
  },
  {
    id: "axis",
    name: "Axis",
    shortName: "Axis",
    prefixes: ["0831", "0832", "0833", "0838"],
    signalBars: 3,
    areaNote: "Harga miring buat mabar dan scroll medsos harian.",
    brandLight: "#6B21A8",
    brandDark: "#C084FC",
    fillLight: "#6B21A8",
    onFillLight: "#FFFDF8",
    fillDark: "#C084FC",
    onFillDark: "#141210",
  },
  {
    id: "tri",
    name: "Tri",
    shortName: "3",
    prefixes: ["0895", "0896", "0897", "0898", "0899"],
    signalBars: 3,
    areaNote: "Pilihan hemat dengan kuota panjang untuk mahasiswa.",
    brandLight: "#B33600",
    brandDark: "#FF8A50",
    fillLight: "#B33600",
    onFillLight: "#FFFDF8",
    fillDark: "#FF8A50",
    onFillDark: "#141210",
  },
  {
    id: "smartfren",
    name: "Smartfren",
    shortName: "SF",
    prefixes: ["0881", "0882", "0883", "0884", "0885", "0886", "0887", "0888", "0889"],
    signalBars: 3,
    areaNote: "Paket kuota malam lega dan nonstop aplikasi chat.",
    brandLight: "#AD1249",
    brandDark: "#FF6B9D",
    fillLight: "#AD1249",
    onFillLight: "#FFFDF8",
    fillDark: "#FF6B9D",
    onFillDark: "#141210",
  },
  {
    id: "byu",
    name: "by.U",
    shortName: "by.U",
    prefixes: ["0851"],
    signalBars: 4,
    areaNote: "Satu jaringan dengan Telkomsel, kuota tanpa bagi jam.",
    brandLight: "#0A647A",
    brandDark: "#4CC6E0",
    fillLight: "#0A647A",
    onFillLight: "#FFFDF8",
    fillDark: "#4CC6E0",
    onFillDark: "#141210",
  },
];

export const PACKAGES: DataPackage[] = [
  // Telkomsel
  {
    id: "tsel-harian-3",
    providerId: "telkomsel",
    name: "Darurat Harian 3 GB",
    quotaGb: 3,
    validityDays: 1,
    category: "harian",
    price: 12000,
    network: "4G",
    note: "Full 24 jam, cocok saat WiFi rumah tiba-tiba mati.",
    suitableFor: ["chat"],
  },
  {
    id: "tsel-mingguan-7",
    providerId: "telkomsel",
    name: "Mingguan Praktis 7 GB",
    quotaGb: 7,
    validityDays: 7,
    category: "mingguan",
    price: 29000,
    network: "4G",
    note: "Kuota utama semua aplikasi tanpa syarat jam.",
    suitableFor: ["chat", "video"],
  },
  {
    id: "tsel-combo-25",
    providerId: "telkomsel",
    name: "Sakti Bulanan 25 GB",
    quotaGb: 25,
    bonusText: "+2 GB chat",
    validityDays: 30,
    category: "bulanan",
    price: 78000,
    network: "5G",
    popular: true,
    note: "Paling sering dicari pekerja dan mahasiswa, sinyal aman di perjalanan.",
    suitableFor: ["chat", "video", "game"],
  },
  {
    id: "tsel-max-50",
    providerId: "telkomsel",
    name: "Combo Bulanan 50 GB",
    quotaGb: 50,
    bonusText: "Telpon 100 mnt",
    validityDays: 30,
    category: "bulanan",
    price: 118000,
    network: "5G",
    note: "Lega untuk kerja remote, rapat video, dan hotspot keluarga.",
    suitableFor: ["video", "game"],
  },
  {
    id: "tsel-ringan-11",
    providerId: "telkomsel",
    name: "Hemat Bulanan 11 GB",
    quotaGb: 11,
    validityDays: 30,
    category: "bulanan",
    price: 49000,
    network: "4G",
    note: "Pas untuk pemakaian WA, Maps, dan belanja online sehari-hari.",
    suitableFor: ["chat"],
  },

  // Indosat
  {
    id: "isat-harian-5",
    providerId: "indosat",
    name: "Freedom Harian 5 GB",
    quotaGb: 5,
    validityDays: 2,
    category: "harian",
    price: 13500,
    network: "4G",
    note: "Berlaku 2 hari penuh di semua jaringan 4G.",
    suitableFor: ["chat", "video"],
  },
  {
    id: "isat-mingguan-12",
    providerId: "indosat",
    name: "Mingguan Ngebut 12 GB",
    quotaGb: 12,
    validityDays: 7,
    category: "mingguan",
    price: 31000,
    network: "4G",
    note: "Cocok buat pekan ujian atau tugas kelompok di luar.",
    suitableFor: ["chat", "video"],
  },
  {
    id: "isat-freedom-30",
    providerId: "indosat",
    name: "Freedom Internet 30 GB",
    quotaGb: 30,
    bonusText: "Tanpa bagi jam",
    validityDays: 30,
    category: "bulanan",
    price: 68000,
    network: "5G",
    popular: true,
    note: "Satu kuota utama utuh, tidak perlu bingung hitung kuota lokal.",
    suitableFor: ["chat", "video", "game"],
  },
  {
    id: "isat-freedom-60",
    providerId: "indosat",
    name: "Freedom Internet 60 GB",
    quotaGb: 60,
    validityDays: 30,
    category: "bulanan",
    price: 109000,
    network: "5G",
    note: "Pilihan favorit anak kos tanpa langganan WiFi bulanan.",
    suitableFor: ["video", "game"],
  },
  {
    id: "isat-chat-10",
    providerId: "indosat",
    name: "Harian Hemat 10 GB",
    quotaGb: 10,
    validityDays: 30,
    category: "bulanan",
    price: 39000,
    network: "4G",
    note: "Cukup untuk grup WhatsApp keluarga dan berita harian.",
    suitableFor: ["chat"],
  },

  // XL
  {
    id: "xl-harian-4",
    providerId: "xl",
    name: "Xtra Harian 4 GB",
    quotaGb: 4,
    validityDays: 1,
    category: "harian",
    price: 11000,
    network: "4G",
    note: "Kuota langsung aktif setelah masuk ke nomor tujuan.",
    suitableFor: ["chat"],
  },
  {
    id: "xl-mingguan-14",
    providerId: "xl",
    name: "Combo Mingguan 14 GB",
    quotaGb: 14,
    validityDays: 7,
    category: "mingguan",
    price: 32500,
    network: "4G",
    note: "Pas buat kebutuhan streaming akhir pekan atau dinas luar.",
    suitableFor: ["video", "game"],
  },
  {
    id: "xl-combo-36",
    providerId: "xl",
    name: "Xtra Combo Flex 36 GB",
    quotaGb: 36,
    bonusText: "Telpon 30 mnt",
    validityDays: 30,
    category: "bulanan",
    price: 74000,
    network: "5G",
    popular: true,
    note: "Keseimbangan harga dan besar kuota buat pemakaian rutin satu bulan.",
    suitableFor: ["chat", "video", "game"],
  },
  {
    id: "xl-combo-65",
    providerId: "xl",
    name: "Akrab Keluarga 65 GB",
    quotaGb: 65,
    validityDays: 30,
    category: "bulanan",
    price: 115000,
    network: "5G",
    note: "Bisa dibagi ke anggota keluarga atau dipakai sendiri untuk kerja.",
    suitableFor: ["video", "game"],
  },
  {
    id: "xl-mini-15",
    providerId: "xl",
    name: "Flex Ringkas 15 GB",
    quotaGb: 15,
    validityDays: 30,
    category: "bulanan",
    price: 46000,
    network: "4G",
    note: "Hemat di kantong untuk kebutuhan chat, ojol, dan navigasi.",
    suitableFor: ["chat"],
  },

  // Axis
  {
    id: "axis-harian-5",
    providerId: "axis",
    name: "Bronet Harian 5 GB",
    quotaGb: 5,
    validityDays: 1,
    category: "harian",
    price: 9500,
    network: "4G",
    note: "Buat mabar mendadak atau upload tugas sebelum tenggat.",
    suitableFor: ["chat", "game"],
  },
  {
    id: "axis-owsem-16",
    providerId: "axis",
    name: "Bronet Mingguan 16 GB",
    quotaGb: 16,
    validityDays: 7,
    category: "mingguan",
    price: 27000,
    network: "4G",
    note: "Favorit pelajar buat seminggu penuh tanpa nambah kuota lagi.",
    suitableFor: ["video", "game"],
  },
  {
    id: "axis-bronet-28",
    providerId: "axis",
    name: "Bronet 24 Jam 28 GB",
    quotaGb: 28,
    bonusText: "Bonus game",
    validityDays: 30,
    category: "bulanan",
    price: 54000,
    network: "4G",
    popular: true,
    note: "Paket paling hemat buat mabar dan nonton tanpa kuota terpisah.",
    suitableFor: ["chat", "video", "game"],
  },
  {
    id: "axis-jumbo-52",
    providerId: "axis",
    name: "Owsem Jumbo 52 GB",
    quotaGb: 52,
    validityDays: 30,
    category: "bulanan",
    price: 86000,
    network: "4G",
    note: "Buat yang sering streaming video resolusi tinggi dan download file besar.",
    suitableFor: ["video", "game"],
  },
  {
    id: "axis-irit-8",
    providerId: "axis",
    name: "Irit Sekolah 8 GB",
    quotaGb: 8,
    validityDays: 30,
    category: "bulanan",
    price: 29000,
    network: "3G",
    note: "Cocok buat HP cadangan atau kebutuhan pesan dan belajar ringan.",
    suitableFor: ["chat"],
  },

  // Tri
  {
    id: "tri-harian-6",
    providerId: "tri",
    name: "Happy Harian 6 GB",
    quotaGb: 6,
    validityDays: 2,
    category: "harian",
    price: 10500,
    network: "4G",
    note: "Langsung masuk, cocok dipakai dua hari saat bepergian.",
    suitableFor: ["chat", "video"],
  },
  {
    id: "tri-mingguan-11",
    providerId: "tri",
    name: "Happy Mingguan 11 GB",
    quotaGb: 11,
    validityDays: 7,
    category: "mingguan",
    price: 24500,
    network: "4G",
    note: "Tanpa bagi kuota malam, aktif 24 jam.",
    suitableFor: ["chat", "video"],
  },
  {
    id: "tri-happy-32",
    providerId: "tri",
    name: "Happy Bulanan 32 GB",
    quotaGb: 32,
    validityDays: 30,
    category: "bulanan",
    price: 56000,
    network: "4G",
    popular: true,
    note: "Andalan mahasiswa: harga bersahabat untuk kelas online dan hiburan.",
    suitableFor: ["chat", "video", "game"],
  },
  {
    id: "tri-happy-70",
    providerId: "tri",
    name: "Happy Besar 70 GB",
    quotaGb: 70,
    validityDays: 30,
    category: "bulanan",
    price: 98000,
    network: "5G",
    note: "Kuota utama lega tanpa pembagian aplikasi.",
    suitableFor: ["video", "game"],
  },
  {
    id: "tri-chat-9",
    providerId: "tri",
    name: "Santai Bulanan 9 GB",
    quotaGb: 9,
    validityDays: 30,
    category: "bulanan",
    price: 28000,
    network: "3G",
    note: "Pas buat nomor kedua atau pemakaian chat sepanjang bulan.",
    suitableFor: ["chat"],
  },

  // Smartfren
  {
    id: "sf-harian-4",
    providerId: "smartfren",
    name: "Vol Harian 4 GB",
    quotaGb: 4,
    validityDays: 2,
    category: "harian",
    price: 10000,
    network: "4G",
    note: "Bisa langsung dipakai di HP dan modem MiFi.",
    suitableFor: ["chat"],
  },
  {
    id: "sf-mingguan-12",
    providerId: "smartfren",
    name: "Nonstop Mingguan 12 GB",
    quotaGb: 12,
    validityDays: 7,
    category: "mingguan",
    price: 26000,
    network: "4G",
    note: "Setelah kuota habis, aplikasi pesan tetap jalan pelan.",
    suitableFor: ["chat", "video"],
  },
  {
    id: "sf-nonstop-30",
    providerId: "smartfren",
    name: "Nonstop Bulanan 30 GB",
    quotaGb: 30,
    bonusText: "Akses chat terus",
    validityDays: 30,
    category: "bulanan",
    price: 62000,
    network: "4G",
    popular: true,
    note: "Aman untuk pekerja lapangan yang tidak boleh putus WhatsApp.",
    suitableFor: ["chat", "video"],
  },
  {
    id: "sf-kuota-55",
    providerId: "smartfren",
    name: "Kuota Besar 55 GB",
    quotaGb: 55,
    validityDays: 30,
    category: "bulanan",
    price: 94000,
    network: "4G",
    note: "Pilihan tepat untuk modem rumah atau streaming bareng.",
    suitableFor: ["video", "game"],
  },
  {
    id: "sf-ringan-10",
    providerId: "smartfren",
    name: "Hemat Nonstop 10 GB",
    quotaGb: 10,
    validityDays: 30,
    category: "bulanan",
    price: 34000,
    network: "4G",
    note: "Kuota cukup untuk kebutuhan dasar sebulan.",
    suitableFor: ["chat"],
  },

  // by.U
  {
    id: "byu-harian-3",
    providerId: "byu",
    name: "Harian Ngegas 3 GB",
    quotaGb: 3,
    validityDays: 1,
    category: "harian",
    price: 10500,
    network: "4G",
    note: "Aktif penuh 24 jam di jaringan Telkomsel.",
    suitableFor: ["chat", "game"],
  },
  {
    id: "byu-mingguan-10",
    providerId: "byu",
    name: "Kaget Mingguan 10 GB",
    quotaGb: 10,
    validityDays: 7,
    category: "mingguan",
    price: 27500,
    network: "4G",
    note: "Sinyal stabil buat kelas luar ruangan atau mudik singkat.",
    suitableFor: ["chat", "video"],
  },
  {
    id: "byu-bulanan-23",
    providerId: "byu",
    name: "Yang Bikin Nagih 23 GB",
    quotaGb: 23,
    bonusText: "Tanpa syarat jam",
    validityDays: 30,
    category: "bulanan",
    price: 63000,
    network: "5G",
    popular: true,
    note: "Praktis, semua GB bisa dipakai kapan saja tanpa bagi wilayah.",
    suitableFor: ["chat", "video", "game"],
  },
  {
    id: "byu-bulanan-48",
    providerId: "byu",
    name: "Bikin Puas 48 GB",
    quotaGb: 48,
    validityDays: 30,
    category: "bulanan",
    price: 104000,
    network: "5G",
    note: "Buat tethering laptop, rapat daring, dan nonton film.",
    suitableFor: ["video", "game"],
  },
  {
    id: "byu-ringan-12",
    providerId: "byu",
    name: "Hemat Sebulan 12 GB",
    quotaGb: 12,
    validityDays: 30,
    category: "bulanan",
    price: 42000,
    network: "4G",
    note: "Cocok buat pengguna santai yang butuh sinyal kuat.",
    suitableFor: ["chat"],
  },
];

export interface TickerItem {
  id: string;
  providerId: ProviderId;
  text: string;
}

export const TICKER_ITEMS: TickerItem[] = [
  { id: "t1", providerId: "telkomsel", text: "Telkomsel Sakti 25 GB / 30 hari, Rp78.000" },
  { id: "t2", providerId: "indosat", text: "Indosat Freedom 30 GB tanpa bagi jam, Rp68.000" },
  { id: "t3", providerId: "axis", text: "Axis Bronet 28 GB / 30 hari, Rp54.000" },
  { id: "t4", providerId: "tri", text: "Tri Happy 32 GB / 30 hari, Rp56.000" },
  { id: "t5", providerId: "byu", text: "by.U 23 GB jaringan Telkomsel, Rp63.000" },
];

export interface OrderStep {
  number: string;
  title: string;
  detail: string;
  meta: string;
}

export const ORDER_STEPS: OrderStep[] = [
  {
    number: "01",
    title: "Pilih provider & paket",
    detail: "Ketuk kartu paket yang cocok, atau pakai kalkulator GB kalau belum yakin.",
    meta: "Harga tertera sudah final",
  },
  {
    number: "02",
    title: "Isi nomor & cek struk",
    detail: "Masukkan nomor HP tujuan. Kami tandai otomatis kalau awalan nomor tidak cocok dengan providernya.",
    meta: "Bebas salah kirim",
  },
  {
    number: "03",
    title: "Bayar & kuota langsung masuk",
    detail: "Kirim pesan ke WhatsApp, bayar lewat QRIS atau transfer, kuota diproses manual dan dikirim bukti struk.",
    meta: "Buka 07.00 - 23.00 WIB",
  },
];

export interface WhyPoint {
  code: string;
  title: string;
  body: string;
  metric: string;
}

export const WHY_POINTS: WhyPoint[] = [
  {
    code: "01 / HARGA",
    title: "Harga di papan sama dengan di struk",
    body: "Tidak ada biaya admin tersembunyi pas mau bayar. Nominal yang kamu lihat di daftar paket itulah yang kamu transfer.",
    metric: "Rp0 biaya tambahan",
  },
  {
    code: "02 / PROSES",
    title: "Diurus orang sungguhan lewat WA",
    body: "Bukan bot yang jawab muter-muter. Kalau kuota terlambat masuk atau salah nomor sebelum dikirim, langsung dibantu sampai beres.",
    metric: "Balas 1 - 3 menit",
  },
  {
    code: "03 / TRANSPARAN",
    title: "Keterangan kuota ditulis apa adanya",
    body: "Kalau ada pembagian aplikasi atau masa aktif berbeda, langsung ditulis di catatan paket sebelum kamu kirim pesan.",
    metric: "Tanpa syarat jebakan",
  },
  {
    code: "04 / JAM BUKA",
    title: "Buka sampai jam 11 malam WIB",
    body: "Kehabisan kuota malam-malam pas deadline tugas atau jaga warung tetap bisa isi dari rumah lewat QRIS.",
    metric: "07.00 - 23.00 WIB",
  },
];

export interface Testimonial {
  id: string;
  initials: string;
  name: string;
  role: string;
  providerId: ProviderId;
  quote: string;
}

export const TESTIMONIALS: Testimonial[] = [
  {
    id: "rev-1",
    initials: "RN",
    name: "Rina Nuraini",
    role: "Mahasiswa, Margonda",
    providerId: "tri",
    quote: "Langganan tiap awal bulan buat Tri Happy 32 GB. Gampang tinggal klik dari HP, chat WA langsung dibalas dan kuota masuk kurang dari dua menit.",
  },
  {
    id: "rev-2",
    initials: "BP",
    name: "Bagus Pratama",
    role: "Driver ojol",
    providerId: "telkomsel",
    quote: "Paling penting nggak perlu ribet buka aplikasi berat. Harga Telkomsel 25 GB jelas dari awal, pas hujan pun tetap bisa isi lewat QRIS.",
  },
  {
    id: "rev-3",
    initials: "SW",
    name: "Sri Wahyuni",
    role: "Ibu rumah tangga",
    providerId: "indosat",
    quote: "Dulu sering salah beli paket malam gara-gara tidak baca syarat. Di sini dijelasin dulu di WhatsApp mana yang kuota utama penuh.",
  },
  {
    id: "rev-4",
    initials: "DF",
    name: "Dimas Fajar",
    role: "Pelajar SMA",
    providerId: "axis",
    quote: "Bronet 28 GB murah buat mabar bareng teman. Pernah hampir salah ketik nomor, untung diingetin sama form sebelum dikirim ke WA.",
  },
  {
    id: "rev-5",
    initials: "AL",
    name: "Ayu Lestari",
    role: "Admin toko online",
    providerId: "xl",
    quote: "Buat HP operasional toko, Xtra Combo Flex selalu aman. Struknya jelas jadi gampang direkap buat pengeluaran bulanan.",
  },
];

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "faq-inject",
    question: "Kuotanya masuk langsung (inject) atau harus gosok voucher?",
    answer: "Langsung masuk (inject) ke nomor HP tujuan. Kamu tidak perlu ketik kode dial atau gosok kartu fisik. Setelah status selesai, kamu dapat SMS notifikasi resmi dari provider.",
  },
  {
    id: "faq-bayar",
    question: "Bisa bayar pakai apa saja?",
    answer: "Menerima QRIS (bisa dari BCA, BRI, Mandiri, BNI, DANA, OVO, GoPay, ShopeePay), transfer langsung ke BCA/BRI, atau bayar tunai kalau mampir langsung ke konter di Margonda.",
  },
  {
    id: "faq-lambat",
    question: "Kalau kuota belum masuk setelah bayar bagaimana?",
    answer: "Biasanya kuota masuk dalam 1 sampai 5 menit. Jika sedang ada gangguan jaringan dari pusat provider, kami kabari lewat WhatsApp dan pantau sampai masuk. Kalau gagal total, dana dikembalikan penuh.",
  },
  {
    id: "faq-salah",
    question: "Bagaimana kalau salah kirim nomor HP?",
    answer: "Selama pesanan belum kami proses ke sistem, nomor masih bisa direvisi lewat WhatsApp. Karena transaksi inject yang sudah sukses tidak bisa dibatalkan oleh operator, pastikan cek ulang nomor di struk sebelum kirim.",
  },
  {
    id: "faq-akumulasi",
    question: "Apakah sisa kuota lama hangus atau menumpuk?",
    answer: "Tergantung aturan masing-masing operator. Paket sejenis di Telkomsel, Tri, dan Indosat umumnya memperpanjang atau menumpuk jika masih aktif. Tanyakan saja di WA sebelum bayar kalau ingin dicek dulu.",
  },
];

export function getProviderById(id: ProviderId): ProviderTheme {
  return PROVIDERS.find((p) => p.id === id) ?? PROVIDERS[0];
}
