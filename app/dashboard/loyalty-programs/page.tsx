"use client";
import {
  faBoxOpen,
  faBullseye,
  faClock,
  faEdit,
  faLightbulb,
  faMugHot,
  faPause,
  faPlay,
  faPlus,
  faTimes,
  faTrash,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useEffect, useState } from "react";
import { useNotifications } from "@/components/ui/NotificationsProvider";

interface LoyaltyProgram {
  id: string;
  name: string;
  description: string | null;
  stampGoal: number;
  reward: string;
  stampLogo: string | null;
  themeColor: string | null;
  active: boolean;
  sortOrder: number;
  _count: { stamps: number; stampRequests: number };
}

const THEME_COLORS = [
  "#e8a24b",
  "#e05454",
  "#3b82f6",
  "#10b981",
  "#8b5cf6",
  "#ec4899",
  "#f97316",
  "#06b6d4",
  "#84cc16",
  "#6366f1",
];
const DEFAULT_EMOJIS = ["☕", "🍵", "🧋", "⭐", "❤️", "🌟", "🎯", "💎", "🏆", "🎨", "🔥", "✨", "🍕", "🍔", "🍺", "🎉", "🎁"];

const blank = {
  name: "",
  description: "",
  stampGoal: 7,
  reward: "",
  stampLogo: "☕",
  themeColor: "#e8a24b",
};

