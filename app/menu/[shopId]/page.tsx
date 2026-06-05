"use client";
import { useState, useEffect, use, Suspense, useMemo } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { ArrowLeft, Utensils, MapPin, Search } from "lucide-react";

interface MenuItem {
  id: string;
  name: string;
  description: string | null;
  price: number;
  category: string;
  imageAsset?: {
    id: string;
    name: string;
    filePath: string;
  } | null;
}

interface MenuData {
  shop: {
    id: string;
    name: string;
    address: string | null;
    themeColor: string | null;
    shopLogo: string | null;
    stampLogo: string | null;
  };
  categories: Record<string, MenuItem[]>;
  totalItems: number;
}

function MenuContent({ shopId }: { shopId: string }) {
  const searchParams = useSearchParams();
  const type = searchParams.get("type") || "table";
  const router = useRouter();

  const [menuData, setMenuData] = useState<MenuData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeCategory, setActiveCategory] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetch(`/api/public/menu?shopId=${shopId}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.success) {
          setMenuData(d.data);
          const cats = Object.keys(d.data.categories);
          if (cats.length > 0) setActiveCategory(cats[0]);
        } else {
          setError("Menu not available");
        }
        setLoading(false);
      })
      .catch(() => {
        setError("Failed to load menu");
        setLoading(false);
      });
  }, [shopId]);

  const allItems = useMemo(() => {
    if (!menuData) return [];
    return Object.values(menuData.categories).flat();
  }, [menuData]);

  const filteredItems = useMemo(() => {
    if (!searchQuery.trim()) {
      return menuData?.categories[activeCategory] || [];
    }
    const q = searchQuery.toLowerCase();
    return allItems.filter((item) =>
      item.name.toLowerCase().includes(q) ||
      (item.description && item.description.toLowerCase().includes(q))
    );
  }, [searchQuery, activeCategory, menuData, allItems]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center font-sans">
        <div className="animate-spin w-12 h-12 border-4 border-[#D4A574]/20 border-t-[#D4A574] rounded-full" />
      </div>
    );
  }

  const activeTheme = menuData?.shop?.themeColor || "#D4A574";

  if (error || !menuData) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center p-8 text-center font-sans">
        <div className="max-w-xs w-full animate-in fade-in slide-in-from-bottom-4">
          <div className="w-20 h-20 bg-white/5 rounded-[1.8rem] flex items-center justify-center mx-auto mb-6 border border-white/5 shadow-2xl">
            <Utensils className="w-10 h-10 text-gray-500" />
          </div>
          <h2 className="text-xl font-black text-white mb-2 tracking-tight">
            Menu Unavailable
          </h2>
          <p className="text-gray-500 text-sm mb-8 leading-relaxed">
            This café hasn&apos;t set up their digital menu yet.
          </p>
          <button
            onClick={() => router.push(`/hub/${shopId}?type=${type}`)}
            className="w-full py-5 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 rounded-[1.8rem] text-white font-black uppercase tracking-[0.2em] text-[11px] transition-all flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Hub
          </button>
        </div>
      </div>
    );
  }

  const categories = Object.keys(menuData.categories);

  return (
    <div className="min-h-screen bg-[#050505] text-[#f0e6d2] selection:bg-[#D4A574]/30 font-sans pb-24 overflow-x-hidden">
      {/* RICH BACKGROUND GRADIENT */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div
          className="absolute -top-[20%] -right-[10%] w-[70%] h-[70%] rounded-full opacity-[0.05] blur-[120px]"
          style={{ background: activeTheme }}
        />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/dark-matter.png')] opacity-[0.03] pointer-events-none" />
      </div>

      <div className="relative z-10 max-w-md mx-auto pt-6">
        {/* HEADER SECTION */}
        <header className="px-6 pb-6 animate-in fade-in slide-in-from-top-4 duration-700">
          <button
            onClick={() => router.push(`/hub/${shopId}?type=${type}`)}
            className="inline-flex items-center gap-2 text-gray-500 hover:text-white text-[10px] font-black uppercase tracking-[0.3em] transition-colors mb-6"
          >
            <ArrowLeft className="w-3 h-3" />
            Back to Hub
          </button>

          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-[1.2rem] overflow-hidden bg-[#111] shadow-inner border border-white/10 shrink-0">
              {menuData.shop.shopLogo ? (
                <img
                  src={menuData.shop.shopLogo}
                  alt={menuData.shop.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div
                  className="w-full h-full flex items-center justify-center text-2xl shadow-inner"
                  style={{
                    background: `linear-gradient(145deg, ${activeTheme}30, ${activeTheme}10)`,
                  }}
                >
                  {menuData.shop.stampLogo || "☕"}
                </div>
              )}
            </div>
            <div>
              <h1 className="text-2xl font-black text-white tracking-tight drop-shadow-sm mb-1 line-clamp-1">
                {menuData.shop.name}
              </h1>
              {menuData.shop.address && (
                <div className="flex items-center gap-1.5 text-gray-500">
                  <MapPin className="w-3 h-3 shrink-0" />
                  <p className="text-[11px] font-medium truncate max-w-[200px]">
                    {menuData.shop.address}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Menu Stats & Search */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div
                className="px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-[0.2em] border flex items-center gap-1.5"
                style={{
                  background: `linear-gradient(145deg, ${activeTheme}15, ${activeTheme}08)`,
                  color: activeTheme,
                  borderColor: `${activeTheme}30`,
                }}
              >
                <Utensils className="w-3 h-3" />
                Digital Menu
              </div>
              <div className="px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-[0.2em] border border-white/10 bg-white/5 text-gray-400">
                {menuData.totalItems} Items
              </div>
            </div>

            {/* SEARCH & FILTER */}
            <div className="flex items-center gap-2">
              <div className="relative group flex-1">
                <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-gray-500 group-focus-within:text-white transition-colors">
                  <Search className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  placeholder="Search menu..."
                  className="w-full bg-white/5 border border-white/5 focus:border-white/10 rounded-[1.2rem] py-3.5 pl-11 pr-4 text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-white/5 transition-all text-[13px] font-medium"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="relative shrink-0">
                <select
                  value={activeCategory}
                  onChange={(e) => setActiveCategory(e.target.value)}
                  className="bg-white/5 border border-white/5 focus:border-white/10 rounded-[1.2rem] py-3.5 pl-4 pr-10 text-white focus:outline-none focus:ring-2 focus:ring-white/5 transition-all text-[13px] font-medium appearance-none max-w-[140px] truncate"
                >
                  <option value="" className="bg-[#111] text-white">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat} className="bg-[#111] text-white">
                      {cat}
                    </option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-gray-500">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* CATEGORY TABS (Sticky) */}
        {categories.length > 1 && !searchQuery.trim() && (
          <div className="sticky top-0 z-20 bg-[#050505]/80 backdrop-blur-xl border-y border-white/5 px-2 py-3 mb-6">
            <div className="flex overflow-x-auto gap-2 px-4 no-scrollbar">
              <button
                onClick={() => setActiveCategory("")}
                className={`px-4 py-2.5 rounded-2xl text-[11px] font-black uppercase tracking-widest whitespace-nowrap transition-all flex-shrink-0 border ${activeCategory === ""
                  ? "text-black shadow-lg shadow-black/20"
                  : "bg-white/5 text-gray-500 border-white/5 hover:bg-white/10"
                  }`}
                style={
                  activeCategory === ""
                    ? {
                      background: activeTheme,
                      borderColor: activeTheme,
                    }
                    : {}
                }
              >
                All
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2.5 rounded-2xl text-[11px] font-black uppercase tracking-widest whitespace-nowrap transition-all flex-shrink-0 border ${activeCategory === cat
                    ? "text-black shadow-lg shadow-black/20"
                    : "bg-white/5 text-gray-500 border-white/5 hover:bg-white/10"
                    }`}
                  style={
                    activeCategory === cat
                      ? {
                        background: activeTheme,
                        borderColor: activeTheme,
                      }
                      : {}
                  }
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* MENU ITEMS */}
        <main className="px-6 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100">
          {searchQuery.trim() && (
            <div className="mb-4 text-xs font-bold text-gray-500 uppercase tracking-widest">
              Search Results
            </div>
          )}
          <div className="space-y-6">
            {activeCategory === "" && !searchQuery.trim() ? (
              // GROUPED VIEW FOR "ALL CATEGORIES"
              categories.map((cat) => (
                <div key={cat} className="space-y-3">
                  <h2 className="text-white font-black text-lg tracking-tight pl-2">
                    {cat}
                  </h2>
                  {menuData.categories[cat].map((item) => (
                    <div
                      key={item.id}
                      className="group bg-[#111]/60 backdrop-blur-md rounded-[1.5rem] border border-white/5 p-3 flex gap-3 transition-all hover:bg-white/5 hover:border-white/10 relative"
                    >
                      <div
                        className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl shrink-0 shadow-inner"
                        style={{
                          background: `linear-gradient(145deg, ${activeTheme}15, ${activeTheme}05)`,
                          border: `1px solid ${activeTheme}20`,
                        }}
                      >
                        {item.imageAsset?.filePath ? (
                          <img
                            src={item.imageAsset.filePath}
                            alt={item.imageAsset.name}
                            className="w-full h-full object-cover rounded-xl"
                          />
                        ) : (
                          <div className="w-full h-full rounded-xl bg-white/5 text-[9px] font-black uppercase tracking-[0.18em] text-gray-500 flex items-center justify-center">
                            No Img
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-center pr-16">
                        <h3 className="text-[14px] font-bold text-white tracking-tight mb-0.5 truncate group-hover:text-white transition-colors">
                          {item.name}
                        </h3>
                        {item.description && (
                          <p className="text-gray-500 text-[10px] leading-snug line-clamp-2 font-medium">
                            {item.description}
                          </p>
                        )}
                      </div>
                      <div
                        className="absolute top-3.5 right-4 text-[12px] font-black tracking-tight"
                        style={{ color: activeTheme }}
                      >
                        NPR {item.price.toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              ))
            ) : (
              // FLAT VIEW FOR SEARCH OR SINGLE CATEGORY
              <div className="space-y-3">
                {filteredItems.map((item) => (
                  <div
                    key={item.id}
                    className="group bg-[#111]/60 backdrop-blur-md rounded-[1.5rem] border border-white/5 p-3 flex gap-3 transition-all hover:bg-white/5 hover:border-white/10 relative"
                  >
                    <div
                      className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl shrink-0 shadow-inner"
                      style={{
                        background: `linear-gradient(145deg, ${activeTheme}15, ${activeTheme}05)`,
                        border: `1px solid ${activeTheme}20`,
                      }}
                    >
                      {item.imageAsset?.filePath ? (
                        <img
                          src={item.imageAsset.filePath}
                          alt={item.imageAsset.name}
                          className="w-full h-full object-cover rounded-xl"
                        />
                      ) : (
                        <div className="w-full h-full rounded-xl bg-white/5 text-[9px] font-black uppercase tracking-[0.18em] text-gray-500 flex items-center justify-center">
                          No Img
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-center pr-16">
                      <h3 className="text-[14px] font-bold text-white tracking-tight mb-0.5 truncate group-hover:text-white transition-colors">
                        {item.name}
                      </h3>
                      {item.description && (
                        <p className="text-gray-500 text-[10px] leading-snug line-clamp-2 font-medium">
                          {item.description}
                        </p>
                      )}
                    </div>
                    <div
                      className="absolute top-3.5 right-4 text-[12px] font-black tracking-tight"
                      style={{ color: activeTheme }}
                    >
                      NPR {item.price.toLocaleString()}
                    </div>
                  </div>
                ))}
                {filteredItems.length === 0 && (
                  <div className="text-center py-12">
                    <div className="text-4xl mb-4 opacity-50">🍽</div>
                    <h3 className="text-lg font-bold text-white mb-2">
                      No items found
                    </h3>
                    <p className="text-gray-500 text-sm">
                      {searchQuery.trim()
                        ? "Try searching for something else."
                        : "This category is currently empty."}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </main>

        <footer className="mt-20 text-center opacity-30 pb-10">
          <p className="text-[9px] font-black uppercase tracking-[0.5em] text-white">
            Powered by BrewPass
          </p>
        </footer>
      </div>
    </div>
  );
}

export default function MenuPage({
  params,
}: {
  params: Promise<{ shopId: string }>;
}) {
  const resolvedParams = use(params);
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#050505] flex items-center justify-center">
          <div className="animate-spin w-8 h-8 border-4 border-white/20 border-t-white rounded-full" />
        </div>
      }
    >
      <MenuContent shopId={resolvedParams.shopId} />
    </Suspense>
  );
}
