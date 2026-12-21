import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { STORE_CONFIG } from "@/data/config";
import { PACKAGES, PROVIDERS, getProviderById } from "@/data/packages";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";
export const OG_ALT =
  "KuotaKita: Kuota jalan terus, harga jelas di papan. 7 provider aktif, pesan lewat WhatsApp tanpa biaya admin.";

const FONTS_DIR = join(process.cwd(), "src/assets/fonts");

// Read static TTFs once at module scope so build-time generation skips repeated disk I/O.
const fontPromises = Promise.all([
  readFile(join(FONTS_DIR, "BricolageGrotesque-ExtraBold.ttf")),
  readFile(join(FONTS_DIR, "FamiljenGrotesk-Regular.ttf")),
  readFile(join(FONTS_DIR, "FamiljenGrotesk-SemiBold.ttf")),
  readFile(join(FONTS_DIR, "IBMPlexMono-Medium.ttf")),
  readFile(join(FONTS_DIR, "IBMPlexMono-SemiBold.ttf")),
]);

const SIGNAL_HEIGHTS = [10, 16, 22, 28];

const FEATURED_IDS = ["tri-happy-32", "isat-freedom-30", "tsel-combo-25"] as const;

const FASCIA_ITEMS = [
  "INJECT LANGSUNG",
  "QRIS & TRANSFER",
  "BUKA SETIAP HARI",
  "DEPOK & SELURUH INDONESIA",
];

function formatRp(amount: number): string {
  return `Rp${amount.toLocaleString("id-ID")}`;
}

