import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, MessageCircle } from "lucide-react";
import { Navbar } from "@/components/sections/Navbar";
import { FooterSection } from "@/components/sections/FooterSection";
import { STORE_CONFIG } from "@/data/config";
import { buildGeneralWaUrl } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Syarat & Ketentuan",
  description: `Ketentuan transaksi, pengembalian dana, dan privasi nomor HP di ${STORE_CONFIG.name}.`,
  alternates: {
    canonical: "/syarat",
  },
};

export default function SyaratPage() {
  return (
    <div className="min-h-svh flex flex-col bg-paper text-ink">
      <Navbar />
      <main className="flex-1 py-12 sm:py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <Link
            href="/"
            className="link-draw inline-flex items-center gap-2 text-sm font-mono text-ink-muted hover:text-ink mb-8"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Kembali ke papan harga</span>
          </Link>

          <h1
            style={{ viewTransitionName: "page-title" }}
            className="font-display text-[clamp(2.1rem,5vw,3.4rem)] font-bold tracking-[-0.03em] leading-[1.05] text-ink mb-6"
          >
            Syarat & ketentuan pesanan
          </h1>

          <div className="space-y-8 text-base leading-relaxed text-ink-muted border-t border-dashed border-rule-strong pt-8">
            <section className="space-y-2">
              <h2 className="font-display text-xl font-bold text-ink">
                1. Harga & konfirmasi pembayaran
              </h2>
              <p>
                Harga yang tercantum di papan harga {STORE_CONFIG.name} dapat berubah sewaktu-waktu mengikuti kebijakan masing-masing operator. Admin akan memastikan harga terbaru lewat WhatsApp sebelum kamu melakukan transfer atau scan QRIS.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display text-xl font-bold text-ink">
                2. Kesalahan nomor tujuan
              </h2>
              <p>
                Periksa kembali nomor HP yang tertera pada struk sebelum mengirim pesan. Selama transaksi belum diproses ke sistem operator, nomor masih bisa direvisi. Paket inject yang sudah sukses masuk ke nomor yang keliru tidak dapat ditarik kembali.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display text-xl font-bold text-ink">
                3. Keterlambatan & pengembalian dana
              </h2>
              <p>
                Jika kuota belum masuk setelah 15 menit karena gangguan dari pusat operator, kami beri pilihan untuk menunggu hingga jaringan normal atau pengembalian dana penuh ke rekening maupun e-wallet asal.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-display text-xl font-bold text-ink">
                4. Privasi nomor telepon
              </h2>
              <p>
                Nomor HP yang kamu masukkan hanya dipakai untuk menyusun pesan WhatsApp ke konter dan memproses paket data yang kamu pesan. Website ini tidak menyimpan nomor HP ke server pihak ketiga.
              </p>
            </section>

            <div className="pt-4">
              <a
                href={buildGeneralWaUrl("Halo KuotaKita, saya mau tanya soal ketentuan pesanan.")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 min-h-[48px] px-5 rounded-md bg-brand-fill text-brand-on-fill text-sm font-semibold hover:opacity-95 transition-opacity"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Tanya admin lewat WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </main>
      <FooterSection />
    </div>
  );
}
