"use client";
import { use } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Coffee, Sparkles, Ticket, Clock, MapPin } from "lucide-react";
import { useShopData } from "../hooks";
import {
  PageLayout,
  GlobalStyles,
  rc,
  bg,
  card,
  btnG,
} from "../components";

export default function OffersPage({
  params,
}: {
  params: Promise<{ shopId: string }>;
}) {
  const { shopId } = use(params);
  const router = useRouter();
  const { shop, shopError } = useShopData(shopId);

  const activeTheme = shop?.themeColor || "#D4A574";

  if (shopError) {
    return (
      <PageLayout>
        <GlobalStyles />
        <div
          style={{
            minHeight: "100vh",
            background: bg,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "2rem",
            textAlign: "center",
            fontFamily: "system-ui, sans-serif",
          }}
        >
          <div>
            <div style={{ fontSize: 48, marginBottom: 20, opacity: 0.25 }}>
              <Coffee className="w-12 h-12 text-[#D4A574]" />
            </div>
            <p
              style={{
                color: "rgba(240,230,210,0.45)",
                fontSize: 18,
                fontWeight: 600,
              }}
            >
              Café not found
            </p>
          </div>
        </div>
      </PageLayout>
    );
  }

  if (!shop) {
    return (
      <PageLayout>
        <GlobalStyles />
        <div
          style={{
            minHeight: "100vh",
            background: bg,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "system-ui, sans-serif",
          }}
        >
          <div className="animate-spin w-12 h-12 border-4 border-[#D4A574]/20 border-t-[#D4A574] rounded-full" />
        </div>
      </PageLayout>
    );
  }

  const offers = shop.offers || [];

  return (
    <PageLayout>
      <GlobalStyles />
      
      {/* Header */}
      <div
        className="a0"
        style={{ textAlign: "center", padding: "32px 0 24px" }}
      >
        <button
          onClick={() => router.back()}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            color: "rgba(240,230,210,0.5)",
            fontSize: 13,
            fontWeight: 600,
            background: "none",
            border: "none",
            cursor: "pointer",
            marginBottom: 20,
            padding: 0,
          }}
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 12,
            marginBottom: 12,
          }}
        >
          <div
            style={{
              background: "rgba(34,197,94,0.15)",
              padding: 12,
              borderRadius: 14,
              border: "1px solid rgba(34,197,94,0.3)",
            }}
          >
            <Sparkles className="w-6 h-6 text-green-500" />
          </div>
          <h1
            style={{
              fontSize: 28,
              fontWeight: 800,
              color: "#f0e6d2",
              letterSpacing: -0.5,
            }}
          >
            Special Offers
          </h1>
        </div>
        
        <p
          style={{
            color: "rgba(240,230,210,0.35)",
            fontSize: 13,
            maxWidth: 280,
            margin: "0 auto",
            lineHeight: 1.5,
          }}
        >
          Exclusive deals and promotions at {shop.name}
        </p>
      </div>

      {/* Offers List */}
      <div className="a2" style={card}>
        {offers.length > 0 ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {offers.map((offer) => (
              <div
                key={offer.id}
                style={{
                  background: `linear-gradient(145deg, ${rc(activeTheme, 0.08)}, ${rc(activeTheme, 0.02)})`,
                  border: `1px solid ${rc(activeTheme, 0.15)}`,
                  borderRadius: 20,
                  padding: 20,
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 16,
                  transition: "all 0.2s ease",
                }}
                className="hover:border-[#D4A574]/40"
              >
                <div
                  style={{
                    background: rc(activeTheme, 0.12),
                    borderRadius: 16,
                    padding: 14,
                    border: `1px solid ${rc(activeTheme, 0.2)}`,
                    flexShrink: 0,
                  }}
                >
                  <Coffee className="w-6 h-6 text-[#D4A574]" />
                </div>
                
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                    <h3
                      style={{
                        fontSize: 17,
                        fontWeight: 700,
                        color: "#f0e6d2",
                        letterSpacing: -0.3,
                        margin: 0,
                        flex: 1,
                      }}
                    >
                      {offer.title}
                    </h3>
                    <span
                      style={{
                        fontSize: 24,
                        lineHeight: 1,
                      }}
                    >
                      {offer.emoji || "✨"}
                    </span>
                  </div>
                  
                  {offer.description && (
                    <p
                      style={{
                        color: "rgba(240,230,210,0.5)",
                        fontSize: 14,
                        lineHeight: 1.6,
                        marginBottom: 12,
                      }}
                    >
                      {offer.description}
                    </p>
                  )}
                  
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      fontSize: 11,
                      fontWeight: 600,
                      color: rc(activeTheme, 0.8),
                      textTransform: "uppercase",
                      letterSpacing: 0.5,
                    }}
                  >
                    <Ticket className="w-3.5 h-3.5" />
                    <span>Limited Time Offer</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div
            style={{
              textAlign: "center",
              padding: "48px 24px",
            }}
          >
            <div
              style={{
                fontSize: 56,
                marginBottom: 16,
                opacity: 0.4,
              }}
            >
              🎁
            </div>
            <h3
              style={{
                fontSize: 18,
                fontWeight: 700,
                color: "#f0e6d2",
                marginBottom: 8,
              }}
            >
              No active offers
            </h3>
            <p
              style={{
                color: "rgba(240,230,210,0.35)",
                fontSize: 14,
                lineHeight: 1.5,
              }}
            >
              Check back soon for exciting promotions and deals!
            </p>
          </div>
        )}
      </div>

      <div
        style={{
          textAlign: "center",
          marginTop: 36,
          paddingBottom: 8,
          fontSize: 9,
          color: "rgba(240,230,210,0.1)",
          letterSpacing: 0.8,
        }}
      >
        POWERED BY BREWPASS NEPAL
      </div>
    </PageLayout>
  );
}
