"use client";
// app/customer/guide/page.tsx

import Link from "next/link";
import {
  BookOpen, QrCode, Target, Wallet, Coffee,
  Gift, Utensils, Wifi, Heart, Search, Plus, Sparkles,
  Users, User, TrendingUp, CheckCircle, Award, HelpCircle, ChevronRight,
} from "lucide-react";

const guideSteps = [
  {
    title: "1. Understanding QR Codes",
    subtitle: "Two types of QR codes for different purposes",
    visual: "📱",
    steps: [
      {
        title: "Table QR Code",
        description: "Scan at your table to access café features",
        icon: <Utensils className="w-6 h-6 text-green-400" />,
        features: ["View menu", "Connect to WiFi", "Check your card", "Leave heart notes"],
        color: "green",
      },
      {
        title: "Counter QR Code",
        description: "Scan when ordering to request a stamp",
        icon: <Coffee className="w-6 h-6 text-blue-400" />,
        features: ["Only at counter", "Shown to staff", "Get stamp approval", "Automatic update"],
        color: "blue",
      },
    ],
  },
  {
    title: "2. Getting Your First Stamp",
    subtitle: "Step-by-step process",
    visual: "☕",
    steps: [
      {
        title: "Step 1: Order at Counter",
        description: "Make your order at the café counter",
        icon: <User className="w-6 h-6 text-purple-400" />,
        features: ["Order your drink", "Be ready to scan", "Have app open"],
        color: "purple",
      },
      {
        title: "Step 2: Scan Counter QR",
        description: "Use the scan button in your wallet",
        icon: <QrCode className="w-6 h-6 text-orange-400" />,
        features: ["Tap 'Scan QR' button", "Point at counter QR", "Wait for detection"],
        color: "orange",
      },
      {
        title: "Step 3: Show to Staff",
        description: "Staff approves your stamp request",
        icon: <Users className="w-6 h-6 text-yellow-400" />,
        features: ["Show your screen", "Staff taps approve", "Stamp added automatically"],
        color: "yellow",
      },
    ],
  },
  {
    title: "3. Building Your Wallet",
    subtitle: "Add and manage cafés",
    visual: "💼",
    steps: [
      {
        title: "Scan to Add",
        description: "Scan any café QR code to add them",
        icon: <Search className="w-6 h-6 text-cyan-400" />,
        features: ["Scan café QR", "Automatically added", "Start collecting"],
        color: "cyan",
      },
      {
        title: "Track Progress",
        description: "Monitor your stamps per café",
        icon: <Plus className="w-6 h-6 text-green-400" />,
        features: ["View stamp count", "See progress bar", "Know when ready"],
        color: "green",
      },
    ],
  },
  {
    title: "4. Earning Rewards",
    subtitle: "Get free items",
    visual: "🎁",
    steps: [
      {
        title: "Complete Card",
        description: "Collect all required stamps",
        icon: <CheckCircle className="w-6 h-6 text-blue-400" />,
        features: ["Get required stamps", "Card shows complete", "Reward unlocked"],
        color: "blue",
      },
      {
        title: "Claim Reward",
        description: "Show completed card to staff",
        icon: <Award className="w-6 h-6 text-yellow-400" />,
        features: ["Show completed card", "Get free item", "Start new card"],
        color: "yellow",
      },
    ],
  },
];

const colorMap: Record<string, string> = {
  green: "border-green-500 bg-green-500/20 text-green-400 dot-green-400",
  blue: "border-blue-500 bg-blue-500/20 text-blue-400",
  purple: "border-purple-500 bg-purple-500/20 text-purple-400",
  orange: "border-orange-500 bg-orange-500/20 text-orange-400",
  yellow: "border-yellow-500 bg-yellow-500/20 text-yellow-400",
  cyan: "border-cyan-500 bg-cyan-500/20 text-cyan-400",
};

