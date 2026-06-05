"use client";
import { useState, useEffect, FormEvent, use } from "react";
import {
  Coffee,
  Sparkles,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ArrowLeft,
  ChevronRight,
  Loader2,
  MapPin,
  ShieldCheck,
  User,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useShopData, useCustomerSession, useAudioChime, useGPS, setupPushNotifications } from "../hooks";

interface LoyaltyProgram {
  id: string;
  name: string;
  themeColor: string | null;
  stampLogo: string | null;
}

export default function ScanRequestPage({
  params,
}: {
  params: Promise<{ shopId: string }>;
}) {
  const { shopId } = use(params);
  const router = useRouter();
  const { shop, shopError } = useShopData(shopId);
  const { coords, currentCoords, requestLocation } = useGPS();
  const customer = useCustomerSession(shopId, shop);
  const { unlockAudio } = useAudioChime();

  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedProgram, setSelectedProgram] = useState<LoyaltyProgram | null>(
    null,
  );

  const activeTheme =
    selectedProgram?.themeColor || shop?.themeColor || "#D4A574";

  // CRITICAL: Reset state on shopId change (browser history support)
  useEffect(() => {
    setLoading(false);
    setError("");
    setSelectedProgram(null);
    setPhone("");
    setName("");
  }, [shopId]);

  // Auto-fill phone from session
  useEffect(() => {
    fetch("/api/customer-auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.success) {
          setPhone(d.data.phone || "");
          setupPushNotifications("customer");
        }
      })
      .catch(() => {});
  }, [shopId, shop]);

  // Check for existing pending request on page load
  useEffect(() => {
    if (!phone || !shop) return;

    const checkPending = async () => {
      try {
        const res = await fetch(
          `/api/public/approval?phone=${encodeURIComponent(phone)}&shopId=${shopId}`,
        );
        const data = await res.json();

        if (
          data.success &&
          data.data.status === "pending" &&
          data.data.customer
        ) {
          // Redirect to pending page using router.replace to avoid history stack buildup
          const params = new URLSearchParams({
            phone: phone.trim(),
            programId: selectedProgram?.id || "",
          });
          router.replace(`/hub/${shopId}/pending?${params.toString()}`);
        }
      } catch {}
    };

    const t = setTimeout(checkPending, 500);
    return () => clearTimeout(t);
  }, [phone, shop, shopId, selectedProgram, router]);

  useEffect(() => {
    if (!shop?.locationSet) return;
    requestLocation(true).catch(() => {});
  }, [shop?.locationSet, requestLocation]);

  async function requestNotificationPermission() {
    if ("Notification" in window && Notification.permission === "default") {
      await Notification.requestPermission();
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!phone.trim()) return setError("Please enter your phone number");
    unlockAudio();
    await requestNotificationPermission();
    setLoading(true);
    setError("");
    let locationData = currentCoords;
    if (shop?.locationSet) {
      try {
        locationData = await requestLocation();
      } catch (err: any) {
        setError(
          err.code === 1
            ? "📍 Location permission denied."
            : "📍 Could not determine your location.",
        );
        setLoading(false);
        return;
      }

      if (!locationData || locationData.lat == null) {
        setError("📍 Location is required to request a stamp at this café.");
        setLoading(false);
        return;
      }
    }

    try {
      const body: Record<string, any> = {
        shopId,
        phone: phone.trim(),
        name: name.trim() || undefined,
        latitude: locationData?.lat,
        longitude: locationData?.lng,
        locationAccuracy: locationData?.accuracy,
      };

      if (selectedProgram) {
        body.programId = selectedProgram.id;
      }

      const res = await fetch("/api/public/stamp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!data.success) {
        if (data.error === "LOCATION_REQUIRED") {
          setError("📍 This café requires you to be physically present.");
        } else if (data.error === "OUTSIDE_RADIUS") {
          setError("📍 You are too far from this café.");
        } else {
          setError(data.error || "Failed to request stamp");
        }
        setLoading(false);
        return;
      }

      // Success -> Redirect to pending
      const searchParams = new URLSearchParams({
        phone: phone.trim(),
        programId: selectedProgram?.id || "",
        activeStamps: String(data.data.activeStamps),
        stampGoal: String(data.data.stampGoal),
        reward: data.data.reward,
        themeColor: activeTheme,
        customerName: name.trim(),
        programName: selectedProgram?.name || "Default Program",
      });

      router.push(`/hub/${shopId}/pending?${searchParams.toString()}`);
    } catch (err) {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  if (shopError) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center p-8 text-center font-sans">
        <div className="max-w-xs">
          <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-white/5 shadow-2xl">
            <AlertCircle className="w-10 h-10 text-red-500/50" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Shop not found</h2>
          <p className="text-gray-500 text-sm mb-8">
            This café doesn&apos;t seem to be on BrewPass.
          </p>
          <button
            onClick={() => router.push("/customer/hub")}
            className="w-full py-4 bg-white/5 hover:bg-white/10 border border-white/5 rounded-2xl text-white font-bold transition-all"
          >
            Go to My Hub
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-[#f0e6d2] selection:bg-[#D4A574]/30 font-sans pb-12">
      {/* RICH BACKGROUND GRADIENT */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute -top-[20%] -left-[10%] w-[70%] h-[70%] rounded-full opacity-[0.07] blur-[120px]"
          style={{ background: activeTheme }}
        />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/dark-matter.png')] opacity-[0.03] pointer-events-none" />
      </div>

      <div className="relative max-w-md mx-auto px-6 pt-12">
        {/* HEADER SECTION */}
        <header className="flex flex-col items-center text-center mb-10 animate-in fade-in slide-in-from-top-4 duration-700">
          <div className="mb-6 relative group">
            <div className="absolute inset-0 bg-[#D4A574]/20 blur-2xl rounded-full scale-75 group-hover:scale-100 transition-transform duration-700 opacity-50" />
            <div className="relative p-1.5 rounded-[2rem] bg-gradient-to-b from-white/10 to-transparent border border-white/10 shadow-2xl transition-transform duration-500 group-hover:scale-105">
              <div className="w-24 h-24 rounded-[1.6rem] overflow-hidden bg-[#111] shadow-inner">
                {shop?.shopLogo ? (
                  <img
                    src={shop.shopLogo}
                    alt={shop.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div
                    className="w-full h-full flex items-center justify-center text-3xl shadow-inner"
                    style={{
                      background: `linear-gradient(145deg, ${activeTheme}30, ${activeTheme}10)`,
                    }}
                  >
                    {shop?.stampLogo || "☕"}
                  </div>
                )}
              </div>
            </div>
          </div>

          <h1 className="text-3xl font-black text-white mb-2 tracking-tight drop-shadow-sm">
            {shop?.name || "BrewPass Café"}
          </h1>

          <div className="flex items-center gap-2 text-gray-500 mb-4 px-4 py-1.5 bg-white/5 rounded-full border border-white/5">
            <MapPin className="w-3.5 h-3.5" />
            <p className="text-[11px] font-medium truncate max-w-[200px]">
              {shop?.address || "Location Verified"}
            </p>
          </div>

          {/* VERIFIED BADGE */}
          <div className="flex flex-col items-center gap-4">
            <div
              className="rounded-full px-5 py-2 text-[10px] font-black uppercase tracking-[0.2em] border shadow-lg flex items-center gap-2.5"
              style={{
                background: `linear-gradient(145deg, ${activeTheme}15, ${activeTheme}08)`,
                color: activeTheme,
                borderColor: `${activeTheme}30`,
              }}
            >
              <div
                className="w-1.5 h-1.5 rounded-full animate-pulse"
                style={{ background: activeTheme }}
              />
              Verified Stamp Request
            </div>
          </div>
        </header>

        <main className="animate-in fade-in slide-in-from-bottom-4 duration-700 delay-200">
          <form
            onSubmit={handleSubmit}
            className="bg-[#111]/80 backdrop-blur-xl rounded-[2.5rem] border border-white/5 p-8 shadow-2xl relative overflow-hidden"
          >
            {/* Subtle light effect top right */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/[0.02] rounded-full -mr-16 -mt-16" />

            <div className="space-y-6">
              {/* Program Selector (if multiple) */}
              {shop?.loyaltyPrograms && shop.loyaltyPrograms.length > 0 && (
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 ml-1">
                    Select Program
                  </label>
                  <div className="grid grid-cols-1 gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedProgram(null)}
                      className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${!selectedProgram ? "text-white shadow-lg" : "bg-white/5 border-white/5 text-gray-500 hover:bg-white/10"}`}
                      style={!selectedProgram ? { 
                        borderColor: `${shop?.themeColor || '#D4A574'}40`, 
                        background: `linear-gradient(145deg, ${shop?.themeColor || '#D4A574'}15, transparent)` 
                      } : {}}
                    >
                      <div className="flex flex-col items-start gap-1">
                        <div className="flex items-center gap-3">
                          {shop?.stampLogo ? (
                            <span className="text-base leading-none">{shop.stampLogo}</span>
                          ) : (
                            <Coffee 
                              className="w-4 h-4" 
                              style={{ color: !selectedProgram ? (shop?.themeColor || '#D4A574') : undefined }} 
                            />
                          )}
                          <span className="text-sm font-bold">
                            Default Program
                          </span>
                        </div>
                        {shop?.stampGoal && shop?.reward && (
                          <div 
                            className="text-[10px] font-black uppercase tracking-widest pl-7 opacity-80"
                            style={{ color: !selectedProgram ? (shop?.themeColor || '#D4A574') : undefined }}
                          >
                            {shop.stampGoal} Stamps → Free {shop.reward}
                          </div>
                        )}
                      </div>
                      {!selectedProgram && (
                        <CheckCircle2 
                          className="w-5 h-5 shrink-0" 
                          style={{ color: shop?.themeColor || '#D4A574' }} 
                        />
                      )}
                    </button>
                    {shop.loyaltyPrograms.map((p: any) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSelectedProgram(p)}
                        className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${selectedProgram?.id === p.id ? "text-white shadow-lg" : "bg-white/5 border-white/5 text-gray-500 hover:bg-white/10"}`}
                        style={selectedProgram?.id === p.id ? { 
                          borderColor: `${p.themeColor || '#D4A574'}40`, 
                          background: `linear-gradient(145deg, ${p.themeColor || '#D4A574'}15, transparent)` 
                        } : {}}
                      >
                        <div className="flex flex-col items-start gap-1">
                          <div className="flex items-center gap-3">
                            {p.stampLogo ? (
                              <span className="text-base leading-none">{p.stampLogo}</span>
                            ) : (
                              <Sparkles 
                                className="w-4 h-4" 
                                style={{ color: selectedProgram?.id === p.id ? (p.themeColor || '#D4A574') : undefined }} 
                              />
                            )}
                            <span className="text-sm font-bold">{p.name}</span>
                          </div>
                          {p.stampGoal && p.reward && (
                            <div 
                              className="text-[10px] font-black uppercase tracking-widest pl-7 opacity-80"
                              style={{ color: selectedProgram?.id === p.id ? (p.themeColor || '#D4A574') : undefined }}
                            >
                              {p.stampGoal} Stamps → Free {p.reward}
                            </div>
                          )}
                        </div>
                        {selectedProgram?.id === p.id && (
                          <CheckCircle2 
                            className="w-5 h-5 shrink-0" 
                            style={{ color: p.themeColor || '#D4A574' }} 
                          />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* PHONE INPUT */}
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 ml-1">
                  Your Phone Number
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none text-gray-500 group-focus-within:text-white transition-colors">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="tel"
                    placeholder="Enter phone..."
                    className="w-full bg-white/5 border border-white/5 focus:border-white/10 rounded-2xl py-4 pl-12 pr-6 text-white placeholder:text-gray-600 focus:outline-none focus:ring-4 focus:ring-white/5 transition-all text-sm font-semibold"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* NAME INPUT (Optional) */}
              {!customer?.name && (
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 ml-1">
                    Your Name (Optional)
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none text-gray-500 group-focus-within:text-white transition-colors">
                      <ChevronRight className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      placeholder="Enter name..."
                      className="w-full bg-white/5 border border-white/5 focus:border-white/10 rounded-2xl py-4 pl-12 pr-6 text-white placeholder:text-gray-600 focus:outline-none focus:ring-4 focus:ring-white/5 transition-all text-sm font-semibold"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                </div>
              )}

              {error && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex items-start gap-3 animate-in fade-in slide-in-from-top-1">
                  <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  <p className="text-red-500 text-xs font-semibold leading-relaxed">
                    {error}
                  </p>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="group relative w-full py-5 rounded-[2rem] overflow-hidden transition-all active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100"
              >
                <div
                  className="absolute inset-0 transition-opacity group-hover:opacity-90"
                  style={{
                    background: `linear-gradient(135deg, ${activeTheme}, ${activeTheme}dd)`,
                  }}
                />
                <div className="relative flex items-center justify-center gap-3 text-black font-black uppercase tracking-[0.2em] text-xs">
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    <>
                      Send Stamp Request
                      <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </>
                  )}
                </div>
              </button>
            </div>
          </form>

          {/* BACK TO HUB */}
          <div className="mt-6">
            <button
              onClick={() => router.push(`/hub/${shopId}`)}
              className="w-full py-5 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 rounded-[1.8rem] text-gray-400 hover:text-white font-black uppercase tracking-[0.2em] text-[11px] transition-all active:scale-[0.98] flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Go to Hub
            </button>
          </div>
        </main>

        <footer className="mt-20 text-center opacity-20">
          <p className="text-[9px] font-black uppercase tracking-[0.5em] text-white">
            Powered by BrewPass Nepal
          </p>
        </footer>
      </div>
    </div>
  );
}
