"use client";
// app/customer/wallet/page.tsx

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Wallet, QrCode, Plus, Search, Sparkles, MapPin,
  Utensils, Wifi, Heart, Gift, ChevronRight, Award, Coffee, Tag,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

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
  address: string | null;
  phone: string;
  activeStamps: number;
  stampGoal: number;
  reward: string;
  lastVisit: string;
  hasWifi: boolean;
  menuItemCount: number;
  offerCount: number;
  programs: ProgramEntry[];
}

export default function CustomerWalletPage() {
  const router = useRouter();
  const [account, setAccount] = useState<{ name: string; phone: string } | null>(null);
  const [entries, setEntries] = useState<ServerWalletEntry[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [mounted, setMounted] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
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
    setRefreshing(true);
    try {
      const res = await fetch("/api/customer-auth/wallet", { cache: "no-store", credentials: "include" });
      const d = await res.json();
      if (d.success) setEntries(d.data);
    } catch {
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (mounted && account) fetchWallet();
  }, [mounted, account, fetchWallet]);

  useEffect(() => {
    if (!mounted || !account || refreshing || entries.length > 0 || didRetry.current) return;
    const t = setTimeout(() => { didRetry.current = true; fetchWallet(); }, 1200);
    return () => clearTimeout(t);
  }, [mounted, account, refreshing, entries.length, fetchWallet]);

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
      {/* Header */}
      <div className="bg-gradient-to-br from-[#4A3828] via-[#3A2818] to-[#2A1818] px-6 pt-8 pb-6 mb-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-[#D4A574]/10 rounded-full blur-3xl" />
        <div className="relative z-10 max-w-2xl mx-auto">
          <div className="flex items-center gap-3 mb-2">
            <Wallet className="w-8 h-8 text-[#D4A574]" />
            <h1 className="text-3xl font-bold">
              <span className="text-[#D4A574]">My</span> Wallet
            </h1>
          </div>
          <p className="text-gray-400 text-sm">
            {entries.length} café{entries.length !== 1 ? "s" : ""} in your collection
          </p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6">
        {/* Search & Add Row */}
        <div className="flex gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
            <input
              type="text"
              placeholder="Search your cafés..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#1A1A1A] hover:bg-[#2A2A2A] border border-[#2A2A2A] focus:border-[#D4A574]/40 rounded-2xl pl-14 pr-5 py-4 text-white placeholder-gray-500 focus:outline-none transition-all"
            />
          </div>
          <Link
            href="/customer/discover"
            className="bg-gradient-to-br from-[#4A3828] to-[#2A1818] border border-[#D4A574]/30 rounded-2xl px-5 flex items-center justify-center hover:scale-[1.03] active:scale-95 transition-all shadow-xl group"
          >
            <Plus className="w-6 h-6 text-[#D4A574] group-hover:rotate-90 transition-transform duration-300" />
          </Link>
        </div>

        {/* Cards */}
        {entries.length === 0 ? (
          <div className="bg-gradient-to-br from-[#1A1A1A] to-[#0A0A0A] rounded-2xl p-8 text-center border border-[#2A2A2A]">
            <div className="bg-[#4A3828]/20 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
              <Wallet className="w-12 h-12 text-[#D4A574]" />
            </div>
            <h3 className="text-xl mb-2">Your Wallet is Empty</h3>
            <p className="text-gray-400 mb-6">Start discovering cafés and earn rewards!</p>
            <Link
              href="/customer/discover"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-[#4A3828] to-[#5A4838] hover:from-[#5A4838] hover:to-[#6A5848] text-white rounded-xl px-6 py-3 hover:scale-105 transition-transform"
            >
              <Sparkles className="w-5 h-5" />
              Discover Cafés
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {entries
              .filter(e => e.shopName.toLowerCase().includes(searchQuery.toLowerCase()) || (e.address && e.address.toLowerCase().includes(searchQuery.toLowerCase())))
              .map((entry, index) => {
              const programSum = entry.programs.length + 1;
              return (
                <div
                  key={entry.shopId}
                  className="bg-gradient-to-br from-[#1A1A1A] to-[#0A0A0A] border border-[#2A2A2A] rounded-2xl p-4 hover:border-[#D4A574]/50 transition-all cursor-pointer hover:scale-[1.02] group relative"
                  style={{ animationDelay: `${index * 60}ms` }}
                  onClick={() => router.push(`/hub/${entry.shopId}?type=table`)}
                >
                  <div className="flex items-center gap-4">
                    {/* Logo */}
                    <div className="bg-white rounded-xl w-16 h-16 flex items-center justify-center text-4xl flex-shrink-0 shadow-lg group-hover:scale-110 transition-transform overflow-hidden">
                      {entry.shopLogo?.startsWith("data:") || entry.shopLogo?.startsWith("http") ? (
                        <img src={entry.shopLogo} alt={entry.shopName} className="w-full h-full object-cover" />
                      ) : (
                        entry.shopLogo || "☕"
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-xl font-bold truncate">{entry.shopName}</h3>
                      </div>

                      {entry.address && (
                        <p className="text-gray-500 text-xs flex items-center gap-1 truncate mb-2">
                          <MapPin className="w-3 h-3 flex-shrink-0" />
                          {entry.address}
                        </p>
                      )}

                      <div className="flex items-center justify-between mt-auto">
                        <div className="flex items-center gap-3">
                          {entry.offerCount > 0 && (
                            <div className="flex items-center gap-1 text-orange-400">
                              <Tag className="w-3.5 h-3.5" />
                              <span className="text-xs font-medium">{entry.offerCount}</span>
                            </div>
                          )}
                          {entry.menuItemCount > 0 && (
                            <div className="flex items-center gap-1 text-gray-400">
                              <Utensils className="w-3.5 h-3.5" />
                              <span className="text-xs font-medium">{entry.menuItemCount}</span>
                            </div>
                          )}
                          {entry.hasWifi && (
                            <Wifi className="w-3.5 h-3.5 text-gray-400" />
                          )}
                        </div>
                        <div className="flex flex-col items-end">
                          <div className="flex items-center gap-1.5">
                            <Award className="w-4 h-4 text-gray-500" />
                            <span className="text-lg font-bold text-[#D4A574] leading-none">{programSum}</span>
                          </div>
                          <span className="text-[9px] text-gray-500 uppercase tracking-tighter mt-0.5">Loyalty</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="absolute top-4 right-4 flex items-center gap-1 text-[10px] text-gray-600">
                    <Coffee className="w-3 h-3" />
                    {timeAgo(entry.lastVisit)}
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
}
