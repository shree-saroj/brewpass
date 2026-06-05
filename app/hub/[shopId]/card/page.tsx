"use client";
import { useState, useEffect, useCallback } from "react";
import { use } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CreditCard,
  ChevronDown,
  Sparkles,
  Coffee,
  Gift,
  Loader2,
  MapPin,
  ShieldCheck,
  Search,
  Zap,
} from "lucide-react";
import type { CustomerCardInfo } from "@/app/components/CustomerCardsAccordion";
import { updateWalletEntry } from "@/lib/wallet";
import { useShopData, useCustomerSession } from "./../hooks";

interface CustomerData {
  exists: boolean;
  shopName: string;
  stampGoal: number;
  reward: string;
  customer?: { name: string | null; phone: string };
  activeStamps?: number;
  totalStamps?: number;
  totalRedemptions?: number;
  isRewardReady?: boolean;
  stampLogo?: string | null;
  shopLogo?: string | null;
  themeColor?: string | null;
  history?: string[];
  defaultCard?: CustomerCardInfo | null;
  programCards?: CustomerCardInfo[];
  cards?: CustomerCardInfo[];
}

export default function ScanCardPage({
  params,
}: {
  params: Promise<{ shopId: string }>;
}) {
  const { shopId } = use(params);
  const router = useRouter();
  const { shop, shopError } = useShopData(shopId);
  const customer = useCustomerSession(shopId, shop);

  const [checkPhone, setCheckPhone] = useState("");
  const [checkLoading, setCheckLoading] = useState(false);
  const [checkError, setCheckError] = useState("");
  const [customerData, setCustomerData] = useState<CustomerData | null>(null);
  const [openCardId, setOpenCardId] = useState<string | null>(null);

  // Track whether we've attempted auto-fetch for logged-in user
  const [autoFetched, setAutoFetched] = useState(false);
  // Track auth check state: null = checking, true = logged in, false = not logged in
  const [authState, setAuthState] = useState<null | boolean>(null);

  const activeTheme = shop?.themeColor || "#D4A574";
  
  // Synchronous state reset when shopId changes (critical for back/forward navigation)
  const [prevShopId, setPrevShopId] = useState(shopId);
  if (shopId !== prevShopId) {
    setPrevShopId(shopId);
    setCustomerData(null);
    setAutoFetched(false);
    setCheckError("");
    setCheckLoading(false);
    setAuthState(null);
  }

  // Check auth status
  useEffect(() => {
    setAuthState(null);
    fetch("/api/customer-auth/me", { cache: "no-store", credentials: "include" })
      .then((r) => r.json())
      .then((d) => {
        if (d.success) {
          setAuthState(true);
          setCheckPhone(d.data.phone || "");
        } else {
          setAuthState(false);
        }
      })
      .catch(() => setAuthState(false));
  }, [shopId]);

  function persistWalletEntry(data: {
    phone: string;
    activeStamps: number;
    stampGoal: number;
    reward: string;
    themeColor?: string | null;
    stampLogo?: string | null;
    shopLogo?: string | null;
  }) {
    if (!shop || !data.phone.trim()) return;
    updateWalletEntry({
      shopId,
      shopName: shop.name,
      shopLogo: data.shopLogo ?? shop.shopLogo ?? null,
      stampLogo: data.stampLogo ?? shop.stampLogo ?? null,
      themeColor: data.themeColor || shop.themeColor || "#D4A574",
      address: shop.address || null,
      activeStamps: data.activeStamps,
      stampGoal: data.stampGoal,
      reward: data.reward,
      phone: data.phone.trim(),
    });
    if (customer) {
      fetch("/api/customer-auth/wallet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shopId, shopName: shop.name }),
      }).catch(() => {});
    }
  }

  const fetchCardData = useCallback(
    async (phone: string) => {
      setCheckLoading(true);
      setCheckError("");
      try {
        const res = await fetch(
          `/api/public/customer?shopId=${shopId}&phone=${encodeURIComponent(phone.trim())}`,
        );
        const json = await res.json();
        if (!json.success) {
          setCheckError(json.error);
          return;
        }
        if (json.data.exists)
          persistWalletEntry({
            phone: json.data.customer?.phone || phone.trim(),
            activeStamps: json.data.activeStamps ?? 0,
            stampGoal: json.data.stampGoal,
            reward: json.data.reward,
            themeColor: json.data.themeColor,
            stampLogo: json.data.stampLogo,
            shopLogo: json.data.shopLogo,
          });

        setCustomerData(json.data);
      } catch {
        setCheckError("Something went wrong.");
      } finally {
        setCheckLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [shopId, shop, customer],
  );

  // Auto-fetch for logged-in users once we have shop + phone
  useEffect(() => {
    if (authState === true && shop && checkPhone && !autoFetched && !customerData) {
      setAutoFetched(true);
      fetchCardData(checkPhone);
    }
  }, [authState, shop, checkPhone, autoFetched, customerData, fetchCardData]);

  async function handleCheck(e: React.FormEvent) {
    e.preventDefault();
    if (!checkPhone.trim()) return setCheckError("Please enter your phone number");
    await fetchCardData(checkPhone);
  }

  // --- Loading States ---
  if (shopError) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center p-6 text-center">
        <div className="bg-red-500/10 p-6 rounded-full mb-6">
          <Coffee className="w-12 h-12 text-red-500 opacity-50" />
        </div>
        <h1 className="text-2xl font-bold mb-2 text-white">Café Not Found</h1>
        <p className="text-gray-500 mb-8 max-w-xs">
          This café is not active in our network or the link is expired.
        </p>
        <button
          onClick={() => router.back()}
          className="rounded-2xl px-8 py-3 font-bold transition-transform active:scale-95"
          style={{
            background: `linear-gradient(145deg, ${activeTheme}, ${activeTheme}CC)`,
            color: "#0a0700",
            boxShadow: `0 4px 16px ${activeTheme}40`,
          }}
        >
          Back to Hub
        </button>
      </div>
    );
  }

  if (!shop || authState === null) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center gap-4">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-[#D4A574]/20 border-t-[#D4A574] rounded-full animate-spin" />
          <CreditCard className="w-6 h-6 text-[#D4A574] absolute inset-0 m-auto animate-pulse" />
        </div>
        <p className="text-gray-500 text-xs font-black uppercase tracking-[0.3em] animate-pulse">
          Loading Card
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white pb-20 font-sans selection:bg-[#D4A574]/30">
      <div className="max-w-md mx-auto relative">
        {/* Header Section */}
        <div className="bg-gradient-to-br from-[#1A1A1A] via-[#0A0A0A] to-black px-5 pt-6 pb-4 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#D4A574]/5 rounded-full blur-[100px] -mr-32 -mt-32 animate-pulse" />

          {/* Mode badge */}
          <div className="flex justify-center mb-4 relative z-10">
            <div
              className="rounded-full px-5 py-2 text-[10px] font-black uppercase tracking-[0.2em] border shadow-lg flex items-center gap-2.5"
              style={{
                background: `linear-gradient(145deg, ${activeTheme}15, ${activeTheme}08)`,
                color: activeTheme,
                borderColor: `${activeTheme}30`,
                boxShadow: `0 4px 16px ${activeTheme}15`,
              }}
            >
              <CreditCard className="w-4 h-4" />
              <span>Loyalty Card</span>
            </div>
          </div>

          {/* Shop Logo & Name */}
          <div className="text-center mb-4 relative z-10">
            <div className="relative inline-block mb-3 group">
              <div className="absolute inset-0 bg-[#D4A574]/20 rounded-[1.8rem] blur-xl group-hover:bg-[#D4A574]/30 transition-all duration-500 scale-90" />
              <div className="bg-white rounded-[2rem] w-20 h-20 flex items-center justify-center text-4xl relative shadow-2xl overflow-hidden p-0.5 border-2 border-white/10 transition-transform duration-500 group-hover:scale-105 group-hover:rotate-2">
                {shop.shopLogo ? (
                  <img
                    src={shop.shopLogo}
                    alt={shop.name}
                    className="w-full h-full object-cover rounded-[1.8rem]"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#D4A574]/20 to-[#4A3828]/20 flex items-center justify-center text-4xl">
                    {shop.stampLogo || "☕"}
                  </div>
                )}
              </div>
            </div>

            <h1 className="text-2xl font-black mb-1.5 tracking-tight truncate px-4">
              {shop.name}
            </h1>

            {shop.address && (
              <div className="flex items-center justify-center gap-1.5 text-gray-500 mb-4 px-6 min-w-0">
                <MapPin className="w-3.5 h-3.5 text-[#D4A574]/50 flex-shrink-0" />
                <p className="text-xs font-medium truncate">{shop.address}</p>
              </div>
            )}

            <div className="max-w-xs mx-auto">
              <div
                className="inline-flex items-center gap-2.5 rounded-full px-5 py-2 text-[10px] font-black shadow-lg border"
                style={{
                  background: `linear-gradient(145deg, ${activeTheme}15, ${activeTheme}08)`,
                  color: activeTheme,
                  borderColor: `${activeTheme}30`,
                }}
              >
                <span
                  className="w-2 h-2 rounded-full animate-pulse"
                  style={{ background: activeTheme }}
                />
                <span className="uppercase tracking-[0.2em]">
                  {shop.stampGoal} stamps → free {shop.reward}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="px-5 -mt-2 relative z-10">
          {/* LOGGED-IN AUTO-LOADING STATE */}
          {authState === true && !customerData && checkLoading && (
            <div className="bg-[#111] rounded-[2rem] p-8 border border-white/5 mb-4 shadow-2xl text-center">
              <div className="relative inline-block mb-4">
                <div className="w-14 h-14 border-4 border-[#D4A574]/20 border-t-[#D4A574] rounded-full animate-spin" />
                <CreditCard className="w-5 h-5 text-[#D4A574] absolute inset-0 m-auto" />
              </div>
              <p className="text-gray-500 text-xs font-black uppercase tracking-[0.2em]">
                Loading your cards...
              </p>
            </div>
          )}

          {/* PHONE INPUT — only for non-logged-in users */}
          {authState === false && !customerData && (
            <div className="bg-[#111] rounded-[2rem] p-6 border border-white/5 mb-4 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 opacity-10 rounded-full blur-2xl -mr-12 -mt-12" style={{ background: activeTheme }} />

              <div className="flex items-center gap-3.5 mb-6 relative z-10">
                <div
                  className="p-2.5 rounded-xl border"
                  style={{
                    background: `${activeTheme}15`,
                    borderColor: `${activeTheme}30`,
                  }}
                >
                  <Search className="w-5 h-5" style={{ color: activeTheme }} />
                </div>
                <div>
                  <h2 className="text-base font-black tracking-tight">
                    Check my card
                  </h2>
                  <p className="text-gray-500 text-[11px] font-medium">
                    Enter your phone to view stamps and progress
                  </p>
                </div>
              </div>

              <form onSubmit={handleCheck} className="space-y-4 relative z-10">
                <div>
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 mb-2.5 block">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={checkPhone}
                    onChange={(e) => setCheckPhone(e.target.value)}
                    placeholder="98XXXXXXXX"
                    required
                    autoComplete="tel"
                    inputMode="numeric"
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-4 text-white placeholder:text-white/20 focus:outline-none focus:border-[#D4A574]/50 transition-colors font-medium text-base"
                  />
                  {checkError && (
                    <div className="mt-2.5 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium">
                      {checkError}
                    </div>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={checkLoading}
                  className="w-full rounded-2xl py-4 shadow-2xl active:scale-[0.97] transition-all flex items-center justify-center gap-3 group border-b-4 disabled:opacity-50"
                  style={{
                    background: `linear-gradient(145deg, ${activeTheme}, ${activeTheme}CC)`,
                    color: "#0a0700",
                    borderColor: activeTheme + "80",
                    boxShadow: `0 8px 32px ${activeTheme}40`,
                  }}
                >
                  {checkLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span className="text-sm font-black uppercase tracking-wider">
                        Checking…
                      </span>
                    </>
                  ) : (
                    <>
                      <Search className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                      <span className="text-sm font-black uppercase tracking-wider">
                        Check my card
                      </span>
                    </>
                  )}
                </button>
              </form>

              {/* Login Prompt */}
              <div className="mt-4 pt-4 border-t border-white/5 text-center">
                <p className="text-gray-600 text-[10px] mb-2.5">
                  Have a BrewPass account?
                </p>
                <button
                  onClick={() =>
                    router.push(
                      `/customer/auth?returnTo=/hub/${shopId}/card`,
                    )
                  }
                  className="text-[10px] font-black uppercase tracking-[0.2em] px-4 py-2 rounded-full border transition-all active:scale-95"
                  style={{
                    color: activeTheme,
                    borderColor: `${activeTheme}30`,
                    background: `${activeTheme}08`,
                  }}
                >
                  Login for instant access
                </button>
              </div>
            </div>
          )}

          {/* ERROR STATE for auto-fetch */}
          {authState === true && !customerData && !checkLoading && checkError && (
            <div className="bg-[#111] rounded-[2rem] p-6 border border-white/5 mb-4 shadow-2xl text-center">
              <div className="bg-red-500/10 p-4 rounded-full mb-4 inline-block">
                <Coffee className="w-8 h-8 text-red-500 opacity-60" />
              </div>
              <p className="text-red-400 text-sm font-medium mb-4">{checkError}</p>
              <button
                onClick={() => fetchCardData(checkPhone)}
                className="rounded-2xl px-6 py-3 text-xs font-black uppercase tracking-wider transition-all active:scale-95"
                style={{
                  background: `linear-gradient(145deg, ${activeTheme}, ${activeTheme}CC)`,
                  color: "#0a0700",
                  boxShadow: `0 4px 16px ${activeTheme}40`,
                }}
              >
                Try Again
              </button>
            </div>
          )}

          {/* CUSTOMER DATA DISPLAY */}
          {customerData && (
            <div className="space-y-6">
              {/* No stamps message */}
              {!(customerData.exists || (customerData.cards?.length ?? 0) > 0) && (
                <div className="bg-[#111] rounded-[2rem] p-8 border border-white/5 shadow-2xl text-center relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 opacity-10 rounded-full blur-2xl -mr-12 -mt-12" style={{ background: activeTheme }} />
                  <div className="relative z-10">
                    <div className="bg-[#D4A574]/10 p-5 rounded-full mb-4 inline-block border border-[#D4A574]/20">
                      <Coffee className="w-10 h-10 text-[#D4A574] opacity-60" />
                    </div>
                    <h2 className="text-xl font-black mb-2 tracking-tight">No stamps yet</h2>
                    <p className="text-gray-500 text-sm mb-1 max-w-xs mx-auto">
                      Visit the counter and request your first stamp!
                    </p>
                  </div>
                </div>
              )}

              {/* Reward ready banner */}
              {(customerData.isRewardReady ||
                (customerData.cards ?? []).some((c) => c.isRewardReady)) && (
                <div className="bg-green-500/10 rounded-2xl p-5 border border-green-500/20 shadow-xl flex items-center gap-4">
                  <div className="bg-green-500/10 p-3.5 rounded-2xl border border-green-500/20">
                    <Gift className="w-7 h-7 text-green-400" />
                  </div>
                  <div>
                    <div className="text-green-400 font-black text-sm uppercase tracking-wider mb-0.5">
                      Reward ready!
                    </div>
                    <div className="text-green-500/60 text-xs font-medium">
                      {(() => {
                        const rc = customerData.cards?.find((c) => c.isRewardReady);
                        return rc
                          ? `Show this screen for your free ${rc.reward}`
                          : `Show this screen for your free ${customerData.reward}`;
                      })()}
                    </div>
                  </div>
                </div>
              )}

              {/* Section heading */}
              <div className="mb-6 text-center">
                <h2 className="text-2xl font-black mb-1.5 tracking-tight">
                  <span className="text-[#D4A574]">Your cards</span>
                </h2>
                <p className="text-gray-500 text-xs font-medium uppercase tracking-widest">Tap a card to view your stamps.</p>
              </div>

              {/* Cards */}
              {(customerData.cards || []).map((cardItem) => {
                const expanded = openCardId === cardItem.cardId;
                const cols = cardItem.stampGoal <= 5 ? cardItem.stampGoal : 5;
                const fmtDate = (v: string | null) => {
                  if (!v) return "—";
                  return new Date(v).toLocaleDateString("en-NP", { day: "numeric", month: "short", year: "numeric" });
                };
                const remaining = Math.max(0, cardItem.stampGoal - cardItem.activeStamps);

                return (
                  <div
                    key={cardItem.cardId}
                    className="bg-gradient-to-br from-[#4A3828] via-[#3A2818] to-[#2A1818] rounded-2xl border-2 border-[#6A5848] shadow-2xl overflow-hidden"
                  >
                    {/* Clickable Header — always visible */}
                    <button
                      type="button"
                      onClick={() => setOpenCardId(expanded ? null : cardItem.cardId)}
                      className="w-full text-left p-5 transition-all active:scale-[0.99]"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="bg-white rounded-xl w-12 h-12 flex items-center justify-center text-2xl shadow-lg overflow-hidden flex-shrink-0">
                            {cardItem.shopLogo ? (
                              <img src={cardItem.shopLogo} alt="" className="w-full h-full object-cover" />
                            ) : (
                              cardItem.stampLogo || "☕"
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 mb-0.5">
                              <span className="text-sm font-bold text-white truncate">{cardItem.title}</span>
                              <span className="bg-[#D4A574] text-black text-[9px] font-black px-2 py-0.5 rounded uppercase tracking-wider flex-shrink-0">
                                {cardItem.cardType === "default" ? "Default" : "Program"}
                              </span>
                            </div>
                            <p className="text-gray-400 text-[10px] truncate">
                              {remaining === 0
                                ? `🎉 Reward ready!`
                                : `${remaining} more for free ${cardItem.reward}`}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 flex-shrink-0">
                          <div className="text-right">
                            <div className="text-xl">
                              <span className="text-[#D4A574] font-bold">{cardItem.activeStamps}</span>
                              <span className="text-gray-400 text-sm">/{cardItem.stampGoal}</span>
                            </div>
                          </div>
                          <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-300 ${expanded ? "rotate-180" : ""}`} />
                        </div>
                      </div>

                      {/* Collapsed: First & Last Visit Badges */}
                      {!expanded && (
                        <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-white/5">
                          <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/5 border border-white/10 flex-shrink-0">
                            <span className="text-[7px] font-black uppercase tracking-widest text-gray-500">First:</span>
                            <span className="text-[9px] font-bold text-[#D4A574]">{fmtDate(cardItem.firstVisit)}</span>
                          </div>
                          <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/5 border border-white/10 flex-shrink-0">
                            <span className="text-[7px] font-black uppercase tracking-widest text-gray-500">Last:</span>
                            <span className="text-[9px] font-bold text-[#D4A574]">{fmtDate(cardItem.lastVisit)}</span>
                          </div>
                        </div>
                      )}
                    </button>

                    {/* Expanded: Stamp Grid */}
                    {expanded && (
                      <div className="px-5 pb-5 pt-1">
                        <div className="grid gap-2 mb-4" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
                          {Array.from({ length: cardItem.stampGoal }).map((_, i) => {
                            const filled = i < cardItem.activeStamps;
                            const isFree = i === cardItem.stampGoal - 1;
                            const isWon = cardItem.activeStamps >= cardItem.stampGoal;
                            if (isFree && isWon) {
                              return (
                                <div
                                  key={i}
                                  className="aspect-square rounded-lg border-2 flex flex-col items-center justify-center transition-all bg-gradient-to-br from-green-500 to-green-600 border-green-400 shadow-[0_0_12px_rgba(34,197,94,0.4)]"
                                >
                                  <Gift className="w-4 h-4 text-white mb-0.5" />
                                  <span className="text-[7px] font-black text-white tracking-wider">FREE</span>
                                </div>
                              );
                            }
                            return (
                              <div
                                key={i}
                                className={`aspect-square rounded-lg border-2 transition-all flex items-center justify-center ${
                                  filled
                                    ? "bg-gradient-to-br from-[#D4A574] to-[#B8935E] border-[#D4A574]"
                                    : "bg-[#1A1A1A]/50 border-[#3A2A2A]"
                                }`}
                              >
                                {filled && <Coffee className="w-4 h-4 text-white" />}
                              </div>
                            );
                          })}
                        </div>

                        {/* Progress text */}
                        <p className="text-[10px] text-gray-300 mb-3 text-center truncate px-2">
                          {remaining === 0
                            ? `🎉 Reward ready for free ${cardItem.reward}`
                            : `${remaining} more stamp${remaining !== 1 ? "s" : ""} for free ${cardItem.reward}`}
                        </p>

                        {/* First & Last Visit Badges */}
                        <div className="flex items-center justify-between gap-2 border-t border-white/5 pt-4">
                          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/40 border border-white/5 flex-1 justify-center">
                            <span className="text-[7px] font-black uppercase tracking-widest text-gray-600">First:</span>
                            <span className="text-[9px] font-bold text-[#D4A574]">{fmtDate(cardItem.firstVisit)}</span>
                          </div>
                          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/40 border border-white/5 flex-1 justify-center">
                            <span className="text-[7px] font-black uppercase tracking-widest text-gray-600">Last:</span>
                            <span className="text-[9px] font-bold text-[#D4A574]">{fmtDate(cardItem.lastVisit)}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Stats */}
              <div className="grid grid-cols-3 gap-4">
                {[
                  { label: "Cards", value: customerData.cards?.length ?? 0, Icon: CreditCard },
                  { label: "Active", value: customerData.cards?.reduce((s, c) => s + c.activeStamps, 0) ?? 0, Icon: Coffee },
                  { label: "Rewards", value: customerData.cards?.reduce((s, c) => s + c.totalRedemptions, 0) ?? 0, Icon: Gift },
                ].map((s) => (
                  <div key={s.label} className="bg-[#1A1A1A] rounded-2xl p-5 border border-[#2A2A2A] text-center">
                    <s.Icon className="w-8 h-8 text-[#D4A574] mx-auto mb-2" />
                    <div className="text-3xl font-bold mb-1">{s.value}</div>
                    <div className="text-gray-400 text-xs uppercase tracking-wider">{s.label}</div>
                  </div>
                ))}
              </div>

              {/* Logged-in user badge */}
              {authState === true && customer && (
                <div className="bg-[#1A1A1A] rounded-2xl p-4 border border-[#2A2A2A] flex items-center gap-4 group hover:border-[#D4A574]/30 transition-colors">
                  <div
                    className="rounded-full w-12 h-12 flex items-center justify-center border-2 shadow-lg group-hover:scale-105 transition-transform"
                    style={{
                      background: `linear-gradient(145deg, ${activeTheme}40, #2A1818)`,
                      borderColor: activeTheme,
                    }}
                  >
                    <span className="text-lg font-black" style={{ color: activeTheme }}>
                      {customer.name?.charAt(0).toUpperCase() || "B"}
                    </span>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm font-black tracking-tight">{customer.name}</h3>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <ShieldCheck className="w-3.5 h-3.5" style={{ color: activeTheme }} />
                      <p className="text-gray-600 text-[9px] font-black uppercase tracking-widest">Verified member</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Back to hub */}
              <button
                onClick={() => router.back()}
                className="w-full bg-[#1A1A1A] hover:bg-[#2A2A2A] border border-[#2A2A2A] rounded-2xl py-5 flex items-center justify-center gap-2 text-gray-400 transition-all active:scale-[0.98]"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>Back to home</span>
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="text-center mt-8 space-y-4 px-5">
          <div className="flex items-center justify-center gap-4 opacity-10">
            <div className="h-px w-12 bg-white" />
            <Sparkles className="w-4 h-4" />
            <div className="h-px w-12 bg-white" />
          </div>
          <p className="text-gray-800 text-[9px] font-black uppercase tracking-[0.5em] pb-8">
            Powered by BrewPass Nepal
          </p>
        </div>
      </div>
    </div>
  );
}
