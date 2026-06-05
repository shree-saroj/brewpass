"use client";
import { use } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMugHot } from "@fortawesome/free-solid-svg-icons";
import {
  PageLayout,
  GlobalStyles,
  rc,
  bg,
  btnP,
  btnG,
  card,
} from "./../components";
import { StampCard } from "./../components";
import { useShopData } from "./../hooks";

export default function ScanDuplicatePage({
  params,
  searchParams,
}: {
  params: Promise<{ shopId: string }>;
  searchParams: Promise<Record<string, string>>;
}) {
  const { shopId } = use(params);
  const sp = use(searchParams);
  const { shop, shopError } = useShopData(shopId);

  const phone = sp.phone || "";
  const programId = sp.programId || "";
  const programName = sp.programName || "";
  const activeStamps = parseInt(sp.activeStamps || "0", 10);
  const stampGoal = parseInt(sp.stampGoal || "0", 10);
  const reward = sp.reward || "";
  const themeColor = sp.themeColor || "";
  const customerName = sp.customerName || "";

  const activeTheme = themeColor || shop?.themeColor || "#e8a24b";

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
            {programName && (
              <div
                style={{
                  fontSize: 13,
                  color: "rgba(240,230,210,0.4)",
                }}
              >
                {programName}
              </div>
            )}
          </>
        ) : (
          <div style={{ color: "rgba(240,230,210,0.3)", fontSize: 14 }}>
            Loading…
          </div>
        )}
      </div>

      {/* DUPLICATE MESSAGE */}
      <div className="a2" style={{ ...card, textAlign: "center" }}>
        <div style={{ fontSize: 40, marginBottom: 16, opacity: 0.4 }}>⏳</div>
        <h2
          style={{
            fontSize: 20,
            fontWeight: 600,
            color: "#f0e6d2",
            marginBottom: 10,
          }}
        >
          Already pending
        </h2>
        <p
          style={{
            color: "rgba(240,230,210,0.38)",
            fontSize: 13,
            lineHeight: 1.7,
            marginBottom: 28,
          }}
        >
          Your previous request is waiting. Show your phone to staff.
        </p>

        {stampGoal && reward && (
          <div style={{ marginBottom: 24 }}>
            <StampCard
              activeStamps={activeStamps}
              stampGoal={stampGoal}
              shopId={shopId}
              shopName={shop?.name}
              reward={reward}
              themeColor={themeColor || undefined}
              customerName={customerName || undefined}
              customerPhone={phone}
            />
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <a
            href={`/hub/${shopId}/pending?phone=${encodeURIComponent(phone)}&programId=${encodeURIComponent(programId)}&programName=${encodeURIComponent(programName)}&activeStamps=${activeStamps}&stampGoal=${stampGoal}&reward=${encodeURIComponent(reward)}&themeColor=${encodeURIComponent(themeColor)}&customerName=${encodeURIComponent(customerName)}`}
            style={{ textDecoration: "none" }}
          >
            <button style={btnP(activeTheme)}>⏳ View Pending Status</button>
          </a>
          <a
            href={`/hub/${shopId}/card?phone=${encodeURIComponent(phone)}`}
            style={{ textDecoration: "none" }}
          >
            <button style={btnG}>🎫 Check My Stamps</button>
          </a>
          <a href={`/hub/${shopId}`} style={{ textDecoration: "none" }}>
            <button style={btnG}>← Back to home</button>
          </a>
        </div>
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
