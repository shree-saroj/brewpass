"use client";
import { use } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMugHot } from "@fortawesome/free-solid-svg-icons";
import { PageLayout, GlobalStyles, rc, bg, card } from "../components";
import { useShopData } from "../hooks";
import type { LoyaltyProgram } from "../types";

export default function ScanProgramsPage({
  params,
}: {
  params: Promise<{ shopId: string }>;
}) {
  const { shopId } = use(params);
  const { shop, shopError } = useShopData(shopId);

  const activeTheme = shop?.themeColor || "#e8a24b";

  if (shopError) {
    return (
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
            <FontAwesomeIcon icon={faMugHot} style={{ color: "#cb8e42" }} />
          </div>
          <p
            style={{
              color: "rgba(240,230,210,0.45)",
              fontSize: 18,
              fontWeight: 600,
            }}
          >
            Shop not found
          </p>
        </div>
      </div>
    );
  }

  const hasPrograms = (shop?.loyaltyPrograms?.length ?? 0) > 0;

  return (
    <PageLayout>
      <GlobalStyles />

      {/* HEADER */}
      <div
        className="a0"
        style={{ textAlign: "center", padding: "52px 0 32px" }}
      >
        {shop?.shopLogo ? (
          <img
            src={shop.shopLogo}
            alt={shop.name}
            style={{
              width: 78,
              height: 78,
              borderRadius: 22,
              objectFit: "cover",
              border: `2px solid ${rc(activeTheme, 0.28)}`,
              boxShadow: `0 0 0 7px ${rc(activeTheme, 0.07)},0 20px 50px rgba(0,0,0,0.55)`,
              marginBottom: 16,
              display: "block",
              margin: "0 auto 16px",
            }}
          />
        ) : shop ? (
          <div
            style={{
              width: 78,
              height: 78,
              borderRadius: 22,
              background: `linear-gradient(145deg,${rc(activeTheme, 0.28)},${rc(activeTheme, 0.1)})`,
              border: `2px solid ${rc(activeTheme, 0.28)}`,
              boxShadow: `0 0 0 7px ${rc(activeTheme, 0.07)},0 20px 50px rgba(0,0,0,0.45)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 34,
              margin: "0 auto 16px",
            }}
          >
            {shop.stampLogo || <FontAwesomeIcon icon={faMugHot} />}
          </div>
        ) : (
          <div
            style={{
              width: 78,
              height: 78,
              borderRadius: 22,
              background: "rgba(255,255,255,0.06)",
              margin: "0 auto 16px",
            }}
          />
        )}
        {shop ? (
          <>
            <h1
              style={{
                fontSize: 26,
                fontWeight: 700,
                color: "#f0e6d2",
                marginBottom: 6,
                letterSpacing: -0.3,
              }}
            >
              {shop.name}
            </h1>
            {shop.address && (
              <p
                style={{
                  fontSize: 12,
                  color: "rgba(240,230,210,0.3)",
                  marginBottom: 16,
                }}
              >
                {shop.address}
              </p>
            )}
          </>
        ) : (
          <div style={{ color: "rgba(240,230,210,0.3)", fontSize: 14 }}>
            Loading…
          </div>
        )}
      </div>

      {/* PROGRAM SELECTION */}
      {shop && (
        <div className="a2" style={card}>
          <a
            href={`/hub/${shopId}`}
            style={{
              background: "none",
              border: "none",
              color: "rgba(240,230,210,0.35)",
              fontSize: 10,
              cursor: "pointer",
              marginBottom: 22,
              padding: 0,
              letterSpacing: 1.5,
              textTransform: "uppercase" as const,
              textDecoration: "none",
              display: "inline-block",
            }}
          >
            ← BACK
          </a>
          <div
            style={{
              fontSize: 15,
              fontWeight: 700,
              color: "#f0e6d2",
              marginBottom: 6,
            }}
          >
            Choose a loyalty program
          </div>
          <div
            style={{
              fontSize: 13,
              color: "rgba(240,230,210,0.4)",
              marginBottom: 20,
            }}
          >
            Select which card you&apos;d like to stamp today
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 10,
              marginBottom: 16,
            }}
          >
            {shop.loyaltyPrograms.map((prog: LoyaltyProgram) => {
              const c = prog.themeColor || "#e8a24b";
              return (
                <a
                  key={prog.id}
                  href={`/hub/${shopId}/request?programId=${prog.id}`}
                  className="prog-card"
                  style={{
                    background: rc(c, 0.06),
                    border: `1.5px solid ${rc(c, 0.2)}`,
                    borderRadius: 16,
                    padding: "16px",
                    textAlign: "left",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    fontFamily: "inherit",
                    textDecoration: "none",
                    color: "inherit",
                  }}
                >
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 13,
                      background: rc(c, 0.15),
                      border: `1.5px solid ${rc(c, 0.3)}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 24,
                      flexShrink: 0,
                    }}
                  >
                    {prog.stampLogo || (
                      <FontAwesomeIcon
                        icon={faMugHot}
                        style={{ color: "#cb8e42" }}
                      />
                    )}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        fontSize: 15,
                        fontWeight: 700,
                        color: "#f0e6d2",
                        marginBottom: 3,
                      }}
                    >
                      {prog.name}
                    </div>
                    {prog.description && (
                      <div
                        style={{
                          fontSize: 12,
                          color: "rgba(240,230,210,0.4)",
                          marginBottom: 4,
                        }}
                      >
                        {prog.description}
                      </div>
                    )}
                    <div
                      style={{
                        fontSize: 11,
                        color: rc(c, 0.8),
                        fontWeight: 600,
                      }}
                    >
                      {prog.stampGoal} stamps → free {prog.reward}
                    </div>
                  </div>
                  <div style={{ fontSize: 18, color: "rgba(240,230,210,0.3)" }}>
                    →
                  </div>
                </a>
              );
            })}
          </div>

          {/* Also show legacy default program if it exists */}
          <a
            href={`/hub/${shopId}/request`}
            className="prog-card"
            style={{
              background: rc(activeTheme, 0.04),
              border: `1px solid rgba(255,255,255,0.07)`,
              borderRadius: 16,
              padding: "14px 16px",
              textAlign: "left",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 12,
              width: "100%",
              fontFamily: "inherit",
              textDecoration: "none",
              color: "inherit",
            }}
          >
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 11,
                background: "rgba(255,255,255,0.05)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 20,
                flexShrink: 0,
              }}
            >
              {shop.stampLogo || <FontAwesomeIcon icon={faMugHot} />}
            </div>
            <div style={{ flex: 1 }}>
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: "rgba(240,230,210,0.6)",
                }}
              >
                Default program
              </div>
              <div style={{ fontSize: 11, color: "rgba(240,230,210,0.3)" }}>
                {shop.stampGoal} stamps → free {shop.reward}
              </div>
            </div>
          </a>
        </div>
      )}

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