export default function LoyaltyProgramsPage() {
  const [shop, setShop] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<"default" | "additional">("default");
  const [programs, setPrograms] = useState<LoyaltyProgram[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showDefaultForm, setShowDefaultForm] = useState(false);
  const [editing, setEditing] = useState<LoyaltyProgram | null>(null);
  const [form, setForm] = useState(blank);
  const [defaultForm, setDefaultForm] = useState({
    stampGoal: 7,
    reward: "",
    stampLogo: "☕",
    themeColor: "#e8a24b",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const { confirm, toast } = useNotifications();
  const [emojis, setEmojis] = useState<string[]>(DEFAULT_EMOJIS);

  async function fetchPrograms() {
    const [pRes, sRes] = await Promise.all([
      fetch("/api/loyalty-programs"),
      fetch("/api/shops/me")
    ]);
    const pD = await pRes.json();
    const sD = await sRes.json();

    if (pD.success) setPrograms(pD.data);
    if (sD.success) {
      setShop(sD.data);
      setDefaultForm({
        stampGoal: sD.data.stampGoal,
        reward: sD.data.reward,
        stampLogo: sD.data.stampLogo || "☕",
        themeColor: sD.data.themeColor || "#e8a24b",
      });
    }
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
    fetchPrograms();
    fetchEmojis();
  }, []);

  function openAdd() {
    setEditing(null);
    setForm(blank);
    setError("");
    setShowForm(true);
  }
  function openEdit(p: LoyaltyProgram) {
    setEditing(p);
    setForm({
      name: p.name,
      description: p.description || "",
      stampGoal: p.stampGoal,
      reward: p.reward,
      stampLogo: p.stampLogo || "☕",
      themeColor: p.themeColor || "#e8a24b",
    });
    setError("");
    setShowForm(true);
  }

  async function saveProgram(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return setError("Program name required");
    if (!form.reward.trim()) return setError("Reward description required");
    if (!form.stampGoal || form.stampGoal < 1)
      return setError("Stamp goal must be at least 1");
    setSaving(true);
    setError("");
    try {
      const res = await fetch(
        editing
          ? `/api/loyalty-programs/${editing.id}`
          : "/api/loyalty-programs",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...form, stampGoal: Number(form.stampGoal) }),
        },
      );
      const d = await res.json();
      if (!d.success) {
        setError(d.error);
        return;
      }
      await fetchPrograms();
      setShowForm(false);
      toast(editing ? "✓ Loyalty card updated" : "✓ Loyalty card created", "success");
    } catch {
      setError("Failed to save");
    } finally {
      setSaving(false);
    }
  }

  async function saveDefaultLoyalty(e: React.FormEvent) {
    e.preventDefault();
    if (!defaultForm.reward.trim()) return setError("Reward description required");
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/shops/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...defaultForm,
          stampGoal: Number(defaultForm.stampGoal),
        }),
      });
      const d = await res.json();
      if (!d.success) {
        setError(d.error);
        return;
      }
      await fetchPrograms();
      setShowDefaultForm(true);
      toast("✓ Default loyalty updated", "success");
    } catch {
      setError("Failed to save");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(p: LoyaltyProgram) {
    await fetch(`/api/loyalty-programs/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !p.active }),
    });
    await fetchPrograms();
  }

  async function deleteProgram(p: LoyaltyProgram) {
    const ok = await confirm({ title: "Delete loyalty program", message: `Delete "${p.name}"?`, confirmText: "Delete", cancelText: "Cancel" });
    if (!ok) return;
    const res = await fetch(`/api/loyalty-programs/${p.id}`, {
      method: "DELETE",
    });
    const d = await res.json();
    await fetchPrograms();
    toast(
      d.data?.deactivated
        ? "⚠ Program deactivated (has existing stamps)"
        : "🗑 Program deleted",
      d.data?.deactivated ? "info" : "success",
    );
  }

  return (
    <div className="max-w-[760px]">
      {/* Notifications handled by provider */}

      {/* Header - Ultra Compact */}
      <div className="flex justify-between items-center gap-3 mb-5">
        <div className="min-w-0">
          <h1 className="font-[Georgia,serif] text-xl sm:text-2xl font-bold text-[#1a1208] m-0 truncate">
            Loyalty
          </h1>
        </div>
        <button
          onClick={openAdd}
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
          Customers see active loyalty cards on your QR page and pick which card to
          stamp.
        </span>
      </div>

      {/* Tabs - Above Listing Area */}
      <div className="flex items-center gap-1 bg-[#faf8f5] p-1 rounded-xl border border-[#ede8e0] w-fit mb-4">
        <button
          onClick={() => setActiveTab("default")}
          className={`px-6 py-1.5 rounded-lg text-xs font-bold transition-all border-none outline-none cursor-pointer ${activeTab === "default"
              ? "bg-[#e8a24b] text-[#0e0a06] shadow-sm"
              : "bg-transparent text-[#999] hover:text-[#666]"
            }`}
        >
          Default
        </button>
        <button
          onClick={() => setActiveTab("additional")}
          className={`px-6 py-1.5 rounded-lg text-xs font-bold transition-all border-none outline-none cursor-pointer ${activeTab === "additional"
              ? "bg-[#e8a24b] text-[#0e0a06] shadow-sm"
              : "bg-transparent text-[#999] hover:text-[#666]"
            }`}
        >
          Additional
        </button>
      </div>

      {loading ? (
        <div className="py-12 text-center text-[#aaa] text-sm bg-white rounded-xl border border-[#ede8e0]">
          Loading…
        </div>
      ) : (
        <div className="bg-white border border-[#ede8e0] rounded-xl overflow-hidden shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#faf8f5] border-b border-[#ede8e0]">
                <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-[#999] w-[60px]">Icon</th>
                <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-[#999]">Program</th>
                <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-[#999] text-center w-[80px]">Goal</th>
                <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-[#999]">Reward</th>
                {activeTab === "additional" && (
                  <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-[#999] text-center w-[80px]">Status</th>
                )}
                <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-[#999] text-right w-[120px]">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ede8e0]">
              {activeTab === "default" ? (
                shop && (
                  <tr className="hover:bg-[#faf8f5]/50 transition-colors">
                    <td className="px-4 py-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                        style={{
                          background: `${shop.themeColor || "#e8a24b"}15`,
                          border: `1px solid ${shop.themeColor || "#e8a24b"}30`,
                        }}
                      >
                        {shop.stampLogo || "☕"}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-sm text-[#1a1208]">Default Loyalty</div>
                      <div className="text-[11px] text-[#999]">{shop.name}</div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="font-bold text-sm text-[#1a1208]">{shop.stampGoal}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-sm text-[#1a1208] font-medium">{shop.reward}</div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => setShowDefaultForm(true)}
                        className="w-8 h-8 rounded-lg bg-[#f8f5f0] border-none text-[#888] cursor-pointer hover:bg-[#f0ece4] transition-colors"
                      >
                        <FontAwesomeIcon icon={faEdit} />
                      </button>
                    </td>
                  </tr>
                )
              ) : programs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-[#999] text-sm">
                    No additional loyalty cards found.
                  </td>
                </tr>
              ) : (
                programs.map((p) => (
                  <tr key={p.id} className={`hover:bg-[#faf8f5]/50 transition-colors ${!p.active ? 'opacity-60' : ''}`}>
                    <td className="px-4 py-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                        style={{
                          background: `${p.themeColor || "#e8a24b"}15`,
                          border: `1px solid ${p.themeColor || "#e8a24b"}30`,
                        }}
                      >
                        {p.stampLogo || "☕"}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-sm text-[#1a1208]">{p.name}</div>
                      {p.description && <div className="text-[11px] text-[#999] truncate max-w-[150px]">{p.description}</div>}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="font-bold text-sm text-[#1a1208]">{p.stampGoal}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-sm text-[#1a1208] font-medium">{p.reward}</div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${p.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {p.active ? 'Active' : 'Paused'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => toggleActive(p)}
                          className="w-8 h-8 rounded-lg bg-[#f8f5f0] border-none text-[#888] cursor-pointer hover:bg-[#f0ece4] transition-colors"
                        >
                          <FontAwesomeIcon icon={p.active ? faPause : faPlay} />
                        </button>
                        <button
                          onClick={() => openEdit(p)}
                          className="w-8 h-8 rounded-lg bg-[#f8f5f0] border-none text-[#888] cursor-pointer hover:bg-[#f0ece4] transition-colors"
                        >
                          <FontAwesomeIcon icon={faEdit} />
                        </button>
                        <button
                          onClick={() => deleteProgram(p)}
                          className="w-8 h-8 rounded-lg bg-red-50 border-none text-red-400 cursor-pointer hover:bg-red-100 hover:text-red-600 transition-colors"
                        >
                          <FontAwesomeIcon icon={faTrash} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit Modal - Compact Form */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center sm:p-4">
          <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full sm:max-w-[520px] max-h-[95vh] sm:max-h-[90vh] overflow-y-auto shadow-2xl border-t sm:border border-[#f0ece4] flex flex-col">
            {/* Header - Sticky */}
            <div className="flex justify-between items-center p-4 border-b border-[#f0ece4] bg-white shrink-0 rounded-t-2xl sm:rounded-t-2xl">
              <h2 className="font-[Georgia,serif] text-base font-bold text-[#1a1208] m-0">
                {editing ? "Edit loyalty card" : "New loyalty card"}
              </h2>
              <button
                onClick={() => setShowForm(false)}
                className="w-7 h-7 rounded-full bg-[#f8f5f0] border-none text-xs text-[#888] cursor-pointer hover:bg-[#f0ece4] transition-colors flex items-center justify-center"
              >
                <FontAwesomeIcon icon={faTimes} />
              </button>
            </div>

            <form
              onSubmit={saveProgram}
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
                      onClick={() => setForm((p) => ({ ...p, stampLogo: e }))}
                      className="text-base w-8 h-8 rounded-md border-2 cursor-pointer transition-all flex items-center justify-center"
                      style={{
                        borderColor:
                          form.stampLogo === e
                            ? form.themeColor || "#e8a24b"
                            : "transparent",
                        background:
                          form.stampLogo === e
                            ? `${form.themeColor || "#e8a24b"}15`
                            : "transparent",
                      }}
                    >
                      {e}
                    </button>
                  ))}
                </div>
              </div>

              {/* Color Picker */}
              <div>
                <label className="block text-[12px] text-[#888] mb-1.5 font-semibold uppercase tracking-wide">
                  Color
                </label>
                <div className="flex gap-2 flex-wrap items-center">
                  {THEME_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, themeColor: c }))}
                      className="w-7 h-7 rounded-full cursor-pointer transition-all hover:scale-110"
                      style={{
                        background: c,
                        border: `2px solid ${form.themeColor === c ? "#fff" : "transparent"}`,
                        outline:
                          form.themeColor === c ? `2px solid ${c}` : "none",
                        outlineOffset: 1,
                      }}
                    />
                  ))}
                  <input
                    type="color"
                    value={form.themeColor}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, themeColor: e.target.value }))
                    }
                    className="w-7 h-7 rounded-full border-2 border-dashed border-[#ccc] cursor-pointer p-0.5 bg-transparent"
                  />
                </div>
              </div>

              {/* Inputs - Reduced Padding */}
              <div className="grid gap-3">
                <div>
                  <label className="block text-[12px] text-[#888] mb-1 font-semibold uppercase tracking-wide">
                    Name <span className="text-red-400">*</span>
                  </label>
                  <input
                    className="w-full border border-[#e0dbd2] rounded-lg px-3 py-2.5 text-sm text-[#1a1208] outline-none bg-white focus:border-[#e8a24b] focus:ring-2 focus:ring-[rgba(232,162,75,0.15)] transition-all"
                    value={form.name}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, name: e.target.value }))
                    }
                    placeholder="e.g. Coffee Card"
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
                  <textarea
                    className="w-full border border-[#e0dbd2] rounded-lg px-3 py-2.5 text-sm text-[#1a1208] outline-none bg-white focus:border-[#e8a24b] focus:ring-2 focus:ring-[rgba(232,162,75,0.15)] transition-all resize-none h-16 leading-snug"
                    value={form.description}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, description: e.target.value }))
                    }
                    placeholder="Shown to customer"
                  />
                </div>
                <div className="grid md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[12px] text-[#888] mb-1 font-semibold uppercase tracking-wide">
                      Stamps <span className="text-red-400">*</span>
                    </label>
                    <input
                      className="w-full border border-[#e0dbd2] rounded-lg px-3 py-2.5 text-sm text-[#1a1208] outline-none bg-white focus:border-[#e8a24b] focus:ring-2 focus:ring-[rgba(232,162,75,0.15)] transition-all"
                      type="number"
                      min={1}
                      max={50}
                      value={form.stampGoal}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          stampGoal: Number(e.target.value),
                        }))
                      }
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] text-[#888] mb-1 font-semibold uppercase tracking-wide">
                      Reward <span className="text-red-400">*</span>
                    </label>
                    <input
                      className="w-full border border-[#e0dbd2] rounded-lg px-3 py-2.5 text-sm text-[#1a1208] outline-none bg-white focus:border-[#e8a24b] focus:ring-2 focus:ring-[rgba(232,162,75,0.15)] transition-all"
                      value={form.reward}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, reward: e.target.value }))
                      }
                      placeholder="1 free coffee"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Live Preview - Compact */}
              <div
                className="rounded-xl p-3 flex items-center gap-3 relative overflow-hidden"
                style={{ background: "#0e0a06" }}
              >
                <div
                  className="absolute inset-0 opacity-20"
                  style={{
                    background: `radial-gradient(circle at 20% 50%, ${form.themeColor || "#e8a24b"}, transparent 60%)`,
                  }}
                />
                <div
                  className="relative w-10 h-10 rounded-lg flex items-center justify-center text-xl shrink-0"
                  style={{
                    background: `${form.themeColor || "#e8a24b"}20`,
                    border: `1px solid ${form.themeColor || "#e8a24b"}40`,
                  }}
                >
                  {form.stampLogo || "☕"}
                </div>
                <div className="relative min-w-0">
                  <div className="text-sm font-bold text-[#f0e6d2] truncate">
                    {form.name || "Program"}
                  </div>
                  <div
                    className="text-[11px] font-medium truncate"
                    style={{ color: form.themeColor || "#e8a24b" }}
                  >
                    {form.stampGoal || 7} stamps → {form.reward || "reward"}
                  </div>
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

              {/* Footer - Sticky on mobile bottom drawer style */}
              <div className="flex gap-2 pt-2 border-t border-[#f0ece4] -mx-4 -mb-4 px-4 py-3 bg-white sm:bg-transparent sm:border-0 sm:mx-0 sm:mb-0 sm:px-0 sm:pt-0 shrink-0">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-[#e8a24b] text-[#0e0a06] border-none rounded-lg py-2.5 text-sm font-bold cursor-pointer disabled:opacity-70 transition-all"
                >
                  {saving ? "Saving…" : editing ? "Update" : "Create"}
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

      {/* Default Loyalty Modal */}
      {showDefaultForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[60] flex items-end sm:items-center justify-center sm:p-4">
          <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full sm:max-w-[520px] max-h-[95vh] sm:max-h-[90vh] overflow-y-auto shadow-2xl border-t sm:border border-[#f0ece4] flex flex-col">
            <div className="flex justify-between items-center p-4 border-b border-[#f0ece4] bg-white shrink-0 rounded-t-2xl sm:rounded-t-2xl">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-[#e8a24b]" />
                <h2 className="font-[Georgia,serif] text-base font-bold text-[#1a1208] m-0">
                  Edit Default Loyalty
                </h2>
              </div>
              <button
                onClick={() => setShowDefaultForm(false)}
                className="w-7 h-7 rounded-full bg-[#f8f5f0] border-none text-xs text-[#888] cursor-pointer hover:bg-[#f0ece4] transition-colors flex items-center justify-center"
              >
                <FontAwesomeIcon icon={faTimes} />
              </button>
            </div>

            <form onSubmit={saveDefaultLoyalty} className="p-4 flex flex-col gap-5 flex-1">
              {/* Icon Picker */}
              <div>
                <label className="block text-[11px] text-[#999] mb-2 font-bold uppercase tracking-wider">
                  Stamp Icon
                </label>
                <div className="flex flex-wrap gap-1.5 p-2 bg-[#faf8f5] rounded-xl border border-[#f0ece4] max-h-[120px] overflow-y-auto">
                  {emojis.map((e) => (
                    <button
                      key={e}
                      type="button"
                      onClick={() => setDefaultForm(p => ({ ...p, stampLogo: e }))}
                      className="text-xl w-10 h-10 rounded-lg border-2 cursor-pointer transition-all flex items-center justify-center"
                      style={{
                        borderColor: defaultForm.stampLogo === e ? defaultForm.themeColor : "transparent",
                        background: defaultForm.stampLogo === e ? `${defaultForm.themeColor}15` : "transparent",
                      }}
                    >
                      {e}
                    </button>
                  ))}
                </div>
              </div>

              {/* Color Picker */}
              <div>
                <label className="block text-[11px] text-[#999] mb-2 font-bold uppercase tracking-wider">
                  Accent Color
                </label>
                <div className="flex gap-2.5 flex-wrap items-center">
                  {THEME_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setDefaultForm(p => ({ ...p, themeColor: c }))}
                      className="w-8 h-8 rounded-full cursor-pointer transition-all hover:scale-110 shadow-sm"
                      style={{
                        background: c,
                        border: `2px solid ${defaultForm.themeColor === c ? "#fff" : "transparent"}`,
                        outline: defaultForm.themeColor === c ? `2px solid ${c}` : "none",
                        outlineOffset: 1,
                      }}
                    />
                  ))}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] text-[#999] mb-1.5 font-bold uppercase tracking-wider">
                    Stamps Required
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    className="w-full border border-[#e0dbd2] rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[#e8a24b] focus:ring-2 focus:ring-[#e8a24b]15 transition-all"
                    value={defaultForm.stampGoal}
                    onChange={(e) => setDefaultForm(p => ({ ...p, stampGoal: Number(e.target.value) }))}
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#999] mb-1.5 font-bold uppercase tracking-wider">
                    Reward
                  </label>
                  <input
                    className="w-full border border-[#e0dbd2] rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[#e8a24b] focus:ring-2 focus:ring-[#e8a24b]15 transition-all"
                    value={defaultForm.reward}
                    onChange={(e) => setDefaultForm(p => ({ ...p, reward: e.target.value }))}
                    placeholder="e.g. Free Americano"
                    required
                  />
                </div>
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-100 rounded-lg text-xs text-red-600 font-medium">
                  {error}
                </div>
              )}

              <div className="flex gap-3 pt-2 border-t border-[#f0ece4] mt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-[#e8a24b] text-[#0e0a06] border-none rounded-lg py-3 text-sm font-bold cursor-pointer disabled:opacity-70 shadow-md"
                >
                  {saving ? "Saving…" : "Save Default Settings"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowDefaultForm(false)}
                  className="px-6 bg-[#f8f5f0] border-none rounded-lg text-sm text-[#666] font-medium cursor-pointer hover:bg-[#f0ece4]"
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
