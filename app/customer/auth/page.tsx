"use client";
// app/customer/auth/page.tsx — Welcome landing page

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { THEME, buttonPrimaryStyle } from "@/lib/auth-ui";
import { Coffee, Sparkles, Heart, CreditCard, Gift } from "lucide-react";

function WelcomeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnTo = searchParams.get("returnTo") || "/customer";
  const prefillPhone = searchParams.get("phone") || "";
  const prefillName = searchParams.get("name") || "";

  const [mounted, setMounted] = useState(false);

  // Check if already authenticated
  useEffect(() => {
    setMounted(true);
    fetch("/api/customer-auth/me", {
      credentials: "include",
      cache: "no-store",
    })
      .then((r) => r.json())
      .then((d) => {
        if (d.success) router.replace(returnTo);
      })
      .catch(() => { });
  }, [router, returnTo]);

  // If coming from scan with pre-filled phone, go directly to signup
  useEffect(() => {
    if (prefillPhone && mounted) {
      const params = new URLSearchParams();
      params.set("phone", prefillPhone);
      if (prefillName) params.set("name", prefillName);
      params.set("returnTo", returnTo);
      router.replace(`/customer/auth/signup?${params.toString()}`);
    }
  }, [prefillPhone, prefillName, mounted, router, returnTo]);

  const bg = "#070504";
  const btnP = buttonPrimaryStyle(false);

  if (!mounted || prefillPhone) return null;

  return (
    <>
      <style>{`*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}body{background:${bg};font-family:'DM Sans',system-ui,sans-serif;color:#f0e6d2}@keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}.anim{animation:fadeUp 0.45s cubic-bezier(.16,1,.3,1) both}input::placeholder{color:rgba(240,230,210,0.25)}`}</style>

      <div
        style={{
          minHeight: "100vh",
          background: bg,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "2rem 1.25rem",
        }}
      >
        <div className="anim" style={{ width: "100%", maxWidth: 390 }}>
          {/* Logo */}
          <div style={{ textAlign: "center", marginBottom: 32 }}>
            <a
              style={{
                fontFamily: "Georgia, serif",
                fontSize: 30,
                fontWeight: 700,
                color: THEME,
                marginBottom: 4,
              }}
              href="/"
            >
              Brew<span style={{ color: "#f0e6d2" }}>Pass</span>
            </a>
            <p style={{ fontSize: 13, color: "rgba(240,230,210,0.35)" }}>
              Your digital loyalty wallet
            </p>
          </div>

          {/* WELCOME */}
          <div
            style={{
              background: "rgba(255,255,255,0.028)",
              border: "1px solid rgba(255,255,255,0.075)",
              borderRadius: 24,
              padding: "2rem 1.75rem",
            }}
          >
            <div style={{ textAlign: "center", marginBottom: 32 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 12,
                  color: THEME,
                }}
              >
                <Coffee size={48} strokeWidth={1.5} />
              </div>
              <h1
                style={{
                  fontFamily: "Georgia, serif",
                  fontSize: 22,
                  fontWeight: 700,
                  color: "#f0e6d2",
                  marginBottom: 8,
                }}
              >
                BrewPass Wallet
              </h1>
              <p
                style={{
                  fontSize: 13,
                  color: "rgba(240,230,210,0.4)",
                  lineHeight: 1.7,
                  marginBottom: 24,
                }}
              >
                Your digital loyalty wallet for cafés across Nepal
              </p>
            </div>

            {/* Main CTA */}
            <button
              onClick={() => router.push("/customer/auth/onboarding")}
              style={{
                ...btnP,
                marginBottom: 12,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
              }}
            >
              <Sparkles size={18} strokeWidth={2} />
              Get Started
            </button>

            {/* Secondary CTA */}
            <button
              onClick={() => router.push("/customer/auth/signin")}
              style={{
                ...btnP,
                background: "rgba(255,255,255,0.04)",
                color: "rgba(240,230,210,0.6)",
                boxShadow: "none",
                border: "1px solid rgba(255,255,255,0.09)",
              }}
            >
              Sign In
            </button>

            {/* Feature highlights */}
            <div
              style={{
                marginTop: 28,
                display: "flex",
                flexDirection: "column",
                gap: 10,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  fontSize: 13,
                  color: "rgba(240,230,210,0.5)",
                }}
              >
                <Heart size={16} strokeWidth={2} style={{ color: THEME }} />
                Leave Heart Notes at participating cafés
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  fontSize: 13,
                  color: "rgba(240,230,210,0.5)",
                }}
              >
                <CreditCard
                  size={16}
                  strokeWidth={2}
                  style={{ color: THEME }}
                />
                Track all your loyalty cards in one place
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  fontSize: 13,
                  color: "rgba(240,230,210,0.5)",
                }}
              >
                <Gift size={16} strokeWidth={2} style={{ color: THEME }} />
                Earn free rewards at local cafés
              </div>
            </div>
          </div>

          <p
            style={{
              textAlign: "center",
              marginTop: 20,
              fontSize: 10,
              color: "rgba(240,230,210,0.1)",
              letterSpacing: 0.8,
            }}
          >
            BREWPASS NEPAL 🇳🇵 · YOUR DATA STAYS PRIVATE
          </p>
        </div>
      </div>
    </>
  );
}

export default function CustomerAuthPage() {
  return (
    <Suspense
      fallback={<div style={{ minHeight: "100vh", background: "#070504" }} />}
    >
      <WelcomeContent />
    </Suspense>
  );
}
