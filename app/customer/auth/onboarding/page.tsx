"use client";
// app/customer/auth/onboarding/page.tsx

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Suspense } from "react";
import {
  THEME,
  rc,
  onboardingStepsData,
  OnboardingStep,
  OnboardingStepData,
  getIconComponent,
} from "@/lib/auth-ui";

function OnboardingContent() {
  const router = useRouter();
  const [onboardingStep, setOnboardingStep] = useState<OnboardingStep>(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const bg = "#070504";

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

          {/* ONBOARDING */}
          <div
            style={{
              background: "rgba(255,255,255,0.028)",
              border: "1px solid rgba(255,255,255,0.075)",
              borderRadius: 24,
              padding: "2rem 1.75rem",
            }}
          >
            {/* Progress Indicators */}
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: 8,
                marginBottom: 32,
              }}
            >
              {onboardingStepsData.map(
                (_: OnboardingStepData, index: number) => (
                  <div
                    key={index}
                    style={{
                      height: 8,
                      borderRadius: 4,
                      transition: "all 0.3s",
                      width:
                        index === onboardingStep
                          ? 48
                          : index < onboardingStep
                            ? 32
                            : 32,
                      background:
                        index === onboardingStep
                          ? THEME
                          : index < onboardingStep
                            ? rc(THEME, 0.5)
                            : "rgba(255,255,255,0.2)",
                    }}
                  />
                ),
              )}
            </div>

            {/* Content */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                marginBottom: 32,
              }}
            >
              {/* Icon */}
              <div
                style={{
                  background: `linear-gradient(145deg,${rc(THEME, 0.3)},${rc(THEME, 0.1)})`,
                  borderRadius: "50%",
                  padding: 32,
                  marginBottom: 24,
                  border: `3px solid ${rc(THEME, 0.3)}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: THEME,
                }}
              >
                {getIconComponent(
                  onboardingStepsData[onboardingStep].icon,
                  64,
                  1.5,
                )}
              </div>

              {/* Title */}
              <h1
                style={{
                  fontFamily: "Georgia, serif",
                  fontSize: 24,
                  fontWeight: 700,
                  color: "#f0e6d2",
                  marginBottom: 12,
                }}
              >
                {onboardingStepsData[onboardingStep].title}
              </h1>

              {/* Description */}
              <p
                style={{
                  fontSize: 14,
                  color: "rgba(240,230,210,0.5)",
                  lineHeight: 1.6,
                  marginBottom: 24,
                }}
              >
                {onboardingStepsData[onboardingStep].description}
              </p>

              {/* Features */}
              <div
                style={{
                  width: "100%",
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                }}
              >
                {onboardingStepsData[onboardingStep].features.map(
                  (
                    feature: (typeof onboardingStepsData)[0]["features"][0],
                    index: number,
                  ) => (
                    <div
                      key={index}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                        background: "rgba(255,255,255,0.03)",
                        border: "1px solid rgba(255,255,255,0.06)",
                        borderRadius: 12,
                        padding: "12px 14px",
                      }}
                    >
                      <span
                        style={{
                          color: THEME,
                          display: "flex",
                          alignItems: "center",
                        }}
                      >
                        {getIconComponent(feature.icon, 20, 2)}
                      </span>
                      <span
                        style={{
                          fontSize: 13,
                          color: "rgba(240,230,210,0.7)",
                        }}
                      >
                        {feature.text}
                      </span>
                    </div>
                  ),
                )}
              </div>
            </div>

            {/* Navigation */}
            <div style={{ display: "flex", gap: 10 }}>
              {onboardingStep > 0 && (
                <button
                  onClick={() =>
                    setOnboardingStep(
                      (prev: OnboardingStep) => (prev - 1) as OnboardingStep,
                    )
                  }
                  style={{
                    flex: 1,
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.09)",
                    borderRadius: 14,
                    padding: "15px",
                    fontSize: 14,
                    fontWeight: 600,
                    cursor: "pointer",
                    color: "rgba(240,230,210,0.6)",
                    fontFamily: "inherit",
                  }}
                >
                  ← Back
                </button>
              )}
              <button
                onClick={() => {
                  if (onboardingStep === 4) {
                    router.push("/customer/auth/signup");
                  } else {
                    setOnboardingStep(
                      (prev: OnboardingStep) => (prev + 1) as OnboardingStep,
                    );
                  }
                }}
                style={{
                  flex: 1,
                  background: `linear-gradient(145deg,${THEME},${rc(THEME, 0.82)})`,
                  color: "#0a0700",
                  border: "none",
                  borderRadius: 14,
                  padding: "15px",
                  fontSize: 14,
                  fontWeight: 700,
                  cursor: "pointer",
                  boxShadow: `0 4px 22px ${rc(THEME, 0.32)}`,
                  fontFamily: "inherit",
                }}
              >
                {onboardingStep === 4 ? "Get Started →" : "Next →"}
              </button>
            </div>

            {/* Skip Button */}
            {onboardingStep < 4 && (
              <button
                onClick={() => router.push("/customer/auth/signup")}
                style={{
                  width: "100%",
                  background: "none",
                  border: "none",
                  color: "rgba(240,230,210,0.3)",
                  fontSize: 12,
                  cursor: "pointer",
                  marginTop: 16,
                  padding: 8,
                  fontFamily: "inherit",
                }}
              >
                Skip Tutorial
              </button>
            )}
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

export default function OnboardingPage() {
  return (
    <Suspense
      fallback={<div style={{ minHeight: "100vh", background: "#070504" }} />}
    >
      <OnboardingContent />
    </Suspense>
  );
}
