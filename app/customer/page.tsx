"use client";
// app/customer/page.tsx — Home page (requires login)

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen, ChevronRight, CreditCard, QrCode,
  Search, Sparkles, TrendingUp, Coffee, MapPin, HelpCircle, Utensils, Wifi, Tag, Award,
  Globe,
  Compass,
  MapPinCheck,
  MapPinned,
} from "lucide-react";

interface ProgramEntry {
  id: string;
  activeStamps: number;
}

interface ServerWalletEntry {
  id: string;
  shopId: string;
  shopName: string;
  shopLogo: string | null;
  themeColor: string;
  activeStamps: number;
  stampGoal: number;
  reward: string;
  lastVisit: string;
  hasWifi: boolean;
  menuItemCount: number;
  offerCount: number;
  programs: ProgramEntry[];
}

export default function CustomerHomePage() {
  const router = useRouter();
  const [account, setAccount] = useState<{ name: string; phone: string } | null>(null);
  const [entries, setEntries] = useState<ServerWalletEntry[]>([]);
  const [mounted, setMounted] = useState(false);
  const didRetry = useRef(false);

  useEffect(() => {
    setMounted(true);
    fetch("/api/customer-auth/me", { cache: "no-store", credentials: "include" })
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setAccount(d.data);
        else router.replace("/customer/auth");
      })
      .catch(() => router.replace("/customer/auth"));
  }, [router]);

  const fetchWallet = useCallback(async () => {
    try {
      const res = await fetch("/api/customer-auth/wallet", { cache: "no-store", credentials: "include" });
      const d = await res.json();
      if (d.success) setEntries(d.data);
    } catch {}
  }, []);

  useEffect(() => {
    if (mounted && account) fetchWallet();
  }, [mounted, account, fetchWallet]);

  useEffect(() => {
    if (!mounted || !account || entries.length > 0 || didRetry.current) return;
    const t = setTimeout(() => { didRetry.current = true; fetchWallet(); }, 1200);
    return () => clearTimeout(t);
  }, [mounted, account, entries.length, fetchWallet]);

  const totalDefaultStamps = entries.reduce((acc, e) => acc + e.activeStamps, 0);
  const totalProgramStamps = entries.reduce((acc, e) => acc + e.programs.reduce((s, p) => s + p.activeStamps, 0), 0);
  const totalStamps = totalDefaultStamps + totalProgramStamps;
  const totalPrograms = entries.reduce((acc, e) => acc + e.programs.length, 0);
  const recentlyVisited = [...entries]
    .sort((a, b) => new Date(b.lastVisit).getTime() - new Date(a.lastVisit).getTime())
    .slice(0, 5);

  function timeAgo(dateStr: string): string {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return mins <= 1 ? "Just now" : `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 30) return `${days}d ago`;
    const months = Math.floor(days / 30);
    return `${months}mo ago`;
  }

  if (!mounted || !account) return null;

  return (
    <div className="min-h-screen bg-black text-white pb-24">
      <div className="max-w-2xl mx-auto">
        {/* Hero Header */}
        <div className="bg-gradient-to-br from-[#4A3828] via-[#3A2818] to-[#2A1818] px-4 pt-8 pb-6 mb-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#D4A574]/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-[#D4A574]/5 rounded-full blur-2xl"></div>

          <div className="relative z-10">
            <div className="flex items-center justify-between mb-8">
              <div className="flex-1">
                <h1 className="text-5xl mb-2">
                  <span className="text-[#D4A574]">Brew</span>
                  <span className="text-white">Pass</span>
                </h1>
                <p className="text-gray-300 text-sm">Welcome back, {account.name}!</p>
              </div>
              <div className="flex items-center gap-3">
                <Link
                  href="/customer/guide"
                  className="bg-blue-500/20 backdrop-blur-sm border-2 border-blue-500/30 rounded-full w-12 h-12 flex items-center justify-center hover:scale-110 transition-transform"
                >
                  <HelpCircle className="w-6 h-6 text-blue-400" />
                </Link>
                <Link
                  href="/customer/profile"
                  className="bg-[#D4A574]/20 backdrop-blur-sm border-2 border-[#D4A574] rounded-full w-14 h-14 flex items-center justify-center hover:scale-110 transition-transform"
                >
                  <span className="text-[#D4A574] text-2xl">
                    {account.name.charAt(0).toUpperCase()}
                  </span>
                </Link>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "Cafés", value: entries.length },
                { label: "Programs", value: totalPrograms },
                { label: "Stamps", value: totalStamps },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="bg-[#0A0A0A]/60 backdrop-blur-sm rounded-2xl p-4 border border-[#D4A574]/30 text-center hover:scale-105 transition-transform cursor-pointer"
                >
                  <div className="text-4xl text-[#D4A574] mb-1 font-bold">{stat.value}</div>
                  <div className="text-gray-300 text-xs uppercase tracking-wider">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="px-6">
          {/* Scan QR — Primary Action */}
          <div className="mb-6 relative">
            <div className="absolute inset-0 bg-gradient-to-r from-[#4A3828] to-[#5A4838] rounded-2xl blur-xl opacity-50 animate-pulse"></div>
            <Link
              href="/customer/scan"
              className="relative flex w-full bg-gradient-to-r from-[#4A3828] to-[#5A4838] hover:from-[#5A4838] hover:to-[#6A5848] rounded-2xl p-4 shadow-2xl border-2 border-[#D4A574]/30 hover:scale-[1.02] transition-all"
            >
              <div className="flex items-center justify-center gap-4 w-full">
                <div className="bg-white rounded-xl p-2 shadow-lg">
                  <QrCode className="w-7 h-7 text-[#4A3828]" />
                </div>
                <div className="text-left">
                  <div className="text-xl mb-0.5 flex items-center gap-2 font-black">
                    Scan QR Code
                  </div>
                  <div className="text-gray-300 text-xs font-medium">Request stamp at counter</div>
                </div>
              </div>
            </Link>
          </div>

          {/* Search Bar */}
          <div className="mb-6">
            <Link
              href="/customer/discover"
              className="flex w-full bg-[#1A1A1A] hover:bg-[#2A2A2A] border border-[#2A2A2A] rounded-2xl px-5 py-4 items-center gap-3 transition-all group"
            >
              <Search className="w-5 h-5 text-gray-400 group-hover:text-[#D4A574] transition-colors" />
              <span className="text-gray-400 group-hover:text-gray-300 transition-colors">
                Search cafés &amp; restaurants...
              </span>
            </Link>
          </div>

          {/* Quick Actions */}
          <div className="mb-6">
            <h2 className="text-xl mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#D4A574]" />
              Quick Actions
            </h2>
            <div className="flex">
              <Link
                href="/customer/discover"
                className="w-full bg-gradient-to-br from-[#1A1A1A] to-[#0A0A0A] hover:from-[#2A2A2A] hover:to-[#1A1A1A] border border-[#2A2A2A] hover:border-[#D4A574]/30 rounded-2xl p-3 transition-all group hover:scale-[1.02] flex items-center gap-3"
              >
                <div className="bg-[#4A3828] rounded-lg p-1.5 flex-shrink-0 group-hover:scale-110 transition-transform">
                  <MapPinned className="w-5 h-5 text-red-500" />
                </div>
                <div className="flex-1">
                  <div className="text-base mb-0.5">Discover</div>
                  <div className="text-gray-400 text-sm">Find new places</div>
                </div>
              </Link>
            </div>
          </div>

          {/* Help Guide */}
          <div className="mb-6">
            <Link
              href="/customer/guide"
              className="flex w-full bg-gradient-to-r from-blue-900/30 to-blue-800/20 hover:from-blue-800/40 hover:to-blue-700/30 border border-blue-500/30 hover:border-blue-500/50 rounded-2xl p-5 transition-all group"
            >
              <div className="flex items-center gap-4 w-full">
                <div className="bg-blue-500/20 rounded-xl p-3">
                  <BookOpen className="w-8 h-8 text-blue-400" />
                </div>
                <div className="text-left flex-1">
                  <div className="text-lg mb-1 text-blue-300">How to Use BrewPass</div>
                  <div className="text-blue-400/70 text-sm">Step-by-step visual guide</div>
                </div>
                <ChevronRight className="w-6 h-6 text-blue-400 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          </div>

          {/* Recently Visited */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl flex items-center gap-2">
                <Coffee className="w-5 h-5 text-[#D4A574]" />
                Recently Visited
              </h2>
              <Link
                href="/customer/wallet"
                className="text-[#D4A574] text-sm flex items-center gap-1 hover:gap-2 transition-all"
              >
                View All
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            {recentlyVisited.length === 0 ? (
              <div className="bg-gradient-to-br from-[#1A1A1A] to-[#0A0A0A] border border-[#2A2A2A] rounded-2xl p-8 text-center">
                <div className="bg-[#4A3828]/20 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
                  <Coffee className="w-12 h-12 text-[#D4A574]" />
                </div>
                <h3 className="text-xl mb-2">No Visits Yet</h3>
                <p className="text-gray-400 mb-6">Visit a café to start collecting stamps!</p>
                <Link
                  href="/customer/discover"
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-[#4A3828] to-[#5A4838] hover:from-[#5A4838] hover:to-[#6A5848] text-white rounded-xl px-6 py-3 hover:scale-105 transition-transform"
                >
                  <Globe className="w-5 h-5 text-green-400" />
                  Discover Places
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentlyVisited.map((entry, index) => {
                  const programSum = entry.programs.length + 1;
                  return (
                    <div
                      key={entry.shopId}
                      className="bg-gradient-to-br from-[#1A1A1A] to-[#0A0A0A] border border-[#2A2A2A] rounded-2xl p-4 hover:border-[#D4A574]/50 transition-all cursor-pointer hover:scale-[1.02] group"
                      style={{ animationDelay: `${index * 60}ms` }}
                      onClick={() => router.push(`/hub/${entry.shopId}?type=table`)}
                    >
                      <div className="flex items-center gap-3">
                        <div className="bg-white rounded-xl w-14 h-14 flex items-center justify-center text-3xl flex-shrink-0 shadow-lg group-hover:scale-110 transition-transform overflow-hidden">
                          {entry.shopLogo?.startsWith("data:") || entry.shopLogo?.startsWith("http") ? (
                            <img src={entry.shopLogo} alt={entry.shopName} className="w-full h-full object-cover" />
                          ) : (
                            entry.shopLogo || "☕"
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-base mb-0.5 truncate font-medium">{entry.shopName}</h3>
                          <p className="text-gray-500 text-xs flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {timeAgo(entry.lastVisit)}
                          </p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <div className="flex items-center gap-1.5 justify-end mb-1">
                            <Award className="w-4 h-4 text-gray-500" />
                            <span className="text-lg font-bold text-[#D4A574]">{programSum}</span>
                          </div>
                          <div className="flex items-center gap-2 mt-1 justify-end">
                            {entry.offerCount > 0 && (
                              <div className="flex items-center gap-1 text-orange-400">
                                <Tag className="w-3 h-3" />
                                <span className="text-[10px] font-medium">{entry.offerCount}</span>
                              </div>
                            )}
                            {entry.menuItemCount > 0 && (
                              <div className="flex items-center gap-1 text-gray-500">
                                <Utensils className="w-3 h-3" />
                                <span className="text-[10px] font-medium">{entry.menuItemCount}</span>
                              </div>
                            )}
                            {entry.hasWifi && (
                              <Wifi className="w-3 h-3 text-gray-500" />
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
