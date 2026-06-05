"use client";
// app/customer/discover/page.tsx

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Search, MapPin, Sparkles, Filter,
  Coffee, ChevronRight, Loader2, LocateFixed, X, Award,
  PlusCircle, CheckCircle2,
  MapPinned
} from "lucide-react";

interface Shop {
  id: string;
  name: string;
  address: string | null;
  phone: string | null;
  stampGoal: number;
  reward: string;
  shopLogo: string | null;
  themeColor: string;
  loyaltyProgramCount: number;
  hasLocation: boolean;
  distance: number | null;
}

function formatDistance(metres: number): string {
  if (metres < 1000) return `${metres}m away`;
  return `${(metres / 1000).toFixed(1)}km away`;
}

export default function CustomerDiscoverPage() {
  const router = useRouter();
  const [shops, setShops] = useState<Shop[]>([]);
  const [walletShopIds, setWalletShopIds] = useState<Set<string>>(new Set());
  const [addingIds, setAddingIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [userLat, setUserLat] = useState("");
  const [userLng, setUserLng] = useState("");
  const [radiusKm, setRadiusKm] = useState("5");
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState("");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchWallet = useCallback(async () => {
    try {
      const res = await fetch("/api/customer-auth/wallet", { credentials: "include" });
      const d = await res.json();
      if (d.success && Array.isArray(d.data)) {
        const ids = new Set<string>();
        d.data.forEach((e: any) => {
          if (e.shopId) ids.add(e.shopId);
        });
        setWalletShopIds(ids);
      }
    } catch {}
  }, []);

  const addToWallet = async (shopId: string) => {
    setAddingIds((prev) => new Set(prev).add(shopId));
    try {
      const res = await fetch("/api/customer-auth/wallet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ shopId }),
      });
      const d = await res.json();
      if (d.success) {
        setWalletShopIds((prev) => {
          const next = new Set(prev);
          next.add(shopId);
          return next;
        });
      }
    } catch {
    } finally {
      setAddingIds((prev) => {
        const next = new Set(prev);
        next.delete(shopId);
        return next;
      });
    }
  };

  const fetchShops = useCallback(async (
    name: string, lat: string, lng: string, rad: string
  ) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (name) params.set("name", name);
      if (lat && lng) {
        params.set("lat", lat);
        params.set("lng", lng);
        params.set("radius", rad);
      }
      const res = await fetch(`/api/public/shops?${params.toString()}`);
      const d = await res.json();
      if (d.success) setShops(d.data);
    } catch {
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchShops("", "", "", "5000");
    fetchWallet();
  }, [fetchShops, fetchWallet]);

  // Debounced re-fetch on query change
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      const radiusMeters = (parseFloat(radiusKm || "5") * 1000).toString();
      fetchShops(query, userLat, userLng, radiusMeters);
    }, 400);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [query, userLat, userLng, radiusKm, fetchShops]);

  function detectLocation() {
    if (!navigator.geolocation) {
      setLocError("Geolocation not supported by this browser.");
      return;
    }
    setLocating(true);
    setLocError("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLat(pos.coords.latitude.toFixed(6));
        setUserLng(pos.coords.longitude.toFixed(6));
        setLocating(false);
      },
      () => {
        setLocError("Could not get your location. Please enter manually.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  function clearLocation() {
    setUserLat("");
    setUserLng("");
    setLocError("");
  }

  const hasLocation = userLat && userLng;

  return (
    <div className="min-h-screen bg-black text-white pb-24">
      {/* Header */}
      <div className="bg-gradient-to-br from-[#4A3828] via-[#3A2818] to-[#2A1818] px-6 pt-8 pb-6 mb-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-[#D4A574]/10 rounded-full blur-3xl" />
        <div className="relative z-10 max-w-2xl mx-auto">
          <div className="flex items-center gap-3 mb-2">
            <MapPinned className="w-8 h-8 text-[#D4A574]" />
            <h1 className="text-3xl font-bold">
              <span className="text-[#D4A574]">Discover</span> Places
            </h1>
          </div>
          <p className="text-gray-400 text-sm">
            {loading ? "Searching…" : `${shops.length} café${shops.length !== 1 ? "s" : ""} found`}
          </p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6">
          {/* Search & Filter Row */}
          <div className="flex gap-3 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by café name…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full bg-[#1A1A1A] border border-[#2A2A2A] focus:border-[#D4A574]/60 rounded-2xl pl-12 pr-12 py-4 text-white placeholder-gray-500 focus:outline-none transition-colors"
              />
              {query && (
                <button
                  onClick={() => setQuery("")}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            
            <button
              onClick={() => setShowFilters((f) => !f)}
              className={`relative flex items-center justify-center px-5 rounded-2xl border transition-all active:scale-95 ${
                showFilters || hasLocation
                  ? "bg-[#4A3828] border-[#D4A574]/40 text-[#D4A574]"
                  : "bg-[#1A1A1A] border-[#2A2A2A] text-gray-400 hover:text-white"
              }`}
            >
              <Filter className="w-5 h-5" />
              {hasLocation && (
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-black" />
              )}
            </button>
          </div>

          {/* Location Filter Panel */}
          {showFilters && (
            <div className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-2xl p-5 mb-5 space-y-4">
              <div className="flex items-center justify-between mb-1">
                <h3 className="text-base font-medium flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#D4A574]" />
                  Filter by Location
                </h3>
                {hasLocation && (
                  <button onClick={clearLocation} className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1">
                    <X className="w-3 h-3" /> Clear
                  </button>
                )}
              </div>

              {/* Auto-detect */}
              <button
                onClick={detectLocation}
                disabled={locating}
                className="w-full flex items-center justify-center gap-2 bg-[#4A3828] hover:bg-[#5A4838] border border-[#D4A574]/30 text-[#D4A574] rounded-xl py-3 text-sm transition-colors disabled:opacity-60"
              >
                {locating ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <LocateFixed className="w-4 h-4" />
                )}
                {locating ? "Detecting…" : "Use My Current Location"}
              </button>

              {locError && <p className="text-red-400 text-xs">{locError}</p>}

              {/* Manual Lat/Lng */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-gray-500 uppercase tracking-wider mb-1.5">Latitude</label>
                  <input
                    type="number"
                    step="any"
                    placeholder="27.7172"
                    value={userLat}
                    onChange={(e) => setUserLat(e.target.value)}
                    className="w-full bg-[#0A0A0A] border border-[#2A2A2A] focus:border-[#D4A574]/60 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none transition-colors placeholder-gray-600"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 uppercase tracking-wider mb-1.5">Longitude</label>
                  <input
                    type="number"
                    step="any"
                    placeholder="85.3240"
                    value={userLng}
                    onChange={(e) => setUserLng(e.target.value)}
                    className="w-full bg-[#0A0A0A] border border-[#2A2A2A] focus:border-[#D4A574]/60 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none transition-colors placeholder-gray-600"
                  />
                </div>
              </div>

              {/* Radius Selector */}
              <div>
                <label className="block text-xs text-gray-500 uppercase tracking-wider mb-2">
                  Search Radius (km)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    step="any"
                    min="0"
                    placeholder="e.g. 5"
                    value={radiusKm}
                    onChange={(e) => setRadiusKm(e.target.value)}
                    className="w-full bg-[#0A0A0A] border border-[#2A2A2A] focus:border-[#D4A574]/60 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none transition-colors placeholder-gray-600"
                  />
                  <span className="text-gray-400 text-sm font-medium">km</span>
                </div>
              </div>

              {hasLocation && (
                <p className="text-xs text-green-400 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block" />
                  Showing cafés within {parseFloat(radiusKm || "0")}km of your location
                </p>
              )}
            </div>
          )}

          {/* Results */}
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="w-10 h-10 text-[#D4A574] animate-spin" />
                <p className="text-gray-400 text-sm">Finding cafés…</p>
              </div>
            </div>
          ) : shops.length === 0 ? (
            <div className="bg-[#1A1A1A] rounded-2xl p-8 text-center border border-[#2A2A2A]">
              <Search className="w-14 h-14 text-gray-600 mx-auto mb-3" />
              <h3 className="text-lg mb-2">No Cafés Found</h3>
              <p className="text-gray-400 text-sm">
                {hasLocation
                  ? "Try increasing the radius or clearing the location filter."
                  : "Try a different name, or scan a QR code to add a café directly."}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {shops.map((shop, i) => (
                <div
                  key={shop.id}
                  className="bg-gradient-to-br from-[#1A1A1A] to-[#0A0A0A] border border-[#2A2A2A] hover:border-[#D4A574]/40 rounded-2xl p-5 transition-all cursor-pointer group hover:scale-[1.01]"
                  style={{ animationDelay: `${i * 50}ms` }}
                  onClick={() => router.push(`/hub/${shop.id}?type=table`)}
                >
                  <div className="flex items-start gap-4">
                    {/* Logo */}
                    <div className="bg-white rounded-xl w-14 h-14 flex items-center justify-center text-3xl flex-shrink-0 shadow-lg group-hover:scale-110 transition-transform overflow-hidden">
                      {shop.shopLogo?.startsWith("data:") || shop.shopLogo?.startsWith("http") ? (
                        <img src={shop.shopLogo} alt={shop.name} className="w-full h-full object-cover" />
                      ) : (
                        shop.shopLogo || "☕"
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-lg font-medium leading-tight">{shop.name}</h3>
                        <div className="flex-shrink-0">
                          {walletShopIds.has(shop.id) ? (
                            <div className="flex items-center gap-1.5 text-green-400 bg-green-400/10 px-3 py-1.5 rounded-xl border border-green-400/20 text-xs font-bold uppercase tracking-wider">
                              <CheckCircle2 className="w-4 h-4" />
                              Added
                            </div>
                          ) : (
                            <button
                              onClick={(e) => { e.stopPropagation(); addToWallet(shop.id); }}
                              disabled={addingIds.has(shop.id)}
                              className="flex items-center gap-1.5 bg-[#D4A574] hover:bg-[#E5B685] text-black px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all disabled:opacity-50 disabled:scale-95 active:scale-90"
                            >
                              {addingIds.has(shop.id) ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <PlusCircle className="w-4 h-4" />
                              )}
                              {addingIds.has(shop.id) ? "Adding…" : "Add"}
                            </button>
                          )}
                        </div>
                      </div>

                      {shop.address && (
                        <p className="text-gray-400 text-xs mt-1 flex items-center gap-1 truncate">
                          <MapPin className="w-3 h-3 flex-shrink-0" />
                          {shop.address}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-2 mt-3">
                        {/* Distance badge */}
                        {shop.distance !== null && (
                          <span className="flex items-center gap-1 text-xs bg-green-900/40 text-green-400 border border-green-700/40 px-2 py-1 rounded-lg">
                            <LocateFixed className="w-3 h-3" />
                            {formatDistance(shop.distance)}
                          </span>
                        )}

                        {/* Default stamp program */}
                        <span className="flex items-center gap-1 text-xs bg-[#4A3828]/60 text-[#D4A574] border border-[#D4A574]/20 px-2 py-1 rounded-lg">
                          <Coffee className="w-3 h-3" />
                          {shop.stampGoal} stamps → {shop.reward}
                        </span>

                        {/* Loyalty programs count */}
                        {shop.loyaltyProgramCount > 0 && (
                          <span className="flex items-center gap-1 text-xs bg-purple-900/30 text-purple-400 border border-purple-700/30 px-2 py-1 rounded-lg">
                            <Award className="w-3 h-3" />
                            +{shop.loyaltyProgramCount} program{shop.loyaltyProgramCount > 1 ? "s" : ""}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
      </div>
    </div>
  );
}