export async function renderOgCard(): Promise<ImageResponse> {
  const [bricolageExtraBold, familjenRegular, familjenSemiBold, monoMedium, monoSemiBold] =
    await fontPromises;

  const cheapestPkg = [...PACKAGES].sort((a, b) => a.price - b.price)[0];
  const cheapestProvider = getProviderById(cheapestPkg.providerId);
  const featuredRows = FEATURED_IDS.map((id) => PACKAGES.find((p) => p.id === id)).filter(
    (p): p is NonNullable<typeof p> => Boolean(p)
  );
  const { code, discountAmount, minPurchase } = STORE_CONFIG.promoCoupon;

  const teethCount = 24;
  const toothWidth = 388 / teethCount;
  const teethPath = Array.from({ length: teethCount }, (_, i) => {
    const x0 = i * toothWidth;
    const xm = x0 + toothWidth / 2;
    const x1 = x0 + toothWidth;
    return `L ${xm.toFixed(2)} 12 L ${x1.toFixed(2)} 0`;
  }).join(" ");

  const shadowTeethPath = `M 0 0 ${teethPath} L 388 0 Z`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          position: "relative",
          backgroundColor: "#F6F2E9",
          color: "#181614",
          fontFamily: "Familjen Grotesk",
          overflow: "hidden",
        }}
      >
        {/* Top brand bar matching HeroSection hairline sweep */}
        <div
          style={{
            width: "1200px",
            height: "8px",
            backgroundColor: "#C41820",
            display: "flex",
            flexShrink: 0,
          }}
        />

        {/* Subtle concentric tower wave motif echoing HeroSection */}
        <svg
          width="600"
          height="600"
          viewBox="0 0 640 640"
          style={{
            position: "absolute",
            right: "-110px",
            top: "-50px",
            opacity: 0.11,
          }}
        >
          <circle
            cx="420"
            cy="240"
            r="96"
            fill="none"
            stroke="#C41820"
            strokeWidth="2"
            strokeDasharray="8 8"
          />
          <circle cx="420" cy="240" r="168" fill="none" stroke="#C41820" strokeWidth="2" />
          <circle
            cx="420"
            cy="240"
            r="244"
            fill="none"
            stroke="#C41820"
            strokeWidth="1.5"
            strokeDasharray="14 10"
          />
          <circle cx="420" cy="240" r="320" fill="none" stroke="#C41820" strokeWidth="1.5" />
          <line x1="420" y1="240" x2="420" y2="560" stroke="#C41820" strokeWidth="2.5" />
          <path d="M380 560 L420 260 L460 560" fill="none" stroke="#C41820" strokeWidth="2" />
          <circle cx="420" cy="240" r="9" fill="#C41820" />
        </svg>

        {/* Top receipt header strip */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            margin: "24px 56px 0 56px",
            paddingBottom: "18px",
            borderBottom: "2px dashed #857B6E",
            position: "relative",
          }}
        >
          <div style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: "14px" }}>
            <div
              style={{
                display: "flex",
                flexDirection: "row",
                alignItems: "flex-end",
                gap: "4px",
                height: "28px",
              }}
            >
              {SIGNAL_HEIGHTS.map((h, idx) => (
                <div
                  key={idx}
                  style={{
                    width: "6px",
                    height: `${h}px`,
                    backgroundColor: "#C41820",
                    borderRadius: "1px",
                    display: "flex",
                  }}
                />
              ))}
            </div>
            <span
              style={{
                fontFamily: "Bricolage Grotesque",
                fontWeight: 800,
                fontSize: "34px",
                letterSpacing: "-0.03em",
                color: "#181614",
                lineHeight: 1,
              }}
            >
              {STORE_CONFIG.name}
            </span>
          </div>

          <span
            style={{
              fontFamily: "IBM Plex Mono",
              fontWeight: 500,
              fontSize: "17px",
              color: "#59534B",
              letterSpacing: "-0.01em",
            }}
          >
            {`NO. PAPAN 01 / ${PROVIDERS.length} PROVIDER / ${STORE_CONFIG.openLabel}`}
          </span>
        </div>

        {/* Main split: poster headline left, perforated price-board receipt right */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            flex: 1,
            padding: "24px 56px 26px 56px",
            position: "relative",
          }}
        >
          {/* Left editorial hook column */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              width: "666px",
              paddingRight: "20px",
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                fontFamily: "Bricolage Grotesque",
                fontWeight: 800,
                fontSize: "62px",
                lineHeight: 1.0,
                letterSpacing: "-0.04em",
                color: "#181614",
              }}
            >
              <span style={{ whiteSpace: "nowrap" }}>Kuota jalan terus,</span>
              <span style={{ whiteSpace: "nowrap" }}>harga jelas di papan.</span>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                marginTop: "28px",
                fontSize: "27px",
                lineHeight: 1.4,
                color: "#59534B",
                fontWeight: 400,
              }}
            >
              <span>Pesan langsung lewat WhatsApp,</span>
              <div style={{ display: "flex", flexDirection: "row", alignItems: "center" }}>
                <div
                  style={{
                    display: "flex",
                    position: "relative",
                    padding: "0 3px",
                    marginLeft: "-3px",
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      left: 0,
                      right: 0,
                      bottom: "2px",
                      height: "13px",
                      backgroundColor: "#F3DF72",
                      borderRadius: "2px",
                      display: "flex",
                    }}
                  />
                  <span
                    style={{
                      position: "relative",
                      fontWeight: 600,
                      color: "#181614",
                    }}
                  >
                    tanpa biaya admin
                  </span>
                </div>
                <span style={{ marginLeft: "5px" }}>tambahan.</span>
              </div>
            </div>

            {/* All 7 active provider chips on one crisp horizontal row */}
            <div
              style={{
                display: "flex",
                flexDirection: "row",
                flexWrap: "nowrap",
                gap: "8px",
                marginTop: "36px",
              }}
            >
              {PROVIDERS.map((provider) => (
                <div
                  key={provider.id}
                  style={{
                    display: "flex",
                    flexDirection: "row",
                    alignItems: "center",
                    gap: "6px",
                    padding: "7px 10px",
                    backgroundColor: "#FFFDF8",
                    border: "1.5px solid #857B6E",
                    borderRadius: "4px",
                    fontSize: "15px",
                    fontWeight: 600,
                    color: "#181614",
                    whiteSpace: "nowrap",
                  }}
                >
                  <div
                    style={{
                      width: "8px",
                      height: "8px",
                      borderRadius: "99px",
                      backgroundColor: provider.brandLight,
                      display: "flex",
                    }}
                  />
                  <span>{provider.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right thermal receipt price card with serrated SVG bottom */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              width: "388px",
              position: "relative",
              flexShrink: 0,
            }}
          >
            {/* Matching serrated print-offset shadow behind the receipt */}
            <div
              style={{
                position: "absolute",
                top: "8px",
                left: "8px",
                right: "-8px",
                bottom: "-8px",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <div
                style={{
                  flex: 1,
                  backgroundColor: "#D6CEBF",
                  borderRadius: "4px 4px 0 0",
                  display: "flex",
                }}
              />
              <svg width="388" height="14" viewBox="0 0 388 14" style={{ display: "flex" }}>
                <path d={shadowTeethPath} fill="#D6CEBF" />
              </svg>
            </div>

            {/* Main receipt paper body */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                position: "relative",
                width: "388px",
                backgroundColor: "#FFFDF8",
                borderTop: "2px solid #857B6E",
                borderLeft: "2px solid #857B6E",
                borderRight: "2px solid #857B6E",
                borderRadius: "4px 4px 0 0",
              }}
            >
              {/* Ticket header */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "16px 22px 13px 22px",
                  borderBottom: "2px dashed #D6CEBF",
                }}
              >
                <span
                  style={{
                    fontFamily: "IBM Plex Mono",
                    fontWeight: 600,
                    fontSize: "13px",
                    color: "#59534B",
                    letterSpacing: "0.06em",
                  }}
                >
                  STRUK HARGA
                </span>
                <span
                  style={{
                    fontFamily: "IBM Plex Mono",
                    fontWeight: 600,
                    fontSize: "12px",
                    color: "#FFFDF8",
                    backgroundColor: "#C41820",
                    padding: "4px 9px",
                    borderRadius: "2px",
                    letterSpacing: "0.04em",
                  }}
                >
                  MULAI DARI
                </span>
              </div>

              {/* Anchoring lowest real package price */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  padding: "16px 22px 14px 22px",
                  borderBottom: "2px dashed #D6CEBF",
                }}
              >
                <span
                  style={{
                    fontFamily: "IBM Plex Mono",
                    fontWeight: 600,
                    fontSize: "52px",
                    lineHeight: 1.02,
                    letterSpacing: "-0.03em",
                    color: "#C41820",
                  }}
                >
                  {formatRp(cheapestPkg.price)}
                </span>
                <span
                  style={{
                    marginTop: "6px",
                    fontSize: "17px",
                    fontWeight: 600,
                    color: "#59534B",
                  }}
                >
                  {`${cheapestProvider.name} ${cheapestPkg.quotaGb} GB / ${cheapestPkg.validityDays} hari`}
                </span>
              </div>

              {/* Snapshot of 3 real popular monthly tiers */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  padding: "14px 22px 12px 22px",
                  gap: "10px",
                }}
              >
                {featuredRows.map((pkg) => {
                  const provider = getProviderById(pkg.providerId);
                  return (
                    <div
                      key={pkg.id}
                      style={{
                        display: "flex",
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "row",
                          alignItems: "center",
                          gap: "9px",
                        }}
                      >
                        <div
                          style={{
                            width: "8px",
                            height: "8px",
                            borderRadius: "99px",
                            backgroundColor: provider.brandLight,
                            display: "flex",
                          }}
                        />
                        <span
                          style={{
                            fontSize: "17px",
                            fontWeight: 600,
                            color: "#181614",
                          }}
                        >
                          {`${provider.name} ${pkg.quotaGb} GB`}
                        </span>
                      </div>
                      <span
                        style={{
                          fontFamily: "IBM Plex Mono",
                          fontWeight: 600,
                          fontSize: "16px",
                          color: "#181614",
                        }}
                      >
                        {formatRp(pkg.price)}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Honest coupon stamp matching PromoCouponTear */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  margin: "4px 20px 18px 20px",
                  padding: "10px 14px",
                  backgroundColor: "#F3DF72",
                  border: "1.5px dashed #181614",
                  borderRadius: "3px",
                  gap: "2px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    fontFamily: "IBM Plex Mono",
                    fontWeight: 600,
                    fontSize: "14px",
                    color: "#181614",
                  }}
                >
                  <span>{`KUPON: ${code}`}</span>
                  <span>{`-${formatRp(discountAmount)}`}</span>
                </div>
                <span
                  style={{
                    fontSize: "13px",
                    fontWeight: 400,
                    color: "#181614",
                  }}
                >
                  {`Transaksi pertama, min. ${formatRp(minPurchase)}`}
                </span>
              </div>
            </div>

            {/* Perforated serrated receipt bottom teeth */}
            <svg
              width="388"
              height="14"
              viewBox="0 0 388 14"
              style={{ display: "flex", position: "relative" }}
            >
              <path d={`M 1 0 L 1 0 ${teethPath} L 387 0 Z`} fill="#FFFDF8" />
              <path
                d={`M 1 0 ${teethPath} L 387 0`}
                fill="none"
                stroke="#857B6E"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        {/* Bottom counter fascia strip echoing HeroSection marquee */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            height: "52px",
            padding: "0 56px",
            backgroundColor: "#ECE6D8",
            borderTop: "2px solid #D6CEBF",
            fontFamily: "IBM Plex Mono",
            fontWeight: 500,
            fontSize: "15px",
            letterSpacing: "0.08em",
            color: "#59534B",
          }}
        >
          {FASCIA_ITEMS.flatMap((item, idx) =>
            idx > 0
              ? [
                  <span key={`sep-${idx}`} style={{ color: "#C41820", fontWeight: 600 }}>
                    *
                  </span>,
                  <span key={item}>{item}</span>,
                ]
              : [<span key={item}>{item}</span>]
          )}
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        {
          name: "Bricolage Grotesque",
          data: bricolageExtraBold,
          weight: 800,
          style: "normal",
        },
        {
          name: "Familjen Grotesk",
          data: familjenRegular,
          weight: 400,
          style: "normal",
        },
        {
          name: "Familjen Grotesk",
          data: familjenSemiBold,
          weight: 600,
          style: "normal",
        },
        {
          name: "IBM Plex Mono",
          data: monoMedium,
          weight: 500,
          style: "normal",
        },
        {
          name: "IBM Plex Mono",
          data: monoSemiBold,
          weight: 600,
          style: "normal",
        },
      ],
    }
  );
}
