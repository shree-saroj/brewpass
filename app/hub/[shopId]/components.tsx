import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMugHot } from "@fortawesome/free-solid-svg-icons";
import { useState, useEffect } from "react";
import { rc } from "./types";

export function StampCard({
  activeStamps,
  stampGoal,
  shopId,
  shopName,
  reward,
  themeColor,
  customerName,
  customerPhone,
}: {
  activeStamps: number;
  stampGoal: number;
  shopId: string;
  shopName?: string;
  reward: string;
  themeColor?: string | null;
  customerName?: string | null;
  customerPhone?: string;
}) {
  const [shopLogo, setShopLogo] = useState<string | null>(null);
  const [stampLogo, setStampLogo] = useState<string | null>("☕");

  useEffect(() => {
    // Fetch shop logo
    fetch(`/api/public/shops/${shopId}/logo`)
      .then(r => r.json())
      .then(d => {
        if (d.success && d.data?.logo) {
          setShopLogo(d.data.logo);
        }
      })
      .catch(() => {});

    // Fetch shop stamp logo
    fetch(`/api/public/shops/${shopId}/stamp-logo`)
      .then(r => r.json())
      .then(d => {
        if (d.success && d.data?.stampLogo) {
          setStampLogo(d.data.stampLogo);
        }
      })
      .catch(() => {});
  }, [shopId]);

  const color = themeColor || "#e8a24b";
  const display = Math.min(activeStamps, stampGoal);
  const pct = Math.round((display / stampGoal) * 100);
  const cols =
    stampGoal <= 5
      ? stampGoal
      : stampGoal <= 8
        ? Math.ceil(stampGoal / 2)
        : Math.ceil(stampGoal / 3);
  return (
    <div
      style={{
        position: "relative",
        borderRadius: 24,
        overflow: "hidden",
        background:
          "linear-gradient(160deg,#1e1509 0%,#14100a 50%,#0d0a06 100%)",
        border: `1px solid ${rc(color, 0.22)}`,
        boxShadow: `0 32px 64px rgba(0,0,0,0.55),inset 0 1px 0 ${rc(color, 0.18)}`,
        maxWidth: 400,
        margin: "0 auto",
      }}
    >
      <div
        style={{
          height: 2,
          background: `linear-gradient(90deg,transparent,${rc(color, 0.4)},${color},${rc(color, 0.4)},transparent)`,
        }}
      />
      <div style={{ padding: "20px 20px 22px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            marginBottom: 18,
          }}
        >
          {shopLogo ? (
            <img
              src={shopLogo}
              alt={shopName}
              style={{
                width: 46,
                height: 46,
                borderRadius: 13,
                objectFit: "cover",
                border: `1.5px solid ${rc(color, 0.3)}`,
              }}
            />
          ) : (
            <div
              style={{
                width: 46,
                height: 46,
                borderRadius: 13,
                flexShrink: 0,
                background: `linear-gradient(145deg,${rc(color, 0.35)},${rc(color, 0.12)})`,
                border: `1.5px solid ${rc(color, 0.3)}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 22,
              }}
            >
              {stampLogo || <FontAwesomeIcon icon={faMugHot} />}
            </div>
          )}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontSize: 15,
                fontWeight: 700,
                color: "#f0e6d2",
                letterSpacing: -0.3,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {shopName || "Loyalty Card"}
            </div>
            <div
              style={{
                fontSize: 10,
                color: "rgba(240,230,210,0.3)",
                marginTop: 2,
                letterSpacing: 1.2,
              }}
            >
              LOYALTY CARD
            </div>
          </div>
          <div style={{ textAlign: "right", flexShrink: 0 }}>
            <div
              style={{ fontSize: 24, fontWeight: 800, color, lineHeight: 1 }}
            >
              {display}
              <span
                style={{
                  fontSize: 13,
                  color: rc(color, 0.45),
                  fontWeight: 500,
                }}
              >
                /{stampGoal}
              </span>
            </div>
          </div>
        </div>
        <div
          style={{
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.07)",
            borderRadius: 9,
            padding: "7px 12px",
            marginBottom: 18,
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <div
            style={{
              width: 5,
              height: 5,
              borderRadius: "50%",
              background: color,
              flexShrink: 0,
            }}
          />
          <span
            style={{
              fontSize: 10,
              color: "rgba(240,230,210,0.35)",
              fontWeight: 600,
              letterSpacing: 1,
            }}
          >
            MEMBER
          </span>
          <span
            style={{
              fontSize: 13,
              color: "#f0e6d2",
              fontWeight: 600,
              marginLeft: 4,
            }}
          >
            {customerName || customerPhone || "—"}
          </span>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${cols},1fr)`,
            gap: 7,
            marginBottom: 16,
          }}
        >
          {Array.from({ length: stampGoal }).map((_, i) => {
            const filled = i < display,
              isFree = i === stampGoal - 1,
              isWon = display >= stampGoal;
            if (isFree)
              return (
                <div
                  key={i}
                  style={{
                    aspectRatio: "1",
                    borderRadius: 11,
                    overflow: "hidden",
                    background: isWon
                      ? "linear-gradient(145deg,#22c55e,#16a34a)"
                      : `linear-gradient(145deg,${color},${rc(color, 0.75)})`,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: isWon
                      ? "0 4px 18px rgba(34,197,94,0.4)"
                      : `0 4px 18px ${rc(color, 0.38)}`,
                  }}
                >
                  <div style={{ fontSize: 17, marginBottom: 3 }}>
                    {stampLogo || <FontAwesomeIcon icon={faMugHot} />}
                  </div>
                  <div
                    style={{
                      fontSize: 8,
                      fontWeight: 900,
                      color: "#fff",
                      letterSpacing: 1.2,
                    }}
                  >
                    FREE
                  </div>
                </div>
              );
            return (
              <div
                key={i}
                style={{
                  aspectRatio: "1",
                  borderRadius: 11,
                  background: filled
                    ? rc(color, 0.14)
                    : "rgba(255,255,255,0.025)",
                  border: `1.5px solid ${filled ? rc(color, 0.38) : "rgba(255,255,255,0.06)"}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: filled ? 17 : 0,
                }}
              >
                {filled
                  ? stampLogo || <FontAwesomeIcon icon={faMugHot} />
                  : null}
              </div>
            );
          })}
        </div>
        <div
          style={{
            height: 2.5,
            background: "rgba(255,255,255,0.06)",
            borderRadius: 2,
            overflow: "hidden",
            marginBottom: 13,
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${pct}%`,
              background: `linear-gradient(90deg,${rc(color, 0.5)},${color})`,
              borderRadius: 2,
              transition: "width 0.7s",
            }}
          />
        </div>
        <div
          style={{
            textAlign: "center",
            fontSize: 12,
            fontWeight: 600,
            color: display >= stampGoal ? "#4ade80" : rc(color, 0.75),
          }}
        >
          {display >= stampGoal
            ? `🎉 Show this to staff for your free ${reward}`
            : `${stampGoal - display} more stamp${stampGoal - display !== 1 ? "s" : ""} for free ${reward}`}
        </div>
      </div>
      <div
        style={{
          height: 1,
          background: `linear-gradient(90deg,transparent,${rc(color, 0.18)},transparent)`,
        }}
      />
    </div>
  );
}

export const bg = "#070504";

export const inp: React.CSSProperties = {
  width: "100%",
  background: "rgba(255,255,255,0.045)",
  border: "1px solid rgba(255,255,255,0.09)",
  borderRadius: 14,
  padding: "15px 18px",
  color: "#f0e6d2",
  fontSize: 16,
  outline: "none",
  boxSizing: "border-box",
  fontFamily: "inherit",
};

export const btnP = (c: string): React.CSSProperties => ({
  width: "100%",
  background: `linear-gradient(145deg,${c},${rc(c, 0.82)})`,
  color: "#0a0700",
  border: "none",
  borderRadius: 14,
  padding: "17px",
  fontSize: 15,
  fontWeight: 700,
  cursor: "pointer",
  letterSpacing: 0.4,
  boxShadow: `0 4px 22px ${rc(c, 0.32)}`,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 10,
  fontFamily: "inherit",
});

export const btnG: React.CSSProperties = {
  width: "100%",
  background: "rgba(255,255,255,0.035)",
  border: "1px solid rgba(255,255,255,0.09)",
  borderRadius: 14,
  padding: "15px",
  fontSize: 14,
  color: "rgba(240,230,210,0.5)",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 8,
  fontFamily: "inherit",
};

export const card: React.CSSProperties = {
  background: "rgba(255,255,255,0.028)",
  border: "1px solid rgba(255,255,255,0.075)",
  borderRadius: 22,
  padding: "24px",
};

export const errBox: React.CSSProperties = {
  background: "rgba(239,68,68,0.08)",
  border: "1px solid rgba(239,68,68,0.2)",
  borderRadius: 12,
  padding: "12px 16px",
  color: "#fca5a5",
  fontSize: 13,
  display: "flex",
  alignItems: "flex-start",
  gap: 8,
  lineHeight: 1.5,
};

export const lbl: React.CSSProperties = {
  display: "block",
  color: "rgba(240,230,210,0.38)",
  fontSize: 10,
  marginBottom: 8,
  fontWeight: 700,
  letterSpacing: 1.5,
};

export function GlobalStyles() {
  return (
    <style>{`
      *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
      body{background:${bg};font-family:'DM Sans',system-ui,sans-serif;color:#f0e6d2}
      @keyframes fadeUp{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}
      @keyframes pulse{0%,100%{opacity:.6}50%{opacity:1}}
      @keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
      .a0{animation:fadeUp .5s cubic-bezier(.16,1,.3,1) both}
      .a1{animation:fadeUp .5s cubic-bezier(.16,1,.3,1) .08s both}
      .a2{animation:fadeUp .5s cubic-bezier(.16,1,.3,1) .14s both}
      .spin{width:17px;height:17px;border:2px solid rgba(10,7,0,.25);border-top-color:rgba(10,7,0,.85);border-radius:50%;animation:spin .65s linear infinite;flex-shrink:0}
      .puls{animation:pulse 2s ease-in-out infinite}
      .prog-card:hover{border-color:rgba(255,255,255,0.18)!important;transform:translateY(-2px)}
      .prog-card{transition:all 0.2s ease}
    `}</style>
  );
}

export function PageLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: bg,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        paddingBottom: 64,
      }}
    >
      <div style={{ width: "100%", maxWidth: 430, padding: "0 18px" }}>
        {children}
      </div>
    </div>
  );
}

export { rc };
