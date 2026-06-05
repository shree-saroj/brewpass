"use client";
import {
  faEdit,
  faPlus,
  faStore,
  faStoreSlash,
  faTimes,
  faTrash,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useEffect, useMemo, useState } from "react";
import { useNotifications } from "@/components/ui/NotificationsProvider";

interface MenuItem {
  id: string;
  name: string;
  description: string | null;
  price: number;
  category: string;
  imageAssetId?: string | null;
  imageAsset?: {
    id: string;
    name: string;
    filePath: string;
  } | null;
  available: boolean;
}

interface MenuImageAsset {
  id: string;
  name: string;
  filePath: string;
}

const CATEGORIES = [
  "Coffee",
  "Tea",
  "Cold Drinks",
  "Food",
  "Snacks",
  "Desserts",
  "Specials",
  "Other",
];

const blank = {
  name: "",
  description: "",
  price: "",
  category: "Coffee",
  imageAssetId: "",
  available: true,
};

export default function MenuPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<MenuItem | null>(null);
  const [form, setForm] = useState(blank);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const { confirm, toast: notify } = useNotifications();
  const [activeCategory, setActiveCategory] = useState("All");
  const [menuImages, setMenuImages] = useState<MenuImageAsset[]>([]);
  const [imageSearch, setImageSearch] = useState("");

  // notifications via provider

  async function fetchItems() {
    const res = await fetch("/api/menu");
    const data = await res.json();
    if (data.success) setItems(data.data);
    setLoading(false);
  }

  async function fetchMenuImages() {
    try {
      const res = await fetch("/api/shops/me/menu-images");
      const data = await res.json();
      if (data.success) setMenuImages(data.data);
    } catch { }
  }

  useEffect(() => {
    fetchItems();
    fetchMenuImages();
  }, []);

  const filteredMenuImages = useMemo(() => {
    const q = imageSearch.trim().toLowerCase();
    if (!q) return menuImages;
    return menuImages.filter((img) => img.name.toLowerCase().includes(q));
  }, [menuImages, imageSearch]);

  const selectedMenuImage = useMemo(() => {
    if (!form.imageAssetId) return null;
    return menuImages.find((img) => img.id === form.imageAssetId) || null;
  }, [form.imageAssetId, menuImages]);

  function openAdd() {
    setEditing(null);
    setForm(blank);
    setError("");
    setShowForm(true);
  }
  function openEdit(item: MenuItem) {
    setEditing(item);
    setForm({
      name: item.name,
      description: item.description || "",
      price: String(item.price),
      category: item.category,
      imageAssetId: item.imageAssetId || item.imageAsset?.id || "",
      available: item.available,
    });
    setError("");
    setShowForm(true);
  }

  async function saveItem(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return setError("Name is required");
    if (!form.price || isNaN(Number(form.price)))
      return setError("Valid price is required");
    if (!form.imageAssetId) return setError("Please choose a menu image");
    setSaving(true);
    setError("");
    try {
      const body = {
        ...form,
        price: Number(form.price),
        imageAssetId: form.imageAssetId,
      };
      const res = await fetch(
        editing ? `/api/menu/${editing.id}` : "/api/menu",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        },
      );
      const data = await res.json();
      if (!data.success) {
        setError(data.error);
        return;
      }
      await fetchItems();
      setShowForm(false);
      notify(editing ? "✓ Item updated" : "✓ Item added", "success");
    } catch {
      setError("Failed to save");
    } finally {
      setSaving(false);
    }
  }

  async function toggleAvailable(item: MenuItem) {
    await fetch(`/api/menu/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ available: !item.available }),
    });
    await fetchItems();
  }

  async function deleteItem(item: MenuItem) {
    const ok = await confirm({ title: "Delete item", message: `Delete "${item.name}"?`, confirmText: "Delete", cancelText: "Cancel" });
    if (!ok) return;
    await fetch(`/api/menu/${item.id}`, { method: "DELETE" });
    await fetchItems();
    notify("Item deleted", "success");
  }

  const categories = [
    "All",
    ...Array.from(new Set(items.map((i) => i.category))),
  ];
  const filtered =
    activeCategory === "All"
      ? items
      : items.filter((i) => i.category === activeCategory);
  const grouped: Record<string, MenuItem[]> = {};
  for (const item of filtered) {
    if (!grouped[item.category]) grouped[item.category] = [];
    grouped[item.category].push(item);
  }

  return (
    <div className="max-w-[820px]">
      {/* Notifications handled by provider */}

      {/* Header - Ultra Compact */}
      <div className="flex justify-between items-center gap-3 mb-5">
        <div className="min-w-0">
          <h1 className="font-[Georgia,serif] text-xl sm:text-2xl font-bold text-[#1a1208] m-0 truncate">
            Menu
          </h1>
          <p className="text-[#888] text-xs mt-0.5 truncate">
            {items.length} items · visible on customer QR scan
          </p>
        </div>
        <button
          onClick={openAdd}
          className="bg-[#e8a24b] text-[#0e0a06] border-none rounded-lg px-4 py-2 text-sm font-semibold cursor-pointer hover:bg-[#d4912f] transition-colors shadow-sm shrink-0"
        >
          <FontAwesomeIcon icon={faPlus} className="mr-1" /> Add
        </button>
      </div>

      {/* Category Tabs - Horizontally Scrollable on Mobile */}
      {categories.length > 1 && (
        <div className="flex gap-2 overflow-x-auto mb-5 pb-1 -mx-1 px-1 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`shrink-0 px-4 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors border ${activeCategory === cat
                ? "bg-[#e8a24b] text-[#0e0a06] border-[#e8a24b]"
                : "bg-white text-[#666] border-[#e0dbd2] hover:bg-[#f8f5f0]"
                }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="py-12 text-center text-[#aaa] text-sm bg-white rounded-xl border border-[#ede8e0]">
          Loading menu…
        </div>
      ) : items.length === 0 ? (
        <div className="bg-[#faf8f5] border border-[#ede8e0] rounded-xl py-12 px-6 text-center">
          <div className="text-4xl mb-3">🍽</div>
          <h2 className="font-[Georgia,serif] text-lg text-[#1a1208] mb-1 font-bold">
            No menu items yet
          </h2>
          <p className="text-[#888] text-xs mb-5">
            Add your coffees, teas, and food items.
          </p>
          <button
            onClick={openAdd}
            className="bg-[#e8a24b] text-[#0e0a06] border-none rounded-lg px-5 py-2 text-sm font-semibold cursor-pointer hover:bg-[#d4912f] transition-colors"
          >
            Add first item
          </button>
        </div>
      ) : (
        Object.entries(grouped).map(([cat, catItems]) => (
          <div key={cat} className="mb-6 last:mb-0">
            {/* Category Header */}
            <div className="text-[11px] font-semibold text-[#aaa] uppercase tracking-widest mb-2 px-1">
              {cat}
            </div>

            <div className="flex flex-col gap-1.5">
              {catItems.map((item) => (
                <div
                  key={item.id}
                  className={`bg-white border border-[#ede8e0] rounded-xl px-3 py-2.5 flex items-center gap-3 shadow-sm transition-all duration-200 ${item.available
                    ? "opacity-100"
                    : "opacity-50 grayscale-[20%]"
                    }`}
                >
                  {/* Menu Image */}
                  <div className="w-10 h-10 rounded-lg bg-[#f8f5f0] flex items-center justify-center text-xl shrink-0 overflow-hidden">
                    {item.imageAsset?.filePath ? (
                      <img
                        src={item.imageAsset.filePath}
                        alt={item.imageAsset.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[10px] font-bold uppercase tracking-wide text-[#9a8d7e] bg-[#f1ece3]">
                        No Img
                      </div>
                    )}
                  </div>

                  {/* Info - Tight Grouping */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-sm text-[#1a1208] truncate">
                        {item.name}
                      </span>

                      {/* Price inline */}
                      <span className="text-xs font-bold text-[#1a1208] shrink-0">
                        NPR {item.price.toLocaleString()}
                      </span>

                      {!item.available && (
                        <span className="text-[9px] font-bold uppercase tracking-wider bg-red-50 text-red-500 border border-red-100 rounded px-1.5 py-px shrink-0">
                          Off
                        </span>
                      )}
                    </div>

                    {/* Description hidden on mobile */}
                    {item.description && (
                      <div className="text-[11px] text-[#999] mt-0.5 truncate hidden sm:block">
                        {item.description}
                      </div>
                    )}
                  </div>

                  {/* Actions - Pure Icon Buttons */}
                  <div className="flex items-center gap-1 bg-[#f8f5f0] p-1 rounded-lg shrink-0">
                    <button
                      onClick={() => toggleAvailable(item)}
                      title={
                        item.available ? "Mark unavailable" : "Mark available"
                      }
                      className="w-8 h-8 rounded-lg bg-white border-none text-[11px] text-[#888] cursor-pointer hover:bg-[#f0ece4] transition-colors flex items-center justify-center"
                    >
                      <FontAwesomeIcon
                        icon={item.available ? faStoreSlash : faStore}
                      />
                    </button>
                    <button
                      onClick={() => openEdit(item)}
                      title="Edit item"
                      className="w-8 h-8 rounded-lg bg-white border-none text-[11px] text-[#888] cursor-pointer hover:bg-[#f0ece4] transition-colors flex items-center justify-center"
                    >
                      <FontAwesomeIcon icon={faEdit} />
                    </button>
                    <button
                      onClick={() => deleteItem(item)}
                      title="Delete item"
                      className="w-8 h-8 rounded-lg bg-red-50 border-none text-[11px] text-red-400 cursor-pointer hover:bg-red-100 hover:text-red-600 transition-colors flex items-center justify-center"
                    >
                      <FontAwesomeIcon icon={faTrash} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}

      {/* Add/Edit Modal - Mobile Bottom Sheet */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center sm:p-4">
          <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full sm:max-w-[520px] max-h-[95vh] sm:max-h-[90vh] overflow-y-auto shadow-2xl border-t sm:border border-[#f0ece4] flex flex-col">
            {/* Header */}
            <div className="flex justify-between items-center p-4 border-b border-[#f0ece4] bg-white shrink-0 rounded-t-2xl sm:rounded-t-2xl">
              <h2 className="font-[Georgia,serif] text-base font-bold text-[#1a1208] m-0">
                {editing ? "Edit item" : "Add menu item"}
              </h2>
              <button
                onClick={() => setShowForm(false)}
                className="w-7 h-7 rounded-full bg-[#f8f5f0] border-none text-xs text-[#888] cursor-pointer hover:bg-[#f0ece4] transition-colors flex items-center justify-center"
              >
                <FontAwesomeIcon icon={faTimes} />
              </button>
            </div>

            <form
              onSubmit={saveItem}
              className="p-4 flex flex-col gap-4 flex-1"
            >
              {/* Uploaded Menu Images */}
              <div>
                <div className="flex items-center justify-between gap-3 mb-2">
                  <label className="block text-[12px] text-[#888] font-semibold uppercase tracking-wide">
                    Menu Image
                  </label>
                </div>
                {menuImages.length === 0 ? (
                  <div className="bg-[#faf8f5] rounded-lg border border-[#f0ece4] px-3 py-4 text-sm text-[#888]">
                    No uploaded menu images yet.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-2 bg-[#faf8f5] rounded-lg border border-[#f0ece4]">
                    <div className="flex flex-col min-h-[220px]">
                      <input
                        type="text"
                        value={imageSearch}
                        onChange={(e) => setImageSearch(e.target.value)}
                        placeholder="Search images..."
                        className="w-full border border-[#e0dbd2] rounded-lg px-3 py-2 text-sm text-[#1a1208] outline-none bg-white focus:border-[#e8a24b]"
                      />
                      <div className="mt-2 bg-white rounded-lg border border-[#f0ece4] max-h-[220px] overflow-y-auto">
                        {filteredMenuImages.length === 0 ? (
                          <div className="px-3 py-5 text-xs text-[#888] text-center">
                            No images found.
                          </div>
                        ) : (
                          filteredMenuImages.map((img) => {
                            const selected = form.imageAssetId === img.id;
                            return (
                              <button
                                key={img.id}
                                type="button"
                                onClick={() =>
                                  setForm((p) => ({ ...p, imageAssetId: img.id }))
                                }
                                className="w-full px-2.5 py-2 border-b border-[#f5f1ea] last:border-b-0 text-left flex items-center gap-2.5 transition-colors"
                                style={{
                                  background: selected ? "#fffbeb" : "transparent",
                                }}
                              >
                                <div className="w-8 h-8 rounded-md overflow-hidden bg-[#f8f5f0] shrink-0">
                                  <img
                                    src={img.filePath}
                                    alt={img.name}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div className="min-w-0">
                                  <div className="text-[12px] font-semibold text-[#1a1208] truncate">
                                    {img.name}
                                  </div>
                                  <div className="text-[10px] text-[#888] truncate">
                                    {img.filePath}
                                  </div>
                                </div>
                              </button>
                            );
                          })
                        )}
                      </div>
                    </div>

                    <div className="bg-white rounded-lg border border-[#f0ece4] min-h-[220px] overflow-hidden">
                      {selectedMenuImage ? (
                        <>
                          <div className="aspect-square bg-[#f8f5f0]">
                            <img
                              src={selectedMenuImage.filePath}
                              alt={selectedMenuImage.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="px-3 py-2.5 border-t border-[#f0ece4]">
                            <div className="text-[12px] font-bold text-[#1a1208] truncate">
                              {selectedMenuImage.name}
                            </div>
                            <div className="text-[10px] text-[#888] truncate mt-0.5">
                              {selectedMenuImage.filePath}
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="h-full min-h-[220px] flex items-center justify-center px-4 text-center text-[12px] text-[#888]">
                          Select an image from the left list to preview.
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="grid gap-3">
                <div>
                  <label className="block text-[12px] text-[#888] mb-1 font-semibold uppercase tracking-wide">
                    Item name <span className="text-red-400">*</span>
                  </label>
                  <input
                    className="w-full border border-[#e0dbd2] rounded-lg px-3 py-2.5 text-sm text-[#1a1208] outline-none bg-white focus:border-[#e8a24b] focus:ring-2 focus:ring-[rgba(232,162,75,0.15)] transition-all"
                    value={form.name}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, name: e.target.value }))
                    }
                    placeholder="Cappuccino"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[12px] text-[#888] mb-1 font-semibold uppercase tracking-wide">
                    Description{" "}
                    <span className="text-[#bbb] font-normal normal-case">
                      (opt)
                    </span>
                  </label>
                  <input
                    className="w-full border border-[#e0dbd2] rounded-lg px-3 py-2.5 text-sm text-[#1a1208] outline-none bg-white focus:border-[#e8a24b] focus:ring-2 focus:ring-[rgba(232,162,75,0.15)] transition-all"
                    value={form.description}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, description: e.target.value }))
                    }
                    placeholder="Rich espresso with steamed milk"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[12px] text-[#888] mb-1 font-semibold uppercase tracking-wide">
                      Price (NPR) <span className="text-red-400">*</span>
                    </label>
                    <input
                      className="w-full border border-[#e0dbd2] rounded-lg px-3 py-2.5 text-sm text-[#1a1208] outline-none bg-white focus:border-[#e8a24b] focus:ring-2 focus:ring-[rgba(232,162,75,0.15)] transition-all"
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.price}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, price: e.target.value }))
                      }
                      placeholder="250"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] text-[#888] mb-1 font-semibold uppercase tracking-wide">
                      Category
                    </label>
                    <select
                      className="w-full border border-[#e0dbd2] rounded-lg px-3 py-2.5 text-sm text-[#1a1208] outline-none bg-white focus:border-[#e8a24b] focus:ring-2 focus:ring-[rgba(232,162,75,0.15)] transition-all appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2212%22%20height%3D%2212%22%20viewBox%3D%220%200%2012%2012%22%3E%3Cpath%20fill%3D%22%23666%22%20d%3D%22M2%204l4%204%204-4%22%2F%3E%3C%2Fsvg%3E')] bg-no-repeat bg-[center_right_0.75rem]"
                      value={form.category}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, category: e.target.value }))
                      }
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 pt-1">
                  <input
                    type="checkbox"
                    id="avail"
                    checked={form.available}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, available: e.target.checked }))
                    }
                    className="w-4 h-4 rounded border-[#e0dbd2] text-[#e8a24b] focus:ring-[#e8a24b]"
                  />
                  <label
                    htmlFor="avail"
                    className="text-sm text-[#555] cursor-pointer select-none"
                  >
                    Available to order
                  </label>
                </div>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-[12px] text-red-600 font-medium flex items-center gap-2">
                  <FontAwesomeIcon
                    icon={faTimes}
                    className="text-red-400 text-[10px]"
                  />
                  {error}
                </div>
              )}

              {/* Footer - Sticky on mobile */}
              <div className="flex gap-2 pt-2 border-t border-[#f0ece4] -mx-4 -mb-4 px-4 py-3 bg-white sm:bg-transparent sm:border-0 sm:mx-0 sm:mb-0 sm:px-0 sm:pt-0 shrink-0">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-[#e8a24b] text-[#0e0a06] border-none rounded-lg py-2.5 text-sm font-bold cursor-pointer disabled:opacity-70 transition-all"
                >
                  {saving ? "Saving…" : editing ? "Update" : "Add item"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="bg-[#f8f5f0] border-none rounded-lg px-5 py-2.5 text-sm text-[#666] cursor-pointer hover:bg-[#f0ece4] transition-colors font-medium"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Utility to hide scrollbars on category tabs */}
      <style>{`
        .scrollbar-none::-webkit-scrollbar { display: none; }
        .scrollbar-none { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}
