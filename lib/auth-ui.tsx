// lib/auth-ui.tsx — Shared UI utilities for customer auth pages
import React from "react";
import {
  Coffee,
  QrCode,
  Search,
  Gift,
  Sparkles,
  MapPin,
  CreditCard,
  Heart,
  Smartphone,
  CheckCircle,
  Award,
  Star,
  Plus,
} from "lucide-react";

export const THEME = "#e8a24b";

export function rc(hex: string, a: number) {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16),
    g = parseInt(h.slice(2, 4), 16),
    b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
}

export const inputStyle = (prefillPhone?: boolean): React.CSSProperties => ({
  width: "100%",
  background: prefillPhone
    ? "rgba(232,162,75,0.08)"
    : "rgba(255,255,255,0.055)",
  border: prefillPhone
    ? "1px solid rgba(232,162,75,0.2)"
    : "1px solid rgba(255,255,255,0.1)",
  borderRadius: 14,
  padding: "15px 18px",
  color: "#f0e6d2",
  fontSize: 16,
  outline: "none",
  boxSizing: "border-box",
  fontFamily: "inherit",
});

export const buttonPrimaryStyle = (
  loading: boolean = false,
): React.CSSProperties => ({
  width: "100%",
  background: `linear-gradient(145deg,${THEME},${rc(THEME, 0.82)})`,
  color: "#0a0700",
  border: "none",
  borderRadius: 14,
  padding: "17px",
  fontSize: 15,
  fontWeight: 700,
  cursor: loading ? "not-allowed" : "pointer",
  opacity: loading ? 0.75 : 1,
  letterSpacing: 0.3,
  boxShadow: `0 4px 22px ${rc(THEME, 0.32)}`,
  fontFamily: "inherit",
});

export const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: 10,
  color: "rgba(240,230,210,0.35)",
  marginBottom: 8,
  fontWeight: 700,
  letterSpacing: 1.5,
};

export type OnboardingStep = 0 | 1 | 2 | 3 | 4;

export type OnboardingStepIconType =
  | "coffee"
  | "qrcode"
  | "search"
  | "award"
  | "sparkles"
  | "creditcard"
  | "heart"
  | "gift"
  | "smartphone"
  | "checkcircle"
  | "star"
  | "mappin"
  | "plus";

export type OnboardingStepData = {
  title: string;
  description: string;
  icon: OnboardingStepIconType;
  features: Array<{ icon: OnboardingStepIconType; text: string }>;
};

export const onboardingStepsData: OnboardingStepData[] = [
  {
    title: "Welcome to BrewPass!",
    description: "Your digital loyalty wallet for cafés across Nepal",
    icon: "coffee",
    features: [
      {
        icon: "creditcard",
        text: "All your café loyalty cards in one place",
      },
      {
        icon: "heart",
        text: "Leave Heart Notes when you visit",
      },
      {
        icon: "gift",
        text: "Track rewards & redemptions",
      },
    ],
  },
  {
    title: "Collect Stamps Easily",
    description: "Scan QR codes at cafés to earn stamps",
    icon: "qrcode",
    features: [
      {
        icon: "smartphone",
        text: "Scan counter QR when ordering",
      },
      {
        icon: "checkcircle",
        text: "Show screen to staff for approval",
      },
      {
        icon: "star",
        text: "Get stamp added automatically",
      },
    ],
  },
  {
    title: "Discover New Cafés",
    description: "Find and add your favorite places",
    icon: "search",
    features: [
      {
        icon: "mappin",
        text: "Search cafés near you",
      },
      {
        icon: "plus",
        text: "Add them to your wallet",
      },
      {
        icon: "coffee",
        text: "Start collecting stamps",
      },
    ],
  },
  {
    title: "Earn Free Rewards",
    description: "Complete cards and get free items",
    icon: "award",
    features: [
      {
        icon: "gift",
        text: "Track your progress",
      },
      {
        icon: "checkcircle",
        text: "Complete stamp goals",
      },
      {
        icon: "sparkles",
        text: "Claim your free rewards",
      },
    ],
  },
  {
    title: "You're All Set!",
    description: "Ready to start your BrewPass journey",
    icon: "sparkles",
    features: [
      {
        icon: "smartphone",
        text: "Fast and easy to use",
      },
      {
        icon: "gift",
        text: "Free rewards on every visit",
      },
      {
        icon: "heart",
        text: "Support local businesses",
      },
    ],
  },
];

export async function migrateLocalWalletToServer() {
  try {
    const { loadWallet } = await import("@/lib/wallet");
    const walletEntries = loadWallet();
    if (!walletEntries.length) return;

    await fetch("/api/customer-auth/wallet/migrate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ walletEntries }),
    });
  } catch {}
}

// Helper function to get React icon component from icon type
export function getIconComponent(
  iconType: OnboardingStepIconType,
  size: number = 20,
  strokeWidth: number = 2,
): JSX.Element {
  const iconMap: Record<OnboardingStepIconType, JSX.Element> = {
    coffee: <Coffee size={size} strokeWidth={strokeWidth} />,
    qrcode: <QrCode size={size} strokeWidth={strokeWidth} />,
    search: <Search size={size} strokeWidth={strokeWidth} />,
    award: <Award size={size} strokeWidth={strokeWidth} />,
    sparkles: <Sparkles size={size} strokeWidth={strokeWidth} />,
    creditcard: <CreditCard size={size} strokeWidth={strokeWidth} />,
    heart: <Heart size={size} strokeWidth={strokeWidth} />,
    gift: <Gift size={size} strokeWidth={strokeWidth} />,
    smartphone: <Smartphone size={size} strokeWidth={strokeWidth} />,
    checkcircle: <CheckCircle size={size} strokeWidth={strokeWidth} />,
    star: <Star size={size} strokeWidth={strokeWidth} />,
    mappin: <MapPin size={size} strokeWidth={strokeWidth} />,
    plus: <Plus size={size} strokeWidth={strokeWidth} />,
  };

  return iconMap[iconType];
}