export default function CustomerGuidePage() {
  return (
    <div className="min-h-screen bg-black text-white pb-24">
      {/* Header */}
      <div className="bg-gradient-to-br from-[#4A3828] via-[#3A2818] to-[#2A1818] px-6 pt-8 pb-6 mb-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-[#D4A574]/10 rounded-full blur-3xl" />
        <div className="relative z-10 max-w-2xl mx-auto">
          <div className="flex items-center gap-3 mb-2">
            <BookOpen className="w-8 h-8 text-[#D4A574]" />
            <h1 className="text-3xl font-bold">
              <span className="text-[#D4A574]">User</span> Guide
            </h1>
          </div>
          <p className="text-gray-400 text-sm">Everything you need to know about BrewPass</p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6 space-y-8">
          {guideSteps.map((section, si) => (
            <div key={si} className="space-y-4">
              {/* Section Header */}
              <div className="bg-gradient-to-br from-[#1A1A1A] to-[#0A0A0A] rounded-2xl p-6 border border-[#2A2A2A]">
                <div className="flex items-center gap-4">
                  <div className="text-6xl">{section.visual}</div>
                  <div className="flex-1">
                    <h2 className="text-2xl mb-1 text-[#D4A574]">{section.title}</h2>
                    <p className="text-gray-400">{section.subtitle}</p>
                  </div>
                </div>
              </div>

              {/* Sub Steps */}
              <div className="space-y-3 pl-4">
                {section.steps.map((step, stepIdx) => {
                  const borderColor = `border-${step.color}-500`;
                  const bgColor = `bg-${step.color}-500/20`;
                  return (
                    <div
                      key={stepIdx}
                      style={{ borderLeftColor: step.color === "green" ? "#22c55e" : step.color === "blue" ? "#3b82f6" : step.color === "purple" ? "#a855f7" : step.color === "orange" ? "#f97316" : step.color === "yellow" ? "#eab308" : step.color === "cyan" ? "#06b6d4" : "#D4A574" }}
                      className="bg-gradient-to-br from-[#1A1A1A] to-[#0A0A0A] rounded-2xl p-5 border border-[#2A2A2A] border-l-4"
                    >
                      <div className="flex items-start gap-4 mb-3">
                        <div
                          style={{ backgroundColor: step.color === "green" ? "rgba(34,197,94,0.2)" : step.color === "blue" ? "rgba(59,130,246,0.2)" : step.color === "purple" ? "rgba(168,85,247,0.2)" : step.color === "orange" ? "rgba(249,115,22,0.2)" : step.color === "yellow" ? "rgba(234,179,8,0.2)" : step.color === "cyan" ? "rgba(6,182,212,0.2)" : "rgba(212,165,116,0.2)" }}
                          className="rounded-xl p-3"
                        >
                          {step.icon}
                        </div>
                        <div className="flex-1">
                          <h3 className="text-lg mb-1 font-medium">{step.title}</h3>
                          <p className="text-gray-400 text-sm">{step.description}</p>
                        </div>
                      </div>
                      <ul className="space-y-2 ml-16">
                        {step.features.map((feature, fi) => (
                          <li key={fi} className="flex items-center gap-2 text-sm text-gray-300">
                            <div
                              style={{ backgroundColor: step.color === "green" ? "#22c55e" : step.color === "blue" ? "#3b82f6" : step.color === "purple" ? "#a855f7" : step.color === "orange" ? "#f97316" : step.color === "yellow" ? "#eab308" : step.color === "cyan" ? "#06b6d4" : "#D4A574" }}
                              className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                            />
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Quick Tips */}
          <div className="bg-gradient-to-r from-yellow-900/30 to-yellow-800/20 border border-yellow-500/30 rounded-2xl p-6">
            <div className="flex items-start gap-4">
              <div className="bg-yellow-500/20 rounded-xl p-3 flex-shrink-0">
                <Sparkles className="w-6 h-6 text-yellow-400" />
              </div>
              <div>
                <h3 className="text-xl mb-3 text-yellow-300">Quick Tips</h3>
                <ul className="space-y-2 text-sm text-gray-300">
                  {[
                    "Always scan the counter QR code when requesting stamps",
                    "Table QR codes give you access to menu, WiFi, and other features",
                    "Add cafés to your wallet before visiting to track stamps",
                    "Check your progress regularly to know when rewards are ready",
                  ].map((tip, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-yellow-400 mt-1">•</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Bottom CTA */}
          <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-2xl p-6 text-center">
            <HelpCircle className="w-12 h-12 text-[#D4A574] mx-auto mb-4" />
            <h3 className="text-xl mb-2">Ready to Start?</h3>
            <p className="text-gray-400 mb-6">Scan a café QR code to get your first stamp!</p>
            <Link
              href="/customer/scan"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-[#4A3828] to-[#5A4838] hover:from-[#5A4838] hover:to-[#6A5848] text-white rounded-xl px-6 py-3 hover:scale-105 transition-transform"
            >
              <QrCode className="w-5 h-5" />
              Scan QR Code
            </Link>
        </div>
      </div>
    </div>
  );
}
