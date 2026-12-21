"use client";

import { useEffect, useRef } from "react";
import { ORDER_STEPS } from "@/data/packages";
import { useMotionPreference } from "@/hooks/useMotionPreference";

// UX: Lazy-loads GSAP + ScrollTrigger near this section to draw the connecting step rail without bloating initial JS.
export function HowToOrder() {
  const sectionRef = useRef<HTMLElement>(null);
  const pathRef = useRef<SVGLineElement>(null);
  const { allowHeavyMotion, reducedMotion } = useMotionPreference();

  useEffect(() => {
    if (!allowHeavyMotion || reducedMotion || !sectionRef.current || !pathRef.current) {
      return;
    }

    let cancelled = false;
    let revertGsap: (() => void) | undefined;
    let onLenisScroll: (() => void) | undefined;

    const init = async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled || !sectionRef.current || !pathRef.current) return;

      gsap.registerPlugin(ScrollTrigger);
      onLenisScroll = () => ScrollTrigger.update();
      window.addEventListener("kuotakita:lenis-scroll", onLenisScroll);

      const line = pathRef.current;
      const totalLength = 1000;

      const ctx = gsap.context(() => {
        gsap.set(line, { strokeDasharray: totalLength, strokeDashoffset: totalLength });

        const mm = gsap.matchMedia();
        mm.add("(min-width: 1024px)", () => {
          gsap.to(line, {
            strokeDashoffset: 0,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 18%",
              end: "+=420",
              scrub: 0.6,
              pin: true,
              anticipatePin: 1,
            },
          });
        });

        mm.add("(max-width: 1023px)", () => {
          gsap.to(line, {
            strokeDashoffset: 0,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 75%",
              end: "bottom 55%",
              scrub: 0.5,
            },
          });
        });
      }, sectionRef);

      revertGsap = () => ctx.revert();
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          observer.disconnect();
          void init();
        }
      },
      { rootMargin: "320px 0px" }
    );

    observer.observe(sectionRef.current);

    return () => {
      cancelled = true;
      observer.disconnect();
      if (onLenisScroll) {
        window.removeEventListener("kuotakita:lenis-scroll", onLenisScroll);
      }
      revertGsap?.();
    };
  }, [allowHeavyMotion, reducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="cara-pesan"
      aria-labelledby="cara-pesan-heading"
      className="relative py-16 sm:py-24 bg-paper border-b border-rule overflow-x-clip"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12 space-y-2">
          <div className="font-mono text-xs text-ink-muted">
            Alur pesanan / tanpa daftar akun
          </div>
          <h2
            id="cara-pesan-heading"
            className="font-display text-[clamp(2rem,4.5vw,3.2rem)] font-bold leading-[1.03] tracking-[-0.03em] text-ink"
          >
            Dari pilih paket sampai kuota masuk
          </h2>
        </div>

        <div className="relative">
          {/* Connecting SVG dashed rail animated by GSAP on desktop/capable devices */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1000 8"
            preserveAspectRatio="none"
            className="hidden lg:block w-full h-2 mb-6 overflow-visible"
          >
            <line
              x1="0"
              y1="4"
              x2="1000"
              y2="4"
              stroke="var(--rule)"
              strokeWidth="2"
              strokeDasharray="8 8"
            />
            <line
              ref={pathRef}
              x1="0"
              y1="4"
              x2="1000"
              y2="4"
              stroke="var(--brand)"
              strokeWidth="2.5"
              className={!allowHeavyMotion ? "" : undefined}
            />
          </svg>

          <ol className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-10">
            {ORDER_STEPS.map((step, idx) => (
              <li
                key={step.number}
                className="relative pl-6 lg:pl-0 border-l-2 lg:border-l-0 border-dashed border-rule-strong lg:pt-2"
              >
                <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-dashed border-rule mb-4">
                  <span className="font-mono text-3xl sm:text-4xl font-semibold text-brand leading-none">
                    {step.number}
                  </span>
                  <span className="font-mono text-[11px] text-ink-muted">
                    {step.meta}
                  </span>
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-ink mb-2">
                  {step.title}
                </h3>
                <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
                  {step.detail}
                </p>
                {idx < ORDER_STEPS.length - 1 ? (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 60 8"
                    className="lg:hidden mt-6 w-14 h-2 text-brand"
                  >
                    <line
                      x1="0"
                      y1="4"
                      x2="60"
                      y2="4"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeDasharray="6 6"
                      className={reducedMotion ? "" : "dash-flow"}
                    />
                  </svg>
                ) : null}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
