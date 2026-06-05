"use client";
// app/customer/auth/signup/page.tsx

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import {
  THEME,
  rc,
  inputStyle,
  buttonPrimaryStyle,
  labelStyle,
  migrateLocalWalletToServer,
} from "@/lib/auth-ui";
import { Sparkles } from "lucide-react";

function SignupContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefillPhone = searchParams.get("phone") || "";
  const prefillName = searchParams.get("name") || "";
  const returnTo = searchParams.get("returnTo") || "/customer/wallet";

  const [phone, setPhone] = useState(prefillPhone);
  const [name, setName] = useState(prefillName);
  const [pin, setPin] = useState("");
  const [pinConfirm, setPinConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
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
        if (d.success) { window.location.href = returnTo; }
      })
      .catch(() => { });
  }, [router, returnTo]);

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    if (pin !== pinConfirm) {
      setError("PINs do not match");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/customer-auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, name, pin }),
      });
      const d = await res.json();
      if (!d.success) {
        setError(d.error);
        return;
      }
      await migrateLocalWalletToServer();
      window.location.href = returnTo;
    } catch {
      setError("Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  const bg = "#070504";
  const inp = inputStyle(!!prefillPhone);
  const btnP = buttonPrimaryStyle(loading);
  const lbl = labelStyle;

  if (!mounted) return null;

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

          {/* SIGN UP */}
          <div
            style={{
              background: "rgba(255,255,255,0.028)",
              border: "1px solid rgba(255,255,255,0.075)",
              borderRadius: 24,
              padding: "2rem 1.75rem",
            }}
          >
            {!prefillPhone && (
              <button
                onClick={() => {
                  router.back();
                  setError("");
                }}
                style={{
                  background: "none",
                  border: "none",
                  color: "rgba(240,230,210,0.35)",
                  fontSize: 11,
                  cursor: "pointer",
                  marginBottom: 20,
                  padding: 0,
                  letterSpacing: 1.5,
                  textTransform: "uppercase",
                  fontFamily: "inherit",
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                }}
              >
                ← Back
              </button>
            )}
            <h2
              style={{
                fontFamily: "Georgia, serif",
                fontSize: 20,
                fontWeight: 700,
                color: "#f0e6d2",
                marginBottom: 6,
                textAlign: "center",
              }}
            >
              Create Your Wallet
            </h2>
            <p
              style={{
                fontSize: 13,
                color: "rgba(240,230,210,0.35)",
                marginBottom: 24,
                textAlign: "center",
                lineHeight: 1.6,
              }}
            >
              {prefillPhone
                ? "Set a PIN to secure your account."
                : "Enter your details to get started."}
            </p>

            <form
              onSubmit={handleSignup}
              style={{ display: "flex", flexDirection: "column", gap: 14 }}
            >
              <div>
                <label style={lbl}>YOUR NAME</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Sita Sharma"
                  required
                  style={inp}
                  autoComplete="name"
                  autoFocus
                />
              </div>
              <div>
                <label style={lbl}>PHONE NUMBER</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="98XXXXXXXX"
                  required
                  style={inp}
                  autoComplete="tel"
                  inputMode="numeric"
                  readOnly={!!prefillPhone}
                />
                {prefillPhone && (
                  <div
                    style={{
                      fontSize: 11,
                      color: "rgba(240,230,210,0.3)",
                      marginTop: 6,
                    }}
                  >
                    Pre-filled from your stamp request
                  </div>
                )}
              </div>
              <div>
                <label style={lbl}>4-DIGIT PIN</label>
                <input
                  type="password"
                  value={pin}
                  onChange={(e) =>
                    setPin(e.target.value.replace(/\D/g, "").slice(0, 4))
                  }
                  placeholder="••••"
                  required
                  maxLength={4}
                  style={{
                    ...inp,
                    letterSpacing: 8,
                    textAlign: "center",
                    fontSize: 24,
                  }}
                  inputMode="numeric"
                  autoFocus={!!prefillPhone}
                />
              </div>
              <div>
                <label style={lbl}>CONFIRM PIN</label>
                <input
                  type="password"
                  value={pinConfirm}
                  onChange={(e) =>
                    setPinConfirm(e.target.value.replace(/\D/g, "").slice(0, 4))
                  }
                  placeholder="••••"
                  required
                  maxLength={4}
                  style={{
                    ...inp,
                    letterSpacing: 8,
                    textAlign: "center",
                    fontSize: 24,
                  }}
                  inputMode="numeric"
                />
              </div>
              {error && (
                <div
                  style={{
                    background: "rgba(239,68,68,0.08)",
                    border: "1px solid rgba(239,68,68,0.2)",
                    borderRadius: 12,
                    padding: "11px 14px",
                    fontSize: 13,
                    color: "#fca5a5",
                  }}
                >
                  {error}
                </div>
              )}
              <button
                type="submit"
                disabled={loading}
                style={{ ...btnP, marginTop: 4 }}
              >
                {loading ? "Creating account…" : "Create account →"}
              </button>
            </form>

            <p
              style={{
                textAlign: "center",
                marginTop: 16,
                fontSize: 13,
                color: "rgba(240,230,210,0.25)",
              }}
            >
              Already have one?{" "}
              <button
                onClick={() => {
                  router.push("/customer/auth/signin");
                  setError("");
                }}
                style={{
                  background: "none",
                  border: "none",
                  color: THEME,
                  cursor: "pointer",
                  fontSize: 13,
                  fontFamily: "inherit",
                  padding: 0,
                }}
              >
                Sign in
              </button>
            </p>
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

export default function SignupPage() {
  return (
    <Suspense
      fallback={<div style={{ minHeight: "100vh", background: "#070504" }} />}
    >
      <SignupContent />
    </Suspense>
  );
}
