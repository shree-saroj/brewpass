"use client";
import {
  faArrowLeft,
  faArrowRight,
  faArrowTrendUp,
  faBell,
  faBreadSlice,
  faChartColumn,
  faCheck,
  faCircleArrowRight,
  faCircleCheck,
  faCreditCard,
  faGift,
  faHourglass,
  faLayerGroup,
  faLocationDot,
  faMobileScreenButton,
  faMugHot,
  faMugSaucer,
  faStar,
  faUsers,
  faUtensils,
  faWallet,
  faWifi,
} from "@fortawesome/free-solid-svg-icons";
import { faEnvelope, faHeart } from "@fortawesome/free-regular-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Link from "next/link";
import { useState, useEffect } from "react";
import { faFacebook, faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import { Store, Wallet } from "lucide-react";

// ─── Design Tokens ────────────────────────────────────────────────────────────
const T = {
  bg: "#050403",
  surface: "#0a0806",
  card: "#120e0a",
  cardHover: "#1a140f",
  border: "rgba(232,162,75,0.15)",
  borderSub: "rgba(255,255,255,0.04)",
  gold: "#e8a24b",
  goldSoft: "rgba(232,162,75,0.08)",
  goldGlow: "rgba(232,162,75,0.25)",
  text: "#fdf8f0",
  muted: "rgba(253,248,240,0.6)",
  faint: "rgba(253,248,240,0.3)",
  ghost: "rgba(253,248,240,0.1)",
  ink: "#050403",
  green: "#4ade80",
  blue: "#60a5fa",
};

// Claymorphism utility shadows
const clayShadow = (color: string = T.gold) => `
  0 8px 32px -4px rgba(0,0,0,0.5),
  inset 0 1px 1px 0 rgba(255,255,255,0.05),
  0 4px 12px -2px ${color}15
`;

const grad = `linear-gradient(135deg, #e8a24b, #f4b966)`;
const gradDark = `linear-gradient(135deg, #1a140f, #0a0806)`;

// ─── Animated stamp card demo ─────────────────────────────────────────────────
function StampCardDemo() {
  const [stamps, setStamps] = useState(4);
  useEffect(() => {
    const t = setInterval(() => setStamps((s) => (s >= 7 ? 0 : s + 1)), 2000);
    return () => clearInterval(t);
  }, []);
  const goal = 7;
  return (
    <div
      style={{
        background: "linear-gradient(165deg, #1e150a, #0a0806)",
        border: `1px solid ${T.border}`,
        borderRadius: 32,
        padding: "24px",
        width: "100%",
        maxWidth: 340,
        boxShadow: clayShadow(),
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: "-20%",
          right: "-20%",
          width: "60%",
          height: "60%",
          background: "radial-gradient(circle, rgba(232,162,75,0.08) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 20,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              fontSize: 20,
              background: "rgba(232,162,75,0.12)",
              border: `1px solid ${T.gold}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "inset 0 1px 1px rgba(255,255,255,0.05)",
            }}
          >
            <FontAwesomeIcon icon={faMugHot} style={{ color: T.gold }} />
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 800, color: T.text, letterSpacing: -0.3 }}>
              Himalayan Brew
            </div>
            <div style={{ fontSize: 9, color: T.faint, letterSpacing: 1.5, fontWeight: 700, textTransform: "uppercase" }}>
              Member Hub
            </div>
          </div>
        </div>
        <div
          style={{
            fontSize: 24,
            fontWeight: 900,
            color: T.gold,
            lineHeight: 1,
            textShadow: `0 0 20px ${T.gold}40`,
          }}
        >
          {Math.min(stamps, goal)}
          <span style={{ fontSize: 12, color: T.faint, fontWeight: 500, marginLeft: 2 }}>/{goal}</span>
        </div>
      </div>

      <div
        style={{
          background: "rgba(255,255,255,0.02)",
          border: `1px solid ${T.borderSub}`,
          borderRadius: 14,
          padding: "8px 12px",
          marginBottom: 18,
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        <div className="livdot" style={{ width: 6, height: 6, borderRadius: "50%", background: T.green }} />
        <span style={{ fontSize: 11, color: T.text, fontWeight: 700 }}>Active Card</span>
        <div style={{ flex: 1 }} />
        <span style={{ fontSize: 10, color: T.faint, fontWeight: 500 }}>ID: 8821</span>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4,1fr)",
          gap: 8,
          marginBottom: 18,
        }}
      >
        {Array.from({ length: goal }).map((_, i) => {
          const filled = i < Math.min(stamps, goal),
            isFree = i === goal - 1,
            won = stamps >= goal;

          if (isFree)
            return (
              <div
                key={i}
                style={{
                  aspectRatio: "1",
                  borderRadius: 14,
                  background: won ? `linear-gradient(135deg, ${T.green}, #16a34a)` : grad,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)",
                  boxShadow: won ? "0 8px 16px rgba(34,197,94,0.3)" : "none",
                  transform: won ? "scale(1.05)" : "none",
                }}
              >
                <FontAwesomeIcon icon={faGift} style={{ fontSize: 16, color: won ? "#fff" : "#000" }} />
                <div style={{ fontSize: 7, fontWeight: 900, color: won ? "#fff" : "#000", letterSpacing: 0.5, marginTop: 2 }}>FREE</div>
              </div>
            );

          return (
            <div
              key={i}
              style={{
                aspectRatio: "1",
                borderRadius: 14,
                background: filled ? `${T.gold}15` : "rgba(255,255,255,0.02)",
                border: `1.5px solid ${filled ? T.gold + "40" : T.borderSub}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 18,
                transition: "all 0.4s ease",
                boxShadow: filled ? `inset 0 2px 4px rgba(0,0,0,0.2)` : "none",
              }}
            >
              {filled ? <FontAwesomeIcon icon={faMugHot} style={{ color: T.gold }} /> : null}
            </div>
          );
        })}
      </div>

      <div style={{ padding: "0 4px" }}>
        <div style={{ height: 6, background: "rgba(255,255,255,0.04)", borderRadius: 10, marginBottom: 12, overflow: "hidden" }}>
          <div
            style={{
              height: "100%",
              width: `${Math.round((Math.min(stamps, goal) / goal) * 100)}%`,
              background: grad,
              borderRadius: 10,
              transition: "width 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)",
              boxShadow: `0 0 12px ${T.gold}40`,
            }}
          />
        </div>
        <div style={{ textAlign: "center", fontSize: 12, fontWeight: 700, color: stamps >= goal ? T.green : T.gold, opacity: 0.9 }}>
          {stamps >= goal ? "✨ Reward ready to claim!" : `${goal - stamps} stamps to your next treat`}
        </div>
      </div>
    </div>
  );
}

// ─── FAQ accordion ────────────────────────────────────────────────────────────
function FAQ({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ marginBottom: 12 }}>
      <button
        onClick={() => setOpen(!open)}
        style={{
          width: "100%",
          background: open ? "rgba(255,255,255,0.02)" : "transparent",
          border: `1px solid ${open ? T.borderSub : "transparent"}`,
          borderRadius: 20,
          padding: "20px 24px",
          cursor: "pointer",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 16,
          textAlign: "left",
          fontFamily: "inherit",
          transition: "all 0.3s ease",
        }}
      >
        <span style={{ fontSize: 16, fontWeight: 700, color: T.text, lineHeight: 1.4 }}>
          {q}
        </span>
        <div
          style={{
            width: 32,
            height: 32,
            minWidth: 32,
            borderRadius: 12,
            background: open ? T.gold : "rgba(255,255,255,0.05)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: open ? T.bg : T.gold,
            fontSize: 20,
            transform: open ? "rotate(135deg)" : "none",
            transition: "all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)",
            boxShadow: open ? `0 0 15px ${T.gold}40` : "none",
          }}
        >
          +
        </div>
      </button>
      <div
        style={{
          overflow: "hidden",
          maxHeight: open ? 500 : 0,
          transition: "all 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
          fontSize: 15,
          color: T.muted,
          lineHeight: 1.7,
          padding: open ? "0 24px 20px" : "0 24px",
          opacity: open ? 1 : 0,
        }}
      >
        <div style={{ paddingTop: 8 }}>{a}</div>
      </div>
    </div>
  );
}
// ─── Heart note sticky card ───────────────────────────────────────────────────
function HeartNoteCard({
  text,
  author,
  mood,
  rotate,
}: {
  text: string;
  author: string;
  mood: string;
  rotate: number;
}) {
  const moodColors: Record<string, string> = {
    happy: "#fef9c3",
    love: "#fce7f3",
    surprise: "#ede9fe",
    excited: "#dcfce7",
  };
  return (
    <div
      style={{
        background: moodColors[mood] || "#fef9c3",
        borderRadius: 14,
        padding: "14px 16px",
        boxShadow: "0 4px 18px rgba(0,0,0,0.15)",
        transform: `rotate(${rotate}deg)`,
        flex: "1 1 160px",
        minWidth: 150,
        maxWidth: 240,
      }}
    >
      <div
        style={{
          fontSize: 13,
          color: "#44320a",
          lineHeight: 1.65,
          marginBottom: 8,
          fontStyle: "italic",
        }}
      >
        "{text}"
      </div>
      <div style={{ fontSize: 10, color: "#8a6020", fontWeight: 700 }}>
        — {author}
      </div>
    </div>
  );
}

// ─── Wallet preview ───────────────────────────────────────────────────────────
function WalletPreview() {
  return (
    <div
      style={{
        background: "linear-gradient(145deg, #120e0a, #050403)",
        border: `1px solid ${T.border}`,
        borderRadius: 32,
        padding: "24px",
        width: "100%",
        maxWidth: 340,
        boxShadow: clayShadow(),
      }}
    >
      <div
        style={{
          fontSize: 10,
          color: T.faint,
          fontWeight: 800,
          letterSpacing: 2,
          marginBottom: 16,
          textTransform: "uppercase",
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <FontAwesomeIcon icon={faWallet} style={{ color: T.gold }} /> My BrewPass Wallet
      </div>
      {[
        {
          name: "Everest Coffee",
          stamps: 5,
          goal: 7,
          emoji: <FontAwesomeIcon icon={faMugHot} />,
          ready: false,
          color: T.gold,
        },
        {
          name: "Lakeside Bakery",
          stamps: 3,
          goal: 5,
          emoji: <FontAwesomeIcon icon={faBreadSlice} />,
          ready: false,
          color: "#fb923c",
        },
        {
          name: "Patan Tea Hub",
          stamps: 7,
          goal: 7,
          emoji: <FontAwesomeIcon icon={faMugSaucer} />,
          ready: true,
          color: T.green,
        },
      ].map((shop) => (
        <div
          key={shop.name}
          style={{
            background: shop.ready ? `${T.green}08` : "rgba(255,255,255,0.02)",
            border: `1px solid ${shop.ready ? `${T.green}30` : T.borderSub}`,
            borderRadius: 20,
            padding: "14px 16px",
            marginBottom: 10,
            display: "flex",
            alignItems: "center",
            gap: 12,
            transition: "all 0.3s ease",
          }}
        >
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              background: `${shop.color}15`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 18,
              color: shop.color,
            }}
          >
            {shop.emoji}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontSize: 13,
                fontWeight: 800,
                color: T.text,
                marginBottom: 4,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {shop.name}
            </div>
            <div style={{ display: "flex", gap: 4 }}>
              {Array.from({ length: shop.goal }).map((_, i) => (
                <div
                  key={i}
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: 2,
                    background: i < shop.stamps ? shop.color : "rgba(255,255,255,0.06)",
                    boxShadow: i < shop.stamps ? `0 0 6px ${shop.color}40` : "none",
                  }}
                />
              ))}
            </div>
          </div>
          {shop.ready && (
            <div
              style={{
                fontSize: 9,
                fontWeight: 900,
                color: T.bg,
                background: T.green,
                borderRadius: 8,
                padding: "4px 8px",
                letterSpacing: 0.5,
                boxShadow: `0 4px 10px ${T.green}40`,
              }}
            >
              READY
            </div>
          )}
        </div>
      ))}
      <div style={{ fontSize: 11, color: T.faint, textAlign: "center", marginTop: 8, fontWeight: 600 }}>
        3 active cards • 1 reward ready
      </div>
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function LandingPage() {
  const [waitlist, setWaitlist] = useState("");
  const [joined, setJoined] = useState(false);
  const [waitlistLoading, setWaitlistLoading] = useState(false);
  const [activeFeature, setActiveFeature] = useState(0);

  async function joinWaitlist() {
    if (!waitlist.trim() || waitlistLoading) return;
    setWaitlistLoading(true);
    await fetch("/api/waitlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contact: waitlist.trim() }),
    }).catch(() => { });
    setJoined(true);
    setWaitlistLoading(false);
  }

  const features = [
    {
      icon: <FontAwesomeIcon icon={faMobileScreenButton} />,
      title: "Frictionless Membership",
      desc: "No apps to download. No paper cards to lose. Customers join by scanning a QR — their phone number is their identity.",
    },
    {
      icon: <FontAwesomeIcon icon={faUtensils} />,
      title: "Digital Menu & Daily Specials",
      desc: "Update your offerings in seconds. Highlight the morning's fresh batch or a seasonal brew without reprinting a single page.",
    },
    {
      icon: <FontAwesomeIcon icon={faWifi} />,
      title: "The Perfect Connection",
      desc: "A dedicated scan-to-connect portal for your WiFi. Keep your regulars connected without the password tag-team.",
    },
    {
      icon: <FontAwesomeIcon icon={faHeart} />,
      title: "Neighborhood Love Wall",
      desc: "Let your community leave digital notes on your wall. Curate the testimonials that make your cafe feel like home.",
    },
    {
      icon: <FontAwesomeIcon icon={faChartColumn} />,
      title: "Business Instincts, Powered by Data",
      desc: "See your busiest hours and most loyal regulars. Know exactly how many rewards are waiting to be claimed.",
    },
    {
      icon: <FontAwesomeIcon icon={faCircleCheck} />,
      title: "Barista-First Dashboard",
      desc: "Designed for speed. Approve stamps and manage rewards with a single tap, keeping the line moving during the morning rush.",
    },
    {
      icon: <FontAwesomeIcon icon={faLayerGroup} />,
      title: "Multiple Rituals",
      desc: "Run separate programs for coffee, lunch, or specialized workshops. Different rewards for different rituals.",
    },
    {
      icon: <FontAwesomeIcon icon={faLocationDot} />,
      title: "True Presence Protection",
      desc: "Optional geofencing ensures customers are actually in your shop when they request a stamp. No remote requests.",
    },
    {
      icon: <FontAwesomeIcon icon={faBell} />,
      title: "Instant Staff Alerts",
      desc: "Real-time sound and visual cues when a customer needs attention. Your staff never misses a beat.",
    },
  ];

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: T.bg,
        color: T.text,
        fontFamily: '"DM Sans", system-ui, -apple-system, sans-serif',
        overflowX: "hidden",
      }}
    >
      <style>{`
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }
        body { background: ${T.bg}; overflow-x: hidden; }

        @keyframes fadeUp { from { opacity:0; transform:translateY(20px) } to { opacity:1; transform:translateY(0) } }
        @keyframes float  { 0%,100% { transform:translateY(0) } 50% { transform:translateY(-10px) } }
        @keyframes pulse  { 0%,100% { opacity:1 } 50% { opacity:0.4 } }

        .f1 { animation: fadeUp 0.6s ease-out both; }
        .f2 { animation: fadeUp 0.6s ease-out 0.1s both; }
        .f3 { animation: fadeUp 0.6s ease-out 0.2s both; }
        .f4 { animation: fadeUp 0.6s ease-out 0.3s both; }
        .f5 { animation: fadeUp 0.6s ease-out 0.4s both; }
        .floaty { animation: float 6s ease-in-out infinite; }
        .livdot { animation: pulse 2s ease-in-out infinite; }

        .pbtn { transition: transform 0.15s, box-shadow 0.15s; display: inline-flex; align-items: center; gap: 8px; }
        .pbtn:hover { transform: translateY(-2px); box-shadow: 0 10px 36px rgba(232,162,75,0.45) !important; }
        .pbtn:active { transform: scale(0.97); }
        .feat-btn { transition: all 0.2s; cursor: pointer; border: none; text-align: left; font-family: inherit; width: 100%; }
        .feat-btn:hover { background: rgba(232,162,75,0.07) !important; }

        input::placeholder { color: rgba(245,237,224,0.10); }
        * { -webkit-tap-highlight-color: transparent; }
        a:focus-visible, button:focus-visible { outline: 2px solid #e8a24b; outline-offset: 3px; border-radius: 8px; }

        /* ─ Section padding ─ */
        .sp { padding-left: clamp(1.25rem, 4vw, 2rem); padding-right: clamp(1.25rem, 4vw, 2rem); }

        /* ─ Navigation ─ */
        .nav-desktop { display: flex; align-items: center; gap: 4px; }
        .nav-mobile  { display: none; align-items: center; gap: 8px; }

        /* ─ Hero ─ */
        .hero-grid { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(2rem, 5vw, 4rem); align-items: center; }
        .trust-badges { display: flex; gap: 8px; flex-wrap: wrap; }
        .hero-btns { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }

        /* ─ Stats ─ */
        .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); }

        /* ─ Value props ─ */
        .value-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; }

        /* ─ Steps ─ */
        .steps-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; }

        /* ─ Demo + Wallet ─ */
        .demo-wallet-grid { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(1.5rem, 4vw, 3rem); align-items: center; }
        .demo-col { display: flex; flex-direction: column; align-items: flex-start; }

        /* ─ Features ─ */
        .features-grid { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(1.5rem, 4vw, 3rem); align-items: start; }
        .dash-sticky { position: sticky; top: 84px; }

        /* ─ Heart notes ─ */
        .notes-row { display: flex; gap: 20px; justify-content: center; flex-wrap: wrap; }

        /* ─ Pricing ─ */
        .plans-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.25rem; }

        /* ─ Footer ─ */
        .footer-links { display: flex; gap: 4px; flex-wrap: wrap; align-items: flex-start; }
        .footer-top { display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1.5rem; }

        /* ─ CTA ─ */
        .cta-links { display: flex; gap: 16px; align-items: center; flex-wrap: wrap; justify-content: center; }
        .waitlist-form { display: flex; gap: 10px; max-width: 500px; margin: 0 auto; }

        /* ─ Sticky mobile CTA ─ */
        .sticky-cta { display: none; }

        /* Phone floating labels ─ shown only on desktop */
        .phone-label { display: flex; }

        /* ══ TABLET ≤1024px ══ */
        @media (max-width: 1024px) {
          .plans-row { grid-template-columns: 1fr; max-width: 440px; margin-left: auto; margin-right: auto; }
          .features-grid { grid-template-columns: 1fr; }
          .dash-sticky { position: static; }
          .value-grid { grid-template-columns: 1fr; }
        }

        /* ══ TABLET ≤900px ══ */
        @media (max-width: 900px) {
          .hero-grid { grid-template-columns: 1fr; text-align: center; }
          .phone-col { order: -1; display: flex; justify-content: center; }
          .phone-label { display: none; }
          .trust-badges { justify-content: center; }
          .hero-btns { flex-direction: column; align-items: center; }
          .hero-btns a, .hero-btns button { width: 100%; max-width: 360px; justify-content: center; }
          .demo-wallet-grid { grid-template-columns: 1fr; }
          .demo-col { align-items: center; text-align: center; }
        }

        /* ══ MOBILE ≤768px ══ */
        @media (max-width: 768px) {
          /* Nav */
          .nav-desktop { display: none; }
          .nav-mobile  { display: flex; }

          /* Layouts */
          .stats-grid { grid-template-columns: repeat(2, 1fr); }
          .steps-row { grid-template-columns: 1fr; }

          /* Sticky CTA */
          .sticky-cta { display: block; }
          .body-pad { padding-bottom: 82px; }

          .hide-mobile { display: none !important; }
        }

        /* ══ SMALL MOBILE ≤480px ══ */
        @media (max-width: 480px) {
          .waitlist-form { flex-direction: column; }
          .waitlist-form input, .waitlist-form button { width: 100% !important; }
          .cta-links { flex-direction: column; gap: 8px; }
          .notes-row { gap: 14px; }
        }
      `}</style>

      {/* ════════ NAVBAR ════════ */}
      <nav
        style={{
          position: "sticky",
          top: 0,
          zIndex: 100,
          background: "rgba(8,6,4,0.93)",
          backdropFilter: "blur(20px)",
          borderBottom: `1px solid rgba(255,255,255,0.055)`,
        }}
      >
        <div
          style={{
            maxWidth: 1180,
            margin: "0 auto",
            padding: "0 clamp(1rem,3vw,1.5rem)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            height: 64,
          }}
        >
          <Link
            href="/"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              textDecoration: "none",
              flexShrink: 0,
            }}
          >
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 12,
                background: grad,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 20,
                boxShadow: `0 4px 12px ${T.gold}40`,
              }}
            >
              <FontAwesomeIcon icon={faMugHot} style={{ color: "#000" }} />
            </div>
            <span
              style={{
                fontFamily: "Georgia, serif",
                fontSize: 24,
                fontWeight: 900,
                letterSpacing: -0.8,
              }}
            >
              <span style={{ color: T.gold }}>Brew</span>
              <span style={{ color: T.text }}>Pass</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="nav-desktop">
            {[
              ["#how-it-works", "How it works"],
              ["#features", "Features"],
              ["#pricing", "Pricing"],
            ].map(([href, label]) => (
              <a
                key={href}
                href={href}
                style={{
                  color: T.faint,
                  fontSize: 14,
                  textDecoration: "none",
                  padding: "8px 13px",
                  borderRadius: 8,
                  transition: "color 0.15s",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = T.text)}
                onMouseLeave={(e) => (e.currentTarget.style.color = T.faint)}
              >
                {label}
              </a>
            ))}
            <Link
              href="/customer/auth"
              style={{
                color: T.muted,
                fontSize: 14,
                textDecoration: "none",
                padding: "8px 13px",
                marginLeft: 4,
              }}
            >
              Customer
            </Link>
            <Link
              href="/login"
              style={{
                color: T.muted,
                fontSize: 14,
                textDecoration: "none",
                padding: "8px 13px",
              }}
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="pbtn"
              style={{
                background: grad,
                color: T.ink,
                fontWeight: 800,
                fontSize: 13,
                padding: "9px 20px",
                borderRadius: 10,
                textDecoration: "none",
                boxShadow: `0 2px 14px rgba(232,162,75,0.25)`,
              }}
            >
              Get started free
            </Link>
          </div>

          {/* Mobile nav */}
          <div className="nav-mobile">
            
            <a
              href="#hero-cta"
              style={{
                background: grad,
                color: T.ink,
                fontWeight: 800,
                fontSize: 13,
                padding: "9px 16px",
                borderRadius: 9,
                textDecoration: "none",
              }}
            >
              Get Started
            </a>
          </div>
        </div>
      </nav>

      <div className="body-pad">
        {/* ════════ HERO ════════ */}
        <section
          className="sp"
          style={{
            maxWidth: 1200,
            margin: "0 auto",
            paddingTop: "clamp(3rem, 10vw, 6rem)",
            paddingBottom: "clamp(3rem, 8vw, 4rem)",
          }}
        >
          <div className="hero-grid">
            <div className="f1">
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "6px 12px",
                  borderRadius: 30,
                  background: `${T.gold}10`,
                  border: `1px solid ${T.gold}20`,
                  marginBottom: 24,
                }}
              >
                <div className="livdot" style={{ width: 6, height: 6, borderRadius: "50%", background: T.gold }} />
                <span style={{ fontSize: 11, fontWeight: 900, color: T.gold, letterSpacing: 1, textTransform: "uppercase" }}>
                  Now brewing in Kathmandu
                </span>
              </div>

              <h1
                style={{
                  fontSize: "clamp(2.5rem, 6vw, 4.2rem)",
                  fontWeight: 900,
                  lineHeight: 1.05,
                  marginBottom: 24,
                  letterSpacing: -1.5,
                  color: T.text,
                }}
              >
                Turn first-time <br />
                <span style={{ color: T.gold, fontFamily: "Georgia, serif", fontStyle: "italic", fontWeight: 400 }}>visitors</span> into regulars.
              </h1>

              <p
                style={{
                  fontSize: "clamp(1.1rem, 2vw, 1.3rem)",
                  color: T.muted,
                  lineHeight: 1.6,
                  marginBottom: 40,
                  maxWidth: 540,
                }}
              >
                The digital loyalty hub for neighborhood cafes. Replace paper cards with a premium, scan-to-claim experience that lives in your customers' pockets.
              </p>

              <div className="hero-btns" id="hero-cta">
                <Link
                  href="/register"
                  className="pbtn"
                  style={{
                    background: grad,
                    color: T.bg,
                    padding: "16px 32px",
                    fontSize: 16,
                  }}
                >
                  <Store className="mr-2" />
                  Register my shop                  
                  <FontAwesomeIcon icon={faArrowRight} style={{ fontSize: 14 }} />
                </Link>
                <Link
                  href="/customer/auth"
                  className="pbtn rounded"
                  style={{
                    textAlign: "center",
                    background: T.goldSoft,
                    color: T.gold,
                    border: `1px solid ${T.border}`,
                    borderRadius: 10,
                    padding: "12px",
                    fontSize: 14,
                    fontWeight: 700,
                    textDecoration: "none",
                  }}
                >
                  <Wallet className="mr-2" />
                  Customer Wallet
                  <FontAwesomeIcon icon={faArrowRight} style={{ fontSize: 14 }} />

                </Link>
              </div>
            </div>

            <div className="phone-col f2" style={{ position: "relative" }}>
              <div className="floaty">
                <StampCardDemo />
              </div>

              {/* Floating accents */}
              <div
                className="f3 hide-mobile"
                style={{
                  position: "absolute",
                  bottom: -20,
                  right: -40,
                  zIndex: 10,
                  transform: "rotate(4deg)"
                }}
              >
                <WalletPreview />
              </div>

              <div
                className="f4 hide-mobile"
                style={{
                  position: "absolute",
                  top: 20,
                  left: -60,
                  background: "rgba(255,255,255,0.03)",
                  backdropFilter: "blur(12px)",
                  border: `1px solid ${T.borderSub}`,
                  borderRadius: 20,
                  padding: "12px 20px",
                  boxShadow: clayShadow(T.blue),
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                }}
              >
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: T.green }} className="livdot" />
                <div style={{ fontSize: 12, fontWeight: 700 }}>+12 new members today</div>
              </div>
            </div>
          </div>
        </section>
        {/* ════════ HOW IT WORKS ════════ */}
        <section
          id="how-it-works"
          className="sp"
          style={{
            maxWidth: 1180,
            margin: "0 auto",
            padding: "0 clamp(1.25rem,4vw,2rem) clamp(3rem,6vw,5rem)",
          }}
        >
          <div
            style={{
              fontSize: 10,
              fontWeight: 800,
              letterSpacing: 2.5,
              textTransform: "uppercase",
              color: T.gold,
              opacity: 0.65,
              marginBottom: 10,
              textAlign: "center",
            }}
          >
            How it works
          </div>
          <h2
            style={{
              fontFamily: "Georgia,serif",
              fontSize: "clamp(1.5rem,4vw,2.4rem)",
              fontWeight: 800,
              color: T.text,
              lineHeight: 1.18,
              marginBottom: 10,
              textAlign: "center",
            }}
          >
            Three steps. Ready in 5 minutes.
          </h2>
          <p
            style={{
              textAlign: "center",
              fontSize: "clamp(13px,2vw,15px)",
              color: T.faint,
              marginBottom: 36,
              maxWidth: 440,
              marginInline: "auto",
              lineHeight: 1.75,
            }}
          >
            Print your QR code, place it on the counter, and go live today.
          </p>

          <div className="steps-row">
            {[
              {
                n: "1",
                icon: <FontAwesomeIcon icon={faMobileScreenButton} />,
                title: "Customer scans your QR",
                desc: "Any phone camera. A webpage opens instantly with your menu, loyalty card, offers, and WiFi access — no app to download.",
              },
              {
                n: "2",
                icon: <FontAwesomeIcon icon={faMugHot} />,
                title: "They interact with your café",
                desc: "Browse your menu, request a loyalty stamp, connect to WiFi, or leave a heart note. Everything happens through their browser.",
              },
              {
                n: "3",
                icon: <FontAwesomeIcon icon={faCircleCheck} />,
                title: "You manage from dashboard",
                desc: "Approve stamps, update your menu, respond to reviews, and track analytics. Real-time updates, multi-staff access.",
              },
            ].map((s) => (
              <div
                key={s.n}
                style={{
                  background: T.card,
                  border: `1px solid ${T.border}`,
                  borderRadius: 20,
                  padding: "clamp(18px,3vw,26px) clamp(16px,2.5vw,22px)",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 2,
                    background: grad,
                    opacity: 0.55,
                  }}
                />
                <div
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: 13,
                    background: T.goldSoft,
                    border: `1px solid ${T.border}`,
                    fontSize: 22,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: 14,
                  }}
                >
                  {s.icon}
                </div>
                <div
                  style={{
                    position: "absolute",
                    top: 16,
                    right: 18,
                    fontFamily: "Georgia,serif",
                    fontSize: 50,
                    fontWeight: 900,
                    color: T.gold,
                    opacity: 0.055,
                    lineHeight: 1,
                  }}
                >
                  {s.n}
                </div>
                <div
                  style={{
                    fontSize: 15,
                    fontWeight: 700,
                    color: T.text,
                    marginBottom: 8,
                    lineHeight: 1.35,
                  }}
                >
                  {s.title}
                </div>
                <div style={{ fontSize: 13, color: T.faint, lineHeight: 1.8 }}>
                  {s.desc}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ════════ DEMO + WALLET ════════ */}
        <section
          className="sp"
          style={{
            maxWidth: 1180,
            margin: "0 auto",
            padding: "0 clamp(1.25rem,4vw,2rem) clamp(3rem,6vw,5rem)",
          }}
        >
          <div
            style={{
              background: T.card,
              border: `1px solid ${T.border}`,
              borderRadius: 24,
              padding: "clamp(1.5rem,4vw,3rem) clamp(1.25rem,3vw,2.5rem)",
            }}
          >
            <div className="demo-wallet-grid">
              <div className="demo-col">
                <div style={{ marginBottom: 20 }}>
                  <div
                    style={{
                      fontSize: 10,
                      fontWeight: 800,
                      letterSpacing: 2.5,
                      textTransform: "uppercase",
                      color: T.gold,
                      opacity: 0.65,
                      marginBottom: 8,
                    }}
                  >
                    Live demo
                  </div>
                  <h2
                    style={{
                      fontFamily: "Georgia,serif",
                      fontSize: "clamp(1.3rem,3vw,2rem)",
                      fontWeight: 800,
                      color: T.text,
                      marginBottom: 8,
                    }}
                  >
                    What your customers see
                  </h2>
                  <p style={{ fontSize: 14, color: T.faint }}>
                    Watch the stamps fill in automatically
                  </p>
                </div>
                <StampCardDemo />
              </div>

              <div className="demo-col">
                <div style={{ marginBottom: 20 }}>
                  <div
                    style={{
                      fontSize: 10,
                      fontWeight: 800,
                      letterSpacing: 2.5,
                      textTransform: "uppercase",
                      color: T.gold,
                      opacity: 0.65,
                      marginBottom: 8,
                    }}
                  >
                    Customer wallet
                  </div>
                  <h2
                    style={{
                      fontFamily: "Georgia,serif",
                      fontSize: "clamp(1.3rem,3vw,2rem)",
                      fontWeight: 800,
                      color: T.text,
                      marginBottom: 8,
                    }}
                  >
                    All cafés in one place
                  </h2>
                  <p style={{ fontSize: 14, color: T.faint }}>
                    One account tracks everything across every BrewPass café
                  </p>
                </div>
                <WalletPreview />
                <Link
                  href="/customer/auth"
                  style={{
                    marginTop: 16,
                    background: T.goldSoft,
                    color: T.gold,
                    border: `1px solid ${T.border}`,
                    borderRadius: 10,
                    padding: "10px 20px",
                    fontSize: 13,
                    fontWeight: 700,
                    textDecoration: "none",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <FontAwesomeIcon icon={faWallet} /> Open customer wallet{" "}
                  <FontAwesomeIcon icon={faArrowRight} />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ════════ FEATURES ════════ */}
        <section
          id="features"
          className="sp"
          style={{
            maxWidth: 1180,
            margin: "0 auto",
            padding: "0 clamp(1.25rem,4vw,2rem) clamp(3rem,6vw,5rem)",
          }}
        >
          <div
            style={{
              fontSize: 10,
              fontWeight: 800,
              letterSpacing: 2.5,
              textTransform: "uppercase",
              color: T.gold,
              opacity: 0.65,
              marginBottom: 10,
              textAlign: "center",
            }}
          >
            Complete platform
          </div>
          <h2
            style={{
              fontFamily: "Georgia,serif",
              fontSize: "clamp(1.5rem,4vw,2.4rem)",
              fontWeight: 800,
              color: T.text,
              lineHeight: 1.18,
              marginBottom: 12,
              textAlign: "center",
            }}
          >
            Every tool your café needs
          </h2>
          <p
            style={{
              textAlign: "center",
              fontSize: 15,
              color: T.faint,
              marginBottom: 40,
              maxWidth: 520,
              marginInline: "auto",
            }}
          >
            From customer loyalty to menu management to analytics — everything
            works together seamlessly.
          </p>

          <div className="features-grid">
            {/* Feature list */}
            <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
              {features.map((f, i) => (
                <button
                  key={f.title}
                  className="feat-btn"
                  onClick={() => setActiveFeature(i)}
                  style={{
                    background:
                      activeFeature === i ? T.goldSoft : "transparent",
                    border: `1px solid ${activeFeature === i ? T.border : "transparent"}`,
                    borderRadius: 12,
                    padding: "clamp(10px,2vw,13px) clamp(10px,2vw,14px)",
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 12,
                  }}
                >
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      minWidth: 38,
                      borderRadius: 10,
                      background:
                        activeFeature === i
                          ? T.goldGlow
                          : "rgba(255,255,255,0.035)",
                      border: `1px solid ${activeFeature === i ? T.border : "rgba(255,255,255,0.055)"}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 17,
                    }}
                  >
                    {f.icon}
                  </div>
                  <div style={{ flex: 1, textAlign: "left" }}>
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 700,
                        color: activeFeature === i ? T.text : T.muted,
                        marginBottom: activeFeature === i ? 5 : 0,
                      }}
                    >
                      {f.title}
                    </div>
                    {activeFeature === i && (
                      <div
                        style={{
                          fontSize: 12,
                          color: T.faint,
                          lineHeight: 1.7,
                        }}
                      >
                        {f.desc}
                      </div>
                    )}
                  </div>
                  {activeFeature === i && (
                    <div
                      style={{
                        width: 5,
                        height: 5,
                        minWidth: 5,
                        borderRadius: "50%",
                        background: T.gold,
                        marginTop: 7,
                      }}
                    />
                  )}
                </button>
              ))}
            </div>

            {/* Dashboard mockup */}
            <div
              className="dash-sticky"
              style={{
                background: T.bg,
                border: `1px solid rgba(255,255,255,0.055)`,
                borderRadius: 18,
                padding: "clamp(14px,3vw,18px)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 14,
                }}
              >
                <div style={{ fontSize: 13, color: T.faint, fontWeight: 600 }}>
                  <FontAwesomeIcon icon={faChartColumn} /> Your Dashboard
                </div>
                <div
                  style={{
                    fontSize: 10,
                    color: T.green,
                    fontWeight: 700,
                    background: "rgba(34,197,94,0.1)",
                    border: "1px solid rgba(34,197,94,0.2)",
                    borderRadius: 50,
                    padding: "3px 9px",
                    display: "flex",
                    alignItems: "center",
                    gap: 5,
                  }}
                >
                  <span
                    className="livdot"
                    style={{
                      width: 5,
                      height: 5,
                      borderRadius: "50%",
                      background: T.green,
                      display: "inline-block",
                    }}
                  />
                  LIVE
                </div>
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 8,
                  marginBottom: 12,
                }}
              >
                {[
                  [<FontAwesomeIcon icon={faUsers} />, "124", "Customers"],
                  [<FontAwesomeIcon icon={faMugHot} />, "873", "Stamps"],
                  [<FontAwesomeIcon icon={faGift} />, "28", "Rewards"],
                  [
                    <FontAwesomeIcon icon={faArrowTrendUp} />,
                    "31",
                    "This month",
                  ],
                ].map(([icon, v, l]) => (
                  <div
                    key={l as string}
                    style={{
                      background: T.card,
                      border: `1px solid rgba(255,255,255,0.055)`,
                      borderRadius: 11,
                      padding: "11px",
                    }}
                  >
                    <div style={{ fontSize: 15, marginBottom: 4 }}>{icon}</div>
                    <div
                      style={{
                        fontFamily: "Georgia,serif",
                        fontSize: 19,
                        fontWeight: 700,
                        color: T.text,
                      }}
                    >
                      {v}
                    </div>
                    <div
                      style={{
                        fontSize: 10,
                        color: T.faint,
                        textTransform: "uppercase",
                        letterSpacing: 0.5,
                      }}
                    >
                      {l}
                    </div>
                  </div>
                ))}
              </div>
              <div
                style={{
                  background: T.card,
                  border: `1px solid ${T.border}`,
                  borderRadius: 11,
                  padding: "11px",
                  marginBottom: 9,
                }}
              >
                <div
                  style={{
                    fontSize: 10,
                    color: T.faint,
                    marginBottom: 9,
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: 0.8,
                  }}
                >
                  <FontAwesomeIcon icon={faHourglass} /> Pending Approvals
                </div>
                {[
                  ["Sita Sharma", "3/7", false],
                  ["Binod Gurung", "6/7", true],
                ].map(([name, prog, ready]) => (
                  <div
                    key={name as string}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 9,
                      padding: "7px 0",
                      borderBottom: `1px solid rgba(255,255,255,0.04)`,
                    }}
                  >
                    <div
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: "50%",
                        background: T.goldSoft,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 10,
                        fontWeight: 700,
                        color: T.gold,
                        flexShrink: 0,
                      }}
                    >
                      {(name as string).charAt(0)}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: 12,
                          fontWeight: 600,
                          color: T.text,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {name}
                      </div>
                      <div
                        style={{
                          fontSize: 10,
                          color: ready ? T.gold : T.faint,
                        }}
                      >
                        Stamps: {prog + " "}
                        {ready ? <FontAwesomeIcon icon={faGift} /> : ""}
                      </div>
                    </div>
                    <div
                      style={{
                        background: T.gold,
                        color: T.ink,
                        fontSize: 10,
                        fontWeight: 800,
                        padding: "3px 9px",
                        borderRadius: 6,
                        flexShrink: 0,
                      }}
                    >
                      <FontAwesomeIcon icon={faCircleCheck} /> OK
                    </div>
                  </div>
                ))}
              </div>
              <div
                style={{
                  background: "rgba(252,231,243,0.06)",
                  border: "1px solid rgba(252,231,243,0.12)",
                  borderRadius: 11,
                  padding: "9px 11px",
                }}
              >
                <div
                  style={{
                    fontSize: 10,
                    color: "rgba(245,237,224,0.3)",
                    marginBottom: 5,
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: 0.8,
                  }}
                >
                  <FontAwesomeIcon icon={faHeart} /> Heart Notes
                </div>
                <div
                  style={{ fontSize: 12, color: T.faint, fontStyle: "italic" }}
                >
                  "Best cappuccino in Thamel!" — Regular
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ════════ HEART NOTES ════════ */}
        <section
          className="sp"
          style={{
            maxWidth: 1180,
            margin: "0 auto",
            padding: "0 clamp(1.25rem,4vw,2rem) clamp(3rem,6vw,5rem)",
          }}
        >
          <div
            style={{
              background:
                "linear-gradient(135deg,rgba(252,231,243,0.04),rgba(237,233,254,0.04))",
              border: "1px solid rgba(252,231,243,0.1)",
              borderRadius: 24,
              padding: "clamp(2rem,5vw,3rem) clamp(1.25rem,3vw,2.5rem)",
              textAlign: "center",
              position: "relative",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                top: -50,
                right: -50,
                width: 180,
                height: 180,
                borderRadius: "50%",
                background:
                  "radial-gradient(circle,rgba(252,231,243,0.07) 0%,transparent 70%)",
                pointerEvents: "none",
              }}
            />
            <div
              style={{
                fontSize: 10,
                fontWeight: 800,
                letterSpacing: 2.5,
                textTransform: "uppercase",
                color: "rgba(244,114,182,0.7)",
                marginBottom: 10,
              }}
            >
              <FontAwesomeIcon icon={faHeart} /> Heart Notes Wall
            </div>
            <h2
              style={{
                fontFamily: "Georgia,serif",
                fontSize: "clamp(1.35rem,3.5vw,2.2rem)",
                fontWeight: 800,
                color: T.text,
                marginBottom: 12,
                lineHeight: 1.2,
              }}
            >
              Turn customers into your marketing team
            </h2>
            <p
              style={{
                fontSize: "clamp(13px,2vw,15px)",
                color: T.muted,
                marginBottom: 32,
                maxWidth: 560,
                marginInline: "auto",
                lineHeight: 1.8,
              }}
            >
              Customers leave short testimonials on your digital wall. You
              moderate before they appear. Build social proof and community that
              attracts new visitors organically.
            </p>
            <div className="notes-row" style={{ marginBottom: 24 }}>
              <HeartNoteCard
                text="Best cappuccino in all of Thamel, no question."
                author="Regular since 2023"
                mood="happy"
                rotate={-1.5}
              />
              <HeartNoteCard
                text="The cozy corner and your playlist made my week."
                author="First-timer"
                mood="love"
                rotate={1.2}
              />
              <HeartNoteCard
                text="Staff make you feel like family every single time!"
                author="Weekend regular"
                mood="excited"
                rotate={-0.8}
              />
            </div>
            <div style={{ fontSize: 13, color: T.faint }}>
              Customer-submitted · You approve before publishing · Displays on
              your customer page
            </div>
          </div>
        </section>

        {/* ════════ PRICING ════════ */}
        <section
          id="pricing"
          className="sp"
          style={{
            maxWidth: 1180,
            margin: "0 auto",
            padding: "0 clamp(1.25rem,4vw,2rem) clamp(3rem,6vw,5rem)",
          }}
        >
          <div
            style={{
              fontSize: 10,
              fontWeight: 800,
              letterSpacing: 2.5,
              textTransform: "uppercase",
              color: T.gold,
              opacity: 0.65,
              marginBottom: 10,
              textAlign: "center",
            }}
          >
            Simple pricing
          </div>
          <h2
            style={{
              fontFamily: "Georgia,serif",
              fontSize: "clamp(1.5rem,4vw,2.4rem)",
              fontWeight: 800,
              color: T.text,
              lineHeight: 1.18,
              marginBottom: 10,
              textAlign: "center",
            }}
          >
            Start free. Upgrade when ready.
          </h2>
          <p
            style={{
              textAlign: "center",
              fontSize: 15,
              color: T.faint,
              marginBottom: 40,
            }}
          >
            No credit card needed. No hidden fees. All prices in NPR.
          </p>

          <div className="plans-row">
            {[
              {
                name: "Free",
                price: "NPR 0",
                sub: "forever",
                note: "Perfect to get started",
                features: [
                  "Up to 30 customers",
                  "Digital loyalty cards",
                  "Menu & offers display",
                  "WiFi QR portal",
                  "Heart notes wall",
                  "Staff dashboard",
                  "Print-ready QR poster",
                  "Basic analytics",
                ],
                highlight: false,
                cta: "Start for free",
              },
              {
                name: "Basic",
                price: "NPR 1,599",
                sub: "per month",
                note: "Most popular for active cafés",
                features: [
                  "Up to 100 customers",
                  "Everything in Free",
                  "Multiple loyalty programs",
                  "Advanced analytics",
                  "Customer search & filters",
                  "Geofencing support",
                  "CSV data export",
                  "Stamp adjustments",
                ],
                highlight: true,
                cta: "Get Basic",
              },
              {
                name: "Pro",
                price: "NPR 3,500",
                sub: "per month",
                note: "For chains & busy locations",
                features: [
                  "Unlimited customers",
                  "Everything in Basic",
                  "Multiple branches",
                  "Priority support",
                  "Custom branding",
                  "Advanced reports",
                  "API access",
                  "Dedicated onboarding",
                ],
                highlight: false,
                cta: "Get Pro",
              },
            ].map((p) => (
              <div
                key={p.name}
                style={{
                  background: p.highlight
                    ? "linear-gradient(160deg,#1e1408,#150f07)"
                    : T.card,
                  border: `1.5px solid ${p.highlight ? "rgba(232,162,75,0.4)" : "rgba(255,255,255,0.065)"}`,
                  borderRadius: 20,
                  padding: "clamp(18px,3vw,26px) clamp(16px,2.5vw,22px)",
                  position: "relative",
                  boxShadow: p.highlight
                    ? `0 0 48px rgba(232,162,75,0.07),0 20px 56px rgba(0,0,0,0.38)`
                    : "none",
                }}
              >
                {p.highlight && (
                  <div
                    style={{
                      position: "absolute",
                      top: -12,
                      left: "50%",
                      transform: "translateX(-50%)",
                      background: grad,
                      color: T.ink,
                      fontSize: 10,
                      fontWeight: 900,
                      padding: "4px 14px",
                      borderRadius: 50,
                      letterSpacing: 1,
                      whiteSpace: "nowrap",
                    }}
                  >
                    MOST POPULAR
                  </div>
                )}

                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 800,
                    color: T.faint,
                    textTransform: "uppercase",
                    letterSpacing: 2,
                    marginBottom: 10,
                  }}
                >
                  {p.name}
                </div>
                <div
                  style={{
                    fontFamily: "Georgia,serif",
                    fontSize: "clamp(1.5rem,3vw,2.1rem)",
                    fontWeight: 900,
                    color: T.text,
                    lineHeight: 1,
                    marginBottom: 4,
                  }}
                >
                  {p.price}
                </div>
                <div style={{ fontSize: 13, color: T.faint, marginBottom: 4 }}>
                  {p.sub}
                </div>
                <div
                  style={{
                    fontSize: 12,
                    color: T.gold,
                    marginBottom: 18,
                    fontWeight: 600,
                  }}
                >
                  {p.note}
                </div>
                <div
                  style={{
                    borderTop: `1px solid rgba(255,255,255,0.055)`,
                    paddingTop: 16,
                    marginBottom: 18,
                  }}
                >
                  {p.features.map((f) => (
                    <div
                      key={f}
                      style={{
                        display: "flex",
                        gap: 9,
                        fontSize: 13,
                        color: "rgba(245,237,224,0.6)",
                        marginBottom: 9,
                        alignItems: "flex-start",
                        lineHeight: 1.5,
                      }}
                    >
                      <span
                        style={{
                          color: T.gold,
                          fontWeight: 900,
                          flexShrink: 0,
                        }}
                      >
                        <FontAwesomeIcon icon={faCheck} />
                      </span>
                      {f}
                    </div>
                  ))}
                </div>
                <Link
                  href="/register"
                  style={{
                    display: "block",
                    textAlign: "center",
                    background: p.highlight ? grad : T.goldSoft,
                    color: p.highlight ? T.ink : T.gold,
                    border: p.highlight ? "none" : `1px solid ${T.border}`,
                    borderRadius: 10,
                    padding: "12px",
                    fontSize: 14,
                    fontWeight: 700,
                    textDecoration: "none",
                  }}
                >
                  {p.cta} <FontAwesomeIcon icon={faCircleArrowRight} />
                </Link>
              </div>
            ))}
          </div>

          <p
            style={{
              textAlign: "center",
              marginTop: 22,
              fontSize: 13,
              color: T.faint,
            }}
          >
            All plans include unlimited stamps, real-time notifications, and
            print-ready materials.{" "}
            <span style={{ color: T.gold }}>Contact us to upgrade.</span>
          </p>
        </section>

        {/* ════════ FAQ ════════ */}
        <section
          className="sp"
          style={{
            maxWidth: 780,
            margin: "0 auto",
            padding: "0 clamp(1.25rem,4vw,2rem) clamp(3rem,6vw,5rem)",
          }}
        >
          <div
            style={{
              fontSize: 10,
              fontWeight: 800,
              letterSpacing: 2.5,
              textTransform: "uppercase",
              color: T.gold,
              opacity: 0.65,
              marginBottom: 10,
              textAlign: "center",
            }}
          >
            FAQ
          </div>
          <h2
            style={{
              fontFamily: "Georgia,serif",
              fontSize: "clamp(1.5rem,4vw,2.2rem)",
              fontWeight: 800,
              color: T.text,
              lineHeight: 1.18,
              marginBottom: 30,
              textAlign: "center",
            }}
          >
            Common questions
          </h2>
          <div
            style={{
              background: T.surface,
              border: `1px solid rgba(255,255,255,0.055)`,
              borderRadius: 20,
              padding: "0 clamp(14px,3vw,20px)",
            }}
          >
            <FAQ
              q="Is BrewPass just for loyalty cards?"
              a="No! BrewPass is a complete café platform. You get loyalty cards, menu display, WiFi portal, customer reviews (heart notes), analytics, special offers, and more — all working together from one QR code."
            />
            <FAQ
              q="Do customers need to download an app?"
              a="No. They scan your QR code with their regular phone camera. A webpage opens instantly with everything — loyalty card, menu, WiFi access. No app, no account required unless they want a wallet to track multiple cafés."
            />
            <FAQ
              q="How do I update my menu and offers?"
              a="Log into your dashboard from any device. Update your menu, add daily specials, or create time-limited offers. Changes appear instantly on customer devices — no reprinting, no delays."
            />
            <FAQ
              q="Can I run different loyalty programs?"
              a="Yes, on Basic and Pro plans. Create separate programs for coffee, food, seasonal campaigns, or VIP tiers — each with custom goals and rewards. Customers see all their active programs."
            />
            <FAQ
              q="What are Heart Notes?"
              a="Customer testimonials. They leave short public notes (up to 280 characters) on your café's digital wall. You review and approve before they appear. It's social proof that attracts new visitors."
            />
            <FAQ
              q="How does the WiFi portal work?"
              a="Generate a scan-to-connect QR code from your dashboard. Customers scan it and connect to your WiFi instantly — no password typing. You can update the password anytime from your dashboard."
            />
            <FAQ
              q="What analytics do I get?"
              a="Visit patterns, peak hours, top customers, redemption rates, program performance, and customer growth. Basic analytics on Free plan, advanced insights on paid plans."
            />
            <FAQ
              q="Can I use this for multiple locations?"
              a="Yes, Pro plan supports multiple branches. Each location gets its own QR code and dashboard, with centralized reporting across all locations."
            />
          </div>
        </section>

        {/* ════════ CTA ════════ */}
        <section
          className="sp"
          style={{
            maxWidth: 1000,
            margin: "0 auto",
            padding: "clamp(3rem, 10vw, 6rem) clamp(1rem, 4vw, 2rem)",
          }}
        >
          <div
            style={{
              background: `linear-gradient(165deg, ${T.surface}, ${T.bg})`,
              border: `1px solid ${T.border}`,
              borderRadius: 40,
              padding: "clamp(2.5rem, 8vw, 4.5rem) 2rem",
              textAlign: "center",
              boxShadow: clayShadow(T.gold),
              position: "relative",
              overflow: "hidden",
            }}
          >
            {/* Ambient glow */}
            <div
              style={{
                position: "absolute",
                top: "-50%",
                left: "-20%",
                width: "80%",
                height: "80%",
                background: "radial-gradient(circle, rgba(232,162,75,0.05) 0%, transparent 70%)",
                pointerEvents: "none",
              }}
            />

            <div
              style={{
                width: 80,
                height: 80,
                borderRadius: 24,
                background: grad,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 32,
                margin: "0 auto 32px",
                boxShadow: `0 20px 40px ${T.gold}40`,
                color: T.bg,
              }}
            >
              <FontAwesomeIcon icon={faMugHot} />
            </div>

            <h2
              style={{
                fontSize: "clamp(2rem, 6vw, 3.2rem)",
                fontWeight: 900,
                lineHeight: 1.1,
                marginBottom: 20,
                color: T.text,
                letterSpacing: -1.5,
              }}
            >
              Start brewing your <br />
              <span style={{ color: T.gold, fontFamily: "Georgia, serif", fontStyle: "italic", fontWeight: 400 }}>community</span> today.
            </h2>

            <p
              style={{
                fontSize: "clamp(1.1rem, 2vw, 1.25rem)",
                color: T.muted,
                lineHeight: 1.6,
                marginBottom: 40,
                maxWidth: 540,
                marginInline: "auto",
              }}
            >
              Join the growing network of local cafes using BrewPass to turn one-time visitors into loyal neighborhood regulars.
            </p>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 20,
              }}
            >
              <Link
                href="/register"
                className="pbtn"
                style={{
                  background: grad,
                  color: T.bg,
                  padding: "18px 48px",
                  fontSize: 18,
                  borderRadius: 16,
                  fontWeight: 900,
                }}
              >
                Launch your free shop
                <FontAwesomeIcon icon={faArrowRight} style={{ fontSize: 16 }} />
              </Link>

              <div style={{
                    display: "block",
                    textAlign: "center",
                    background: T.goldSoft,
                    color: T.gold,
                    border: `1px solid ${T.border}`,
                    borderRadius: 10,
                    padding: "12px",
                    fontSize: 14,
                    fontWeight: 700,
                    textDecoration: "none",
                  }}>
                <Link href="/login" className="pbtn rounded" style={{ color: T.faint, fontSize: 14, textDecoration: "none", fontWeight: 600 }}>
                  Owner Sign in
                </Link>
                <span style={{ color: T.ghost }}>•</span>
                <Link href="/customer/auth" className="pbtn rounded" style={{
                    display: "block",
                    textAlign: "center",
                    background: T.goldSoft,
                    color: T.gold,
                    border: `1px solid ${T.border}`,
                    borderRadius: 10,
                    padding: "12px",
                    fontSize: 14,
                    fontWeight: 700,
                    textDecoration: "none",
                  }}>
                  Customer Wallet
                </Link>
              </div>
            </div>

            {/* Waitlist */}
            <div
              style={{
                marginTop: 60,
                paddingTop: 40,
                borderTop: `1px solid ${T.borderSub}`,
                maxWidth: 480,
                marginInline: "auto",
              }}
            >
              <p style={{ fontSize: 13, color: T.faint, marginBottom: 20 }}>
                Want a guided setup for your cafe?
              </p>
              {joined ? (
                <div style={{ fontSize: 14, color: T.green, fontWeight: 700, padding: "12px", background: `${T.green}10`, borderRadius: 12 }}>
                  <FontAwesomeIcon icon={faCircleCheck} style={{ marginRight: 8 }} />
                  You're on the list! We'll reach out soon.
                </div>
              ) : (
                <div
                  style={{
                    display: "flex",
                    gap: 8,
                    background: "rgba(255,255,255,0.03)",
                    padding: 6,
                    borderRadius: 16,
                    border: `1px solid ${T.borderSub}`,
                  }}
                >
                  <input
                    value={waitlist}
                    onChange={(e) => setWaitlist(e.target.value)}
                    placeholder="Phone or email"
                    style={{
                      flex: 1,
                      background: "transparent",
                      border: "none",
                      padding: "0 16px",
                      color: T.text,
                      fontSize: 14,
                      outline: "none",
                    }}
                  />
                  <button
                    onClick={joinWaitlist}
                    disabled={waitlistLoading}
                    style={{
                      background: T.gold,
                      color: T.bg,
                      border: "none",
                      borderRadius: 12,
                      padding: "10px 20px",
                      fontSize: 13,
                      fontWeight: 800,
                      cursor: "pointer",
                      opacity: waitlistLoading ? 0.7 : 1,
                    }}
                  >
                    {waitlistLoading ? "Joining..." : "Join list"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ════════ FOOTER ════════ */}
        <footer
          style={{
            padding: "4rem clamp(1rem, 4vw, 2rem) 6rem",
            background: T.bg,
            position: "relative",
          }}
        >
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: 60,
                marginBottom: 80
              }}
            >
              {/* Brand Col */}
              <div style={{ gridColumn: "span 2" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 10, background: grad, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, color: T.bg }}>
                    <FontAwesomeIcon icon={faMugHot} />
                  </div>
                  <span style={{ fontFamily: "Georgia, serif", fontSize: 24, fontWeight: 900, color: T.text }}>
                    BrewPass
                  </span>
                </div>
                <p style={{ color: T.muted, fontSize: 14, lineHeight: 1.6, maxWidth: 300, marginBottom: 24 }}>
                  The neighborhood's digital ritual. Empowering Nepal's cafes to build lasting relationships through premium technology.
                </p>
                <div style={{ display: "flex", gap: 16 }}>
                  {[faFacebook].map((icon, i) => (
                    <a
                      key={i}
                      href="https://www.facebook.com/people/BrewPass/61576400971912/"
                      target="_blank"
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: "50%",
                        background: "rgba(255,255,255,0.06)",
                        border: `1px solid ${T.borderSub}`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: T.muted,
                        transition: "all 0.2s"
                      }}
                    >
                      <FontAwesomeIcon icon={icon} />
                    </a>
                  ))}
                </div>
              </div>

              {/* Links Col 1 */}
              <div>
                <div style={{ color: T.text, fontWeight: 800, fontSize: 14, marginBottom: 24, textTransform: "uppercase", letterSpacing: 1.5 }}>Product</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <a href="#how-it-works" style={{ color: T.muted, textDecoration: "none", fontSize: 14 }}>How it works</a>
                  <a href="#features" style={{ color: T.muted, textDecoration: "none", fontSize: 14 }}>Features</a>
                  <a href="#pricing" style={{ color: T.muted, textDecoration: "none", fontSize: 14 }}>Pricing</a>
                </div>
              </div>

              {/* Links Col 2 */}
              <div>
                <div style={{ color: T.text, fontWeight: 800, fontSize: 14, marginBottom: 24, textTransform: "uppercase", letterSpacing: 1.5 }}>Join</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <Link href="/register" style={{ color: T.muted, textDecoration: "none", fontSize: 14 }}>Register Cafe</Link>
                  <Link href="/login" style={{ color: T.muted, textDecoration: "none", fontSize: 14 }}>Cafe Sign in</Link>
                  <Link href="/customer/auth" style={{ color: T.muted, textDecoration: "none", fontSize: 14 }}>Customer Wallet</Link>
                </div>
              </div>

              {/* Contact Col */}
              <div>
                <div style={{ color: T.text, fontWeight: 800, fontSize: 14, marginBottom: 24, textTransform: "uppercase", letterSpacing: 1.5 }}>Contact</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <FontAwesomeIcon icon={faMobileScreenButton} style={{ color: T.gold, fontSize: 14 }} />
                    <span style={{ color: T.muted, fontSize: 14 }}>+977 985-6066112</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <FontAwesomeIcon icon={faEnvelope} style={{ color: T.gold, fontSize: 14 }} />
                    <span style={{ color: T.muted, fontSize: 14 }}>info@brewpass.com</span>
                  </div>
                </div>
              </div>
            </div>

            <div
              style={{
                paddingTop: 40,
                borderTop: `1px solid ${T.borderSub}`,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 20
              }}
            >
              <div style={{ color: T.faint, fontSize: 12 }}>
                © 2025 BrewPass Nepal. Made for local businesses.
              </div>
              <div style={{ display: "flex", gap: 24 }}>
                <span style={{ color: T.faint, fontSize: 11, fontWeight: 700 }}>NEPAL OWNED</span>
                <span style={{ color: T.faint, fontSize: 11, fontWeight: 700 }}>PRIVACY FIRST</span>
              </div>
            </div>
          </div>
        </footer>
      </div>

      {/* ════════ FLOATING WHATSAPP BUTTON ════════ */}
      <a
        href="https://wa.me/9779856066112?text=Hi%20BrewPass%20team%21%20I%20want%20to%20know%20more%20about%20your%20service."
        target="_blank"
        rel="noopener noreferrer"
        style={{
          position: "fixed",
          bottom: 32,
          right: 24,
          zIndex: 150,
          width: 64,
          height: 64,
          borderRadius: "50%",
          background: "linear-gradient(135deg, #25D366 0%, #128C7E 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 8px 24px rgba(37,211,102,0.35)",
          cursor: "pointer",
          transition: "all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)",
          textDecoration: "none",
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLElement).style.transform = "scale(1.12)";
          (e.currentTarget as HTMLElement).style.boxShadow = "0 12px 32px rgba(37,211,102,0.45)";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLElement).style.transform = "scale(1)";
          (e.currentTarget as HTMLElement).style.boxShadow = "0 8px 24px rgba(37,211,102,0.35)";
        }}
        title="Chat with us on WhatsApp"
      >
        <FontAwesomeIcon icon={faWhatsapp} style={{ color: "#fff", fontSize: 28 }} />
      </a>
    </div>
  );
}
