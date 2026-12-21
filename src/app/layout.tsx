import type { Metadata, Viewport } from "next";
import {
  Bricolage_Grotesque,
  Familjen_Grotesk,
  IBM_Plex_Mono,
} from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/components/motion/AppProviders";
import { STORE_CONFIG } from "@/data/config";
import { PACKAGES } from "@/data/packages";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-bricolage",
  display: "swap",
});

const familjen = Familjen_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-familjen",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-mono",
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000");

const lowestPrice = Math.min(...PACKAGES.map((pkg) => pkg.price));
const defaultTitle = `${STORE_CONFIG.name}: Kuota Mulai Rp${lowestPrice.toLocaleString("id-ID")}, Tanpa Biaya Admin`;
const defaultDescription = `Papan harga Telkomsel, Indosat, XL, Axis, Tri, Smartfren, dan by.U. Pesan lewat WhatsApp tanpa biaya admin, buka ${STORE_CONFIG.openLabel}.`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: defaultTitle,
    template: `%s | ${STORE_CONFIG.name}`,
  },
  description: defaultDescription,
  applicationName: STORE_CONFIG.name,
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "/",
    siteName: STORE_CONFIG.name,
    title: defaultTitle,
    description: defaultDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: defaultTitle,
    description: defaultDescription,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F6F2E9" },
    { media: "(prefers-color-scheme: dark)", color: "#141210" },
  ],
};

// Apply saved theme and motion flags before first paint to prevent light/dark flash.
const initScript = `
(function(){
  try {
    var t = localStorage.getItem('kuotakita:theme');
    var dark = t === 'dark' || (!t && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', dark);
    var m = localStorage.getItem('kuotakita:reduce-motion');
    if (m === '1') document.documentElement.dataset.reduceMotion = 'true';
    var p = new URLSearchParams(window.location.search).get('provider');
    var allowed = ['telkomsel','indosat','xl','axis','tri','smartfren','byu'];
    document.documentElement.dataset.provider = allowed.indexOf(p) !== -1 ? p : 'telkomsel';
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      data-provider="telkomsel"
      suppressHydrationWarning
      className={`${bricolage.variable} ${familjen.variable} ${plexMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: initScript }} />
      </head>
      <body className="font-sans antialiased bg-paper text-ink selection:bg-brand-fill selection:text-brand-on-fill">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
