import type { Metadata } from "next";
import { Suspense } from "react";
import { PriceTicker } from "@/components/sections/PriceTicker";
import { Navbar } from "@/components/sections/Navbar";
import { HeroSection } from "@/components/sections/HeroSection";
import {
  ProviderCatalog,
  PackageSkeleton,
} from "@/components/sections/ProviderCatalog";
import { UsageCalculator } from "@/components/sections/UsageCalculator";
import { HowToOrder } from "@/components/sections/HowToOrder";
import { WhyBuyHere } from "@/components/sections/WhyBuyHere";
import { TestimonialsCarousel } from "@/components/sections/TestimonialsCarousel";
import { FaqSection } from "@/components/sections/FaqSection";
import { FooterSection } from "@/components/sections/FooterSection";
import { MobileStickyBar } from "@/components/sections/MobileStickyBar";
import { PerforationEdge } from "@/components/motion/PerforationEdge";
import { CustomCursor } from "@/components/motion/CustomCursor";
import { ScrollSkewShell } from "@/components/ui/ScrollSkewShell";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  return (
    <div className="min-h-svh flex flex-col bg-paper text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[90] focus:px-4 focus:py-2 focus:bg-ink focus:text-paper focus:rounded-sm focus:font-mono focus:text-xs"
      >
        Langsung ke konten utama
      </a>

      <PriceTicker />
      <Navbar />

      <main id="main-content" className="flex-1">
        <HeroSection />
        <PerforationEdge className="-mt-2 z-10 bg-transparent" />

        <ScrollSkewShell>
          <Suspense
            fallback={
              <section className="py-14 sm:py-20 bg-paper">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <PackageSkeleton />
                </div>
              </section>
            }
          >
            <ProviderCatalog />
          </Suspense>

          <PerforationEdge flip className="bg-paper" />
          <UsageCalculator />
          <HowToOrder />
          <WhyBuyHere />
          <TestimonialsCarousel />
          <FaqSection />
        </ScrollSkewShell>
      </main>

      <FooterSection />
      <MobileStickyBar />
      <CustomCursor />
    </div>
  );
}
