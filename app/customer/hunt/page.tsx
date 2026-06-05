"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Search, MapPin, Compass, LocateFixed, Loader2, Target, Tag, Award, Wifi, PlusCircle, CheckCircle2, Navigation, X, ChevronDown, ChevronUp,
  UtensilsCrossed
} from "lucide-react";

interface Shop {
  id: string;
  name: string;
  address: string | null;
  phone: string | null;
  shopLogo: string | null;
  latitude: number | null;
  longitude: number | null;
  googleMaps: string | null;
  hasWifi: boolean;
  menuItemCount: number;
  loyaltyProgramCount: number;
  offerCount: number;
  distance: number | null;
  menuItems?: any[];
  loyaltyPrograms?: any[];
  offers?: any[];
  defaultStamp?: any;
}

export default function CustomerHuntPage() {
  const router = useRouter();
  const [shops, setShops] = useState<Shop[]>([]);
  const [walletShopIds, setWalletShopIds] = useState<Set<string>>(new Set());
  const [addingIds, setAddingIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [type, setType] = useState<"menu" | "offer" | "loyalty">("menu");
  const [query, setQuery] = useState("");
  const [userLat, setUserLat] = useState("");
  const [userLng, setUserLng] = useState("");
  const [address, setAddress] = useState("");
  const [radiusKm, setRadiusKm] = useState("5");
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState("");
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [drawerShop, setDrawerShop] = useState<Shop | null>(null);
  const [drawerTab, setDrawerTab] = useState<"menu" | "offer" | "loyalty">("menu");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchWallet = useCallback(async () => {
    try {
      const res = await fetch("/api/customer-auth/wallet", { credentials: "include" });
      const d = await res.json();
      if (d.success && Array.isArray(d.data)) {
        const ids = new Set<string>();
        d.data.forEach((e: any) => { if (e.shopId) ids.add(e.shopId); });
        setWalletShopIds(ids);
      }
    } catch { }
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
        setWalletShopIds((prev) => new Set(prev).add(shopId));
      }
    } catch { } finally {
      setAddingIds((prev) => {
        const next = new Set(prev);
        next.delete(shopId);
        return next;
      });
    }
  };

  const fetchShops = useCallback(async (
    t: string, q: string, lat: string, lng: string, rad: string, addr: string
  ) => {
    if ((!lat || !lng) && !addr) {
      setShops([]);
      return;
    }
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("type", t);
      if (t === "menu" && q) params.set("q", q);
      if (lat) params.set("lat", lat);
      if (lng) params.set("lng", lng);
      params.set("radius", rad);
      if (addr) params.set("address", addr);

      const res = await fetch(`/api/public/hunt?${params.toString()}`);
      const d = await res.json();
      if (d.success) setShops(d.data);
      else setShops([]);
    } catch {
      setShops([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWallet();
  }, [fetchWallet]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      const radMeters = (parseFloat(radiusKm || "5") * 1000).toString();
      fetchShops(type, query, userLat, userLng, radMeters, address);
    }, 500);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [type, query, userLat, userLng, radiusKm, address, fetchShops]);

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
        setLocError("Could not get your location.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  function clearAllFilters() {
    setType("menu");
    setQuery("");
    setUserLat("");
    setUserLng("");
    setLocError("");
    setAddress("");
    setRadiusKm("5");
  }

  const hasLocation = (userLat && userLng) || address;

  return (
    <div className="min-h-screen bg-black text-white pb-24">
      {/* Header */}
      <div className="bg-gradient-to-br from-[#4A3828] via-[#3A2818] to-[#2A1818] px-6 pt-8 pb-6 mb-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-[#D4A574]/10 rounded-full blur-3xl" />
        <div className="relative z-10 max-w-2xl mx-auto">
          <div className="flex items-center gap-3 mb-2">
            <MapPin className="w-8 h-8 text-[#D4A574]" />
            <h1 className="text-3xl font-bold">
              <span className="text-[#D4A574]">Nearby</span> Me
            </h1>
          </div>
          <p className="text-gray-400 text-sm">
            Find exactly what you're craving nearby.
          </p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6">
        {/* Type Selector */}
        <div className="flex gap-2 mb-4 bg-[#1A1A1A] p-1.5 rounded-2xl border border-[#2A2A2A]">
          {[
            { id: "menu", label: "Menu", icon: UtensilsCrossed },
            { id: "offer", label: "Offers", icon: Tag },
            { id: "loyalty", label: "Loyalty", icon: Award },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setType(t.id as any)}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all ${type === t.id
                ? "bg-[#4A3828] text-[#D4A574] shadow-lg"
                : "text-gray-400 hover:text-white"
                }`}
            >
              <t.icon className="w-4 h-4" />
              {t.label}
            </button>
          ))}
        </div>

        {/* Applied Filters / Filter Toggle */}
        <div className="flex flex-col gap-3 mb-6">
          <div className="flex items-center justify-between gap-4">
            <div className="flex-1 overflow-x-auto no-scrollbar py-1">
              <div className="flex items-center gap-2 whitespace-nowrap">
                {/* Active Category */}
                <div className="flex items-center gap-1.5 bg-[#4A3828]/40 text-[#D4A574] px-3 py-1.5 rounded-full border border-[#D4A574]/20 text-[10px] font-bold uppercase tracking-wider">
                  {type === "menu" ? <UtensilsCrossed className="w-3 h-3" /> : type === "offer" ? <Tag className="w-3 h-3" /> : <Award className="w-3 h-3" />}
                  {type}
                </div>

                {/* Active Radius */}
                <div className="flex items-center gap-1.5 bg-[#1A1A1A] text-gray-400 px-3 py-1.5 rounded-full border border-[#2A2A2A] text-[10px] font-bold uppercase tracking-wider">
                  <Navigation className="w-3 h-3" />
                  {radiusKm}km
                </div>

                {/* Active Search Term */}
                {query && (
                  <div className="flex items-center gap-1.5 bg-[#1A1A1A] text-gray-400 px-3 py-1.5 rounded-full border border-[#2A2A2A] text-[10px] font-bold uppercase tracking-wider">
                    <Search className="w-3 h-3" />
                    {query}
                  </div>
                )}

                {/* Active Location */}
                {(userLat || address) && (
                  <div className="flex items-center gap-1.5 bg-[#1A1A1A] text-gray-400 px-3 py-1.5 rounded-full border border-[#2A2A2A] text-[10px] font-bold uppercase tracking-wider">
                    <MapPin className="w-3 h-3" />
                    {address ? address : "GPS Location"}
                  </div>
                )}
              </div>
            </div>

            <button
              onClick={() => setFilterDrawerOpen(true)}
              className="flex items-center gap-2 bg-[#D4A574] hover:bg-[#E5B685] text-black px-4 py-2 rounded-xl text-sm font-bold transition-all active:scale-95 shadow-lg shadow-[#D4A574]/10"
            >
              <Search className="w-4 h-4" />
              Filters
            </button>
          </div>
        </div>

        {/* Results */}
        <div>
          <h2 className="text-lg mb-4 flex items-center gap-2">
            <Target className="w-5 h-5 text-[#D4A574]" />
            Results {shops.length > 0 && <span className="text-gray-500 text-sm">({shops.length})</span>}
          </h2>

          {!hasLocation ? (
            <div className="bg-[#1A1A1A] rounded-2xl p-8 text-center border border-[#2A2A2A]">
              <MapPin className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <h3 className="text-base text-gray-400">Please provide a location to search.</h3>
            </div>
          ) : loading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="w-8 h-8 animate-spin text-[#D4A574]" />
            </div>
          ) : shops.length === 0 ? (
            <div className="bg-[#1A1A1A] rounded-2xl p-8 text-center border border-[#2A2A2A]">
              <Target className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <h3 className="text-lg mb-2">No Match Found</h3>
              <p className="text-gray-400 text-sm">Try widening your search radius or using different terms.</p>
            </div>
          ) : (
            <div className="space-y-4">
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

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-lg font-medium leading-tight mb-1">{shop.name}</h3>
                      </div>

                      {/* Services Icons */}
                      <div className="flex flex-wrap items-center gap-3 mt-1.5 mb-3">
                        {shop.menuItemCount > 0 && (
                          <button
                            onClick={(e) => { e.stopPropagation(); setDrawerTab("menu"); setDrawerShop(shop); }}
                            className="flex items-center gap-1.5 text-gray-300 bg-gray-800/50 hover:bg-gray-700/50 px-2.5 py-1 rounded-md border border-gray-700/50 transition-colors" title="View Menu">
                            <UtensilsCrossed className="w-3.5 h-3.5 text-[#D4A574]" />
                            <span className="text-[10px] font-medium uppercase tracking-wider">Menu ({shop.menuItemCount})</span>
                          </button>
                        )}
                        {shop.offerCount > 0 && (
                          <button
                            onClick={(e) => { e.stopPropagation(); setDrawerTab("offer"); setDrawerShop(shop); }}
                            className="flex items-center gap-1.5 text-gray-300 bg-gray-800/50 hover:bg-gray-700/50 px-2.5 py-1 rounded-md border border-gray-700/50 transition-colors" title="View Offers">
                            <Tag className="w-3.5 h-3.5 text-orange-400" />
                            <span className="text-[10px] font-medium uppercase tracking-wider">Offers ({shop.offerCount})</span>
                          </button>
                        )}
                        {shop.loyaltyProgramCount > 0 && (
                          <button
                            onClick={(e) => { e.stopPropagation(); setDrawerTab("loyalty"); setDrawerShop(shop); }}
                            className="flex items-center gap-1.5 text-gray-300 bg-gray-800/50 hover:bg-gray-700/50 px-2.5 py-1 rounded-md border border-gray-700/50 transition-colors" title="View Loyalty Programs">
                            <Award className="w-3.5 h-3.5 text-yellow-400" />
                            <span className="text-[10px] font-medium uppercase tracking-wider">Loyalty ({shop.loyaltyProgramCount})</span>
                          </button>
                        )}
                        {shop.hasWifi && (
                          <div className="flex items-center gap-1 text-gray-400 bg-gray-800/50 px-2 py-0.5 rounded-md border border-gray-700/50" title="WiFi Available">
                            <Wifi className="w-3 h-3 text-blue-400" />
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        {shop.distance !== null && (
                          <span className="text-xs text-[#D4A574] font-medium mr-auto">
                            {(shop.distance / 1000).toFixed(1)}km away
                          </span>
                        )}

                        {shop.googleMaps && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              window.open(shop.googleMaps as string, '_blank');
                            }}
                            className="flex shrink-0 items-center gap-1.5 bg-green-500/10 hover:bg-green-500/20 text-green-400 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all border border-green-500/20 active:scale-95"
                          >
                            <MapPin className="w-3.5 h-3.5" />
                            Maps
                          </button>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            window.open(`https://www.google.com/maps/search/?api=1&query=${shop.latitude},${shop.longitude}`, '_blank');
                          }}
                          className="flex shrink-0 items-center gap-1.5 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all border border-blue-500/20 active:scale-95"
                        >
                          <Navigation className="w-3.5 h-3.5" />
                          Locate
                        </button>

                        {walletShopIds.has(shop.id) ? (
                          <div className="flex items-center gap-1.5 text-green-400 bg-green-400/10 px-3 py-1.5 rounded-lg border border-green-400/20 text-xs font-bold uppercase tracking-wider">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Added
                          </div>
                        ) : (
                          <button
                            onClick={(e) => { e.stopPropagation(); addToWallet(shop.id); }}
                            disabled={addingIds.has(shop.id)}
                            className="flex shrink-0 items-center gap-1.5 bg-[#D4A574] hover:bg-[#E5B685] text-black px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all disabled:opacity-50 active:scale-95"
                          >
                            {addingIds.has(shop.id) ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <PlusCircle className="w-3.5 h-3.5" />}
                            Add
                          </button>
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

      {/* Filter Drawer */}
      {filterDrawerOpen && (
        <div className="fixed inset-0 z-[60] flex flex-col justify-end">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md transition-opacity" onClick={() => setFilterDrawerOpen(false)} />
          <div className="relative bg-[#1A1A1A] border-t border-[#2A2A2A] rounded-t-3xl p-5 pb-8 max-h-[80vh] overflow-y-auto shadow-2xl shadow-[#D4A574]/5 animate-in slide-in-from-bottom duration-300">
            <div className="w-10 h-1 bg-[#2A2A2A] rounded-full mx-auto mb-4" />

            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-xl font-black text-white tracking-tight">Search Filters</h2>
              </div>
              <button onClick={() => setFilterDrawerOpen(false)} className="p-2 bg-[#2A2A2A] rounded-full text-gray-400 hover:text-white active:scale-90 transition-transform">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-5">
              {/* Category */}
              <div>
                <label className="block text-[9px] font-black text-gray-500 uppercase tracking-[0.2em] mb-2">I'm looking for</label>
                <div className="flex gap-1.5 bg-[#0A0A0A] p-1 rounded-xl border border-[#2A2A2A]">
                  {[
                    { id: "menu", label: "Menu", icon: UtensilsCrossed },
                    { id: "offer", label: "Offers", icon: Tag },
                    { id: "loyalty", label: "Loyalty", icon: Award },
                  ].map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setType(t.id as any)}
                      className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg transition-all ${type === t.id ? "bg-[#4A3828] text-[#D4A574]" : "text-gray-500"
                        }`}
                    >
                      <t.icon className="w-3.5 h-3.5" />
                      <span className="text-[10px] font-bold uppercase">{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Keyword */}
              {type === "menu" && (
                <div>
                  <label className="block text-[9px] font-black text-gray-500 uppercase tracking-[0.2em] mb-2">Specific Item</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Latte, Croissant, Momo..."
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      className="w-full bg-[#0A0A0A] border border-[#2A2A2A] focus:border-[#D4A574]/60 rounded-xl pl-9 pr-4 py-2.5 text-white text-sm focus:outline-none transition-all placeholder-gray-700"
                    />
                  </div>
                </div>
              )}

              {/* GPS Button */}
              <button
                onClick={detectLocation}
                disabled={locating}
                className={`w-full flex items-center justify-center gap-3 py-3 rounded-xl border transition-all active:scale-[0.98] ${locating
                  ? "bg-gray-800 border-gray-700 text-gray-500"
                  : "bg-[#4A3828]/30 border-[#D4A574]/30 text-[#D4A574]"
                  }`}
              >
                {locating ? <Loader2 className="w-4 h-4 animate-spin" /> : <LocateFixed className="w-4 h-4" />}
                <span className="text-[10px] font-black uppercase tracking-[0.15em]">
                  {locating ? "Detecting..." : "Detect My GPS Position"}
                </span>
              </button>

              {/* Coordinates & Radius Row */}
              <div className="space-y-2">
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Enter Neighborhood/Street"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full bg-[#0A0A0A] border border-[#2A2A2A] focus:border-[#D4A574]/60 rounded-xl pl-9 pr-4 py-2.5 text-white text-sm focus:outline-none transition-all placeholder-gray-700"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="relative flex-1">
                    <input
                      type="number"
                      step="any"
                      placeholder="Lat"
                      value={userLat}
                      onChange={(e) => setUserLat(e.target.value)}
                      className="w-full bg-[#0A0A0A] border border-[#2A2A2A] focus:border-[#D4A574]/60 rounded-xl px-2 py-2.5 text-white text-[10px] focus:outline-none transition-all placeholder-gray-700"
                    />
                  </div>
                  <div className="relative flex-1">
                    <input
                      type="number"
                      step="any"
                      placeholder="Lng"
                      value={userLng}
                      onChange={(e) => setUserLng(e.target.value)}
                      className="w-full bg-[#0A0A0A] border border-[#2A2A2A] focus:border-[#D4A574]/60 rounded-xl px-2 py-2.5 text-white text-[10px] focus:outline-none transition-all placeholder-gray-700"
                    />
                  </div>
                  <div className="relative flex-1">
                    <input
                      type="number"
                      step="any"
                      placeholder="Rad"
                      value={radiusKm}
                      onChange={(e) => setRadiusKm(e.target.value)}
                      className="w-full bg-[#0A0A0A] border border-[#2A2A2A] focus:border-[#D4A574]/60 rounded-xl px-2 py-2.5 text-white text-[10px] focus:outline-none transition-all placeholder-gray-700 font-bold"
                    />
                    <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[8px] text-gray-600 font-black">KM</span>
                  </div>
                </div>
                {locError && <p className="text-red-400 text-[9px] mt-1 font-bold tracking-tight">{locError}</p>}
              </div>

              {/* Footer Actions */}
              <div className="pt-2 flex gap-2">
                <button
                  onClick={() => setFilterDrawerOpen(false)}
                  className="flex-[2] bg-[#D4A574] hover:bg-[#E5B685] text-black rounded-xl py-3.5 text-xs font-black uppercase tracking-[0.15em] transition-all active:scale-[0.98] shadow-lg shadow-[#D4A574]/10"
                >
                  Apply Filters
                </button>
                <button
                  onClick={clearAllFilters}
                  className="flex-1 bg-white/5 hover:bg-white/10 text-gray-500 hover:text-white rounded-xl py-3.5 text-[9px] font-black uppercase tracking-[0.15em] transition-all active:scale-[0.98]"
                >
                  Reset
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Drawer */}
      {drawerShop && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={() => setDrawerShop(null)} />
          <div className="relative bg-[#1A1A1A] border-t border-[#2A2A2A] rounded-t-3xl p-6 pb-12 max-h-[80vh] overflow-y-auto animate-in slide-in-from-bottom duration-300">
            <div className="w-12 h-1.5 bg-[#2A2A2A] rounded-full mx-auto mb-6" />
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold truncate pr-4">{drawerShop.name}</h2>
              <button onClick={() => setDrawerShop(null)} className="p-2 bg-[#2A2A2A] rounded-full text-gray-400 hover:text-white flex-shrink-0">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex gap-2 mb-6 bg-[#0A0A0A] p-1.5 rounded-2xl border border-[#2A2A2A]">
              {[
                { id: "menu", label: "Menu", icon: UtensilsCrossed },
                { id: "offer", label: "Offers", icon: Tag },
                { id: "loyalty", label: "Loyalty", icon: Award },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setDrawerTab(t.id as any)}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-medium transition-all ${drawerTab === t.id
                    ? "bg-[#4A3828] text-[#D4A574] shadow-lg"
                    : "text-gray-400 hover:text-white"
                    }`}
                >
                  <t.icon className="w-4 h-4" />
                  {t.label}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              {drawerTab === "menu" && (!drawerShop.menuItems || drawerShop.menuItems.length === 0) && (
                <p className="text-gray-400 text-sm text-center py-4">No menu items found.</p>
              )}
              {drawerTab === "menu" && drawerShop.menuItems?.map(m => (
                <div key={m.id} className="bg-[#0A0A0A] p-4 rounded-xl border border-[#2A2A2A] flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl overflow-hidden bg-[#111] flex items-center justify-center shrink-0">
                      {m.imageAsset?.filePath ? (
                        <img src={m.imageAsset.filePath} alt={m.imageAsset.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[9px] font-black uppercase tracking-[0.15em] text-gray-500">
                          No Img
                        </div>
                      )}
                    </div>
                    <div>
                      <div className="font-medium">{m.name}</div>
                      {m.description && <div className="text-xs text-gray-400">{m.description}</div>}
                    </div>
                  </div>
                  <div className="text-[#D4A574] font-medium">${m.price.toFixed(2)}</div>
                </div>
              ))}

              {drawerTab === "offer" && (!drawerShop.offers || drawerShop.offers.length === 0) && (
                <p className="text-gray-400 text-sm text-center py-4">No active offers.</p>
              )}
              {drawerTab === "offer" && drawerShop.offers?.map(o => (
                <div key={o.id} className="bg-[#0A0A0A] p-4 rounded-xl border border-[#2A2A2A] flex items-center gap-3">
                  <div className="text-2xl">{o.emoji || "🎉"}</div>
                  <div>
                    <div className="font-medium text-orange-400">{o.title}</div>
                    {o.description && <div className="text-xs text-gray-400">{o.description}</div>}
                  </div>
                </div>
              ))}

              {drawerTab === "loyalty" && (
                <>
                  {drawerShop.defaultStamp && (
                    <div className="bg-gradient-to-br from-[#4A3828] to-[#2A1818] p-4 rounded-xl border border-[#D4A574]/30 flex items-center gap-4 shadow-lg">
                      <div className="text-3xl bg-[#1A1A1A] w-12 h-12 flex items-center justify-center rounded-full border border-[#D4A574]/20">{drawerShop.defaultStamp.logo}</div>
                      <div>
                        <div className="font-bold text-[#D4A574] mb-0.5">Default Stamp Card</div>
                        <div className="text-xs text-gray-300">Buy {drawerShop.defaultStamp.goal}, get {drawerShop.defaultStamp.reward}</div>
                      </div>
                    </div>
                  )}
                  {drawerShop.loyaltyPrograms?.map(p => (
                    <div key={p.id} className="bg-[#0A0A0A] p-4 rounded-xl border border-[#2A2A2A] flex items-center gap-4">
                      <div className="text-3xl bg-[#1A1A1A] w-12 h-12 flex items-center justify-center rounded-full border border-[#2A2A2A]">{p.stampLogo || "⭐"}</div>
                      <div>
                        <div className="font-medium mb-0.5" style={{ color: p.themeColor || "#D4A574" }}>{p.name}</div>
                        <div className="text-xs text-gray-400">Buy {p.stampGoal}, get {p.reward}</div>
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
