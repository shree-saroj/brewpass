"use client";
import {
  faEye,
  faEyeSlash,
  faLightbulb,
  faLink,
  faPencil,
  faPlus,
  faTimes,
  faTrash,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useEffect, useState } from "react";
import { useNotifications } from "@/components/ui/NotificationsProvider";

interface Offer {
  id: string;
  title: string;
  description: string | null;
  emoji: string;
  validUntil: string | null;
  active: boolean;
}

const DEFAULT_EMOJIS = ["🎉", "🎊", "🔥", "⭐", "💥", "🎁", "🎯", "🍕", "🍜", "☕", "🍺", "🥂", "🍰", "❤️"];

export default function OffersPage() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    emoji: "🎉",
    link: "",
    validUntil: "",
  });
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [emojis, setEmojis] = useState<string[]>(DEFAULT_EMOJIS);
  const { confirm, toast } = useNotifications();

  async function fetchOffers() {
    const res = await fetch("/api/offers");
    const d = await res.json();
    if (d.success) setOffers(d.data);
    setLoading(false);
  }

  async function fetchEmojis() {
    try {
      const res = await fetch("/api/emojis");
      const data = await res.json();
      if (data.success && data.data.length > 0) {
        setEmojis(data.data.map((e: any) => e.character));
      }
    } catch { }
  }

  useEffect(() => {
    fetchOffers();
    fetchEmojis();
  }, []);

  async function saveOffer(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) return setError("Title required");
    setSaving(true);
    setError("");
    try {
      const url = editingId ? `/api/offers/${editingId}` : "/api/offers";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, validUntil: form.validUntil || null }),
      });
      const d = await res.json();
      if (!d.success) {
        setError(d.error);
        return;
      }
      await fetchOffers();
      setShowForm(false);
      setEditingId(null);
      setForm({
        title: "",
        description: "",
        emoji: "🎉",
        link: "",
        validUntil: "",
      });
      toast(editingId ? "✓ Offer updated" : "✓ Offer added", "success");
    } catch {
      setError("Failed to save");
    } finally {
      setSaving(false);
    }
  }

  function startEdit(offer: Offer) {
    setEditingId(offer.id);
    setForm({
      title: offer.title,
      description: offer.description || "",
      emoji: offer.emoji,
      link: (offer as any).link || "",
      validUntil: offer.validUntil
        ? new Date(offer.validUntil).toISOString().split("T")[0]
        : "",
    });
    setShowForm(true);
  }

  async function toggleOffer(offer: Offer) {
    await fetch(`/api/offers/${offer.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !offer.active }),
    });
    await fetchOffers();
  }

  async function deleteOffer(id: string) {
    const ok = await confirm({ title: "Delete offer", message: "Delete this offer?", confirmText: "Delete", cancelText: "Cancel" });
    if (!ok) return;
    await fetch(`/api/offers/${id}`, { method: "DELETE" });
    await fetchOffers();
    toast("Offer deleted", "success");
  }

  return (
    <div className="max-w-[720px]">
      {/* Notifications handled by provider */}

      {/* Header - Ultra Compact */}
      <div className="flex justify-between items-center gap-3 mb-5">
        <div className="min-w-0">
          <h1 className="font-[Georgia,serif] text-xl sm:text-2xl font-bold text-[#1a1208] m-0 truncate">
            Offers & Promos
          </h1>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="bg-[#e8a24b] text-[#0e0a06] border-none rounded-lg px-4 py-2 text-sm font-semibold cursor-pointer hover:bg-[#d4912f] transition-colors shadow-sm shrink-0"
        >
          <FontAwesomeIcon icon={faPlus} className="mr-1" /> Add
        </button>
      </div>

      {/* Explainer - Tiny inline strip */}
      <div className="bg-[#faf8f5] border border-[#f0ece4] rounded-lg px-3 py-2 mb-5 text-[11px] text-[#888] flex items-center gap-2 leading-tight">
        <FontAwesomeIcon
          icon={faLightbulb}
          className="text-amber-600 shrink-0"
        />
        <span>
          Active offers appear as banners when customers scan your QR code.
        </span>
      </div>

      {loading ? (
        <div className="py-12 text-center text-[#aaa] text-sm bg-white rounded-xl border border-[#ede8e0]">
          Loading…
        </div>
      ) : offers.length === 0 ? (
        <div className="bg-[#faf8f5] border border-[#ede8e0] rounded-xl py-12 px-6 text-center">
          <div className="text-4xl mb-3">🎉</div>
          <h2 className="font-[Georgia,serif] text-lg text-[#1a1208] mb-1 font-bold">
            No offers yet
          </h2>
          <p className="text-[#888] text-xs mb-5">
            Create special deals for coffee, food, or happy hour.
          </p>
          <button
            onClick={() => setShowForm(true)}
            className="bg-[#e8a24b] text-[#0e0a06] border-none rounded-lg px-5 py-2 text-sm font-semibold cursor-pointer hover:bg-[#d4912f] transition-colors"
          >
            Add first offer
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {offers.map((offer) => {
            const isExpired =
              offer.validUntil && new Date(offer.validUntil) < new Date();

            return (
              <div
                key={offer.id}
                className={`bg-white border border-[#ede8e0] rounded-xl px-3 py-2.5 flex items-center gap-3 shadow-sm transition-all duration-200 ${offer.active && !isExpired
                    ? "opacity-100"
                    : "opacity-50 grayscale-[20%]"
                  }`}
              >
                {/* Icon - Tiny */}
                <div className="w-10 h-10 rounded-lg bg-[#f8f5f0] flex items-center justify-center text-xl shrink-0">
                  {offer.emoji}
                </div>

                {/* Info - Strict Truncation & Meta-grouping */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className="font-semibold text-sm text-[#1a1208] truncate">
                      {offer.title}
                    </span>
                    {!offer.active && (
                      <span className="text-[9px] font-bold uppercase tracking-wider bg-gray-100 text-gray-500 rounded px-1.5 py-px shrink-0">
                        Hidden
                      </span>
                    )}
                    {isExpired && (
                      <span className="text-[9px] font-bold uppercase tracking-wider bg-red-50 text-red-500 border border-red-100 rounded px-1.5 py-px shrink-0">
                        Expired
                      </span>
                    )}
                    {(offer as any).link && (
                      <FontAwesomeIcon
                        icon={faLink}
                        className="text-[10px] text-[#D4A574]"
                        title={(offer as any).link}
                      />
                    )}
                  </div>

                  {/* Description hidden on mobile for compactness */}
                  {offer.description && (
                    <div className="text-[11px] text-[#999] mb-0.5 truncate hidden sm:block">
                      {offer.description}
                    </div>
                  )}

                  <div className="flex items-center gap-2 text-[11px] text-[#bbb] truncate">
                    {offer.validUntil && (
                      <span>
                        Until{" "}
                        {new Date(offer.validUntil).toLocaleDateString(
                          "en-US",
                          { month: "short", day: "numeric" },
                        )}
                      </span>
                    )}
                    {!offer.validUntil && <span>No expiry</span>}
                  </div>
                </div>

                {/* Actions - Pure Icon Buttons */}
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => toggleOffer(offer)}
                    title={
                      offer.active ? "Hide from customers" : "Show to customers"
                    }
                    className="w-8 h-8 rounded-lg bg-[#f8f5f0] border-none text-[11px] text-[#888] cursor-pointer hover:bg-[#f0ece4] transition-colors flex items-center justify-center"
                  >
                    <FontAwesomeIcon icon={offer.active ? faEye : faEyeSlash} />
                  </button>
                  <button
                    onClick={() => startEdit(offer)}
                    title="Edit offer"
                    className="w-8 h-8 rounded-lg bg-[#f8f5f0] border-none text-[11px] text-[#888] cursor-pointer hover:bg-[#f0ece4] transition-colors flex items-center justify-center"
                  >
                    <FontAwesomeIcon icon={faPencil} />
                  </button>
                  <button
                    onClick={() => deleteOffer(offer.id)}
                    title="Delete offer"
                    className="w-8 h-8 rounded-lg bg-red-50 border-none text-[11px] text-red-400 cursor-pointer hover:bg-red-100 hover:text-red-600 transition-colors flex items-center justify-center"
                  >
                    <FontAwesomeIcon icon={faTrash} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Offer Modal - Mobile Bottom Sheet */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center sm:p-4">
          <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full sm:max-w-[500px] max-h-[95vh] sm:max-h-[90vh] overflow-y-auto shadow-2xl border-t sm:border border-[#f0ece4] flex flex-col">
            {/* Header */}
            <div className="flex justify-between items-center p-4 border-b border-[#f0ece4] bg-white shrink-0 rounded-t-2xl sm:rounded-t-2xl">
              <h2 className="font-[Georgia,serif] text-base font-bold text-[#1a1208] m-0">
                {editingId ? "Edit offer" : "Add offer"}
              </h2>
              <button
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                  setForm({
                    title: "",
                    link: "",
                    description: "",
                    emoji: "🎉",
                    validUntil: "",
                  });
                }}
                className="w-7 h-7 rounded-full bg-[#f8f5f0] border-none text-xs text-[#888] cursor-pointer hover:bg-[#f0ece4] transition-colors flex items-center justify-center"
              >
                <FontAwesomeIcon icon={faTimes} />
              </button>
            </div>

            <form
              onSubmit={saveOffer}
              className="p-4 flex flex-col gap-4 flex-1"
            >
              {/* Emoji Picker - Tighter Grid */}
              <div>
                <label className="block text-[12px] text-[#888] mb-1.5 font-semibold uppercase tracking-wide">
                  Icon
                </label>
                <div className="flex flex-wrap gap-1 p-2 bg-[#faf8f5] rounded-lg border border-[#f0ece4] max-h-[100px] overflow-y-auto">
                  {emojis.map((e) => (
                    <button
                      key={e}
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, emoji: e }))}
                      className="text-base w-8 h-8 rounded-md border-2 cursor-pointer transition-all flex items-center justify-center"
                      style={{
                        borderColor:
                          form.emoji === e ? "#e8a24b" : "transparent",
                        background:
                          form.emoji === e ? "#fffbeb" : "transparent",
                      }}
                    >
                      {e}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-3">
                <div>
                  <label className="block text-[12px] text-[#888] mb-1 font-semibold uppercase tracking-wide">
                    Title <span className="text-red-400">*</span>
                  </label>
                  <input
                    className="w-full border border-[#e0dbd2] rounded-lg px-3 py-2.5 text-sm text-[#1a1208] outline-none bg-white focus:border-[#e8a24b] focus:ring-2 focus:ring-[rgba(232,162,75,0.15)] transition-all"
                    value={form.title}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, title: e.target.value }))
                    }
                    placeholder="Buy 1 Get 1 Coffee"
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
                    placeholder="Valid on weekdays only"
                  />
                </div>
                <div>
                  <label className="block text-[12px] text-[#888] mb-1 font-semibold uppercase tracking-wide">
                    Action Link{" "}
                    <span className="text-[#bbb] font-normal normal-case">
                      (opt)
                    </span>
                  </label>
                  <input
                    className="w-full border border-[#e0dbd2] rounded-lg px-3 py-2.5 text-sm text-[#1a1208] outline-none bg-white focus:border-[#e8a24b] focus:ring-2 focus:ring-[rgba(232,162,75,0.15)] transition-all"
                    value={form.link}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, link: e.target.value }))
                    }
                    placeholder="https://yourmenu.com or instagram post"
                  />
                </div>
                <div>
                  <label className="block text-[12px] text-[#888] mb-1 font-semibold uppercase tracking-wide">
                    Valid until{" "}
                    <span className="text-[#bbb] font-normal normal-case">
                      (opt)
                    </span>
                  </label>
                  <input
                    className="w-full border border-[#e0dbd2] rounded-lg px-3 py-2.5 text-sm text-[#1a1208] outline-none bg-white focus:border-[#e8a24b] focus:ring-2 focus:ring-[rgba(232,162,75,0.15)] transition-all"
                    type="date"
                    value={form.validUntil}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, validUntil: e.target.value }))
                    }
                  />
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
                  {saving
                    ? "Saving…"
                    : editingId
                      ? "Update offer"
                      : "Add offer"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingId(null);
                    setForm({
                      title: "",
                      description: "",
                      emoji: "🎉",
                      link: "",
                      validUntil: "",
                    });
                  }}
                  className="bg-[#f8f5f0] border-none rounded-lg px-5 py-2.5 text-sm text-[#666] cursor-pointer hover:bg-[#f0ece4] transition-colors font-medium"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
