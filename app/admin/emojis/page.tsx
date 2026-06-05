"use client";

import { useNotifications } from "@/components/ui/NotificationsProvider";
import { useEffect, useState } from "react";

type EmojiRow = {
    id: string;
    character: string;
    name: string | null;
    category: string;
    createdAt: string;
};

export default function AdminEmojisPage() {
    const [items, setItems] = useState<EmojiRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [form, setForm] = useState({ character: "", name: "", category: "General" });
    const [selectedCategory, setSelectedCategory] = useState("All");
    const { toast, confirm } = useNotifications();

    async function load() {
        setLoading(true);
        try {
            const res = await fetch("/api/admin/emojis");
            const data = await res.json();
            if (!data.success) {
                setError(data.error || "Failed to load emojis");
                return;
            }
            setItems(data.data || []);
        } catch {
            setError("Failed to load emojis");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        load();
    }, []);

    async function addEmoji(e: React.FormEvent) {
        e.preventDefault();
        if (!form.character.trim()) return;
        setSaving(true);
        try {
            const res = await fetch("/api/admin/emojis", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            });
            const data = await res.json();
            if (!data.success) {
                toast(data.error || "Failed to add emoji", "error");
                return;
            }
            setForm({ character: "", name: "", category: "General" });
            await load();
            toast("Emoji added", "success");
        } catch {
            toast("Failed to add emoji", "error");
        } finally {
            setSaving(false);
        }
    }

    async function deleteEmoji(id: string) {
        const ok = await confirm({
            title: "Delete emoji",
            message: "Delete this emoji from the global library?",
            confirmText: "Delete",
            cancelText: "Cancel"
        });
        if (!ok) return;
        const res = await fetch(`/api/admin/emojis/${id}`, { method: "DELETE" });
        const data = await res.json();
        if (!data.success) {
            toast(data.error || "Failed to delete emoji", "error");
            return;
        }
        setItems((prev) => prev.filter((item) => item.id !== id));
        toast("Emoji deleted", "success");
    }

    // Dynamic Categories List
    const categories = ["All", ...Array.from(new Set(items.map((item) => item.category)))];

    const filteredItems = selectedCategory === "All"
        ? items
        : items.filter((item) => item.category === selectedCategory);

    return (
        <div className="space-y-6">
            {/* Header / Add Panel */}
            <section className="rounded-2xl border border-white/5 bg-[#111009] p-6 space-y-4">
                <div>
                    <h1 className="text-2xl font-bold text-white">Emoji Library</h1>
                    <p className="text-sm text-white/55 mt-1">Manage global emoji icons available for shops, menus, and promotions.</p>
                </div>

                <form onSubmit={addEmoji} className="grid gap-3 sm:grid-cols-2 md:grid-cols-[100px_1fr_180px_auto] pt-2">
                    <div>
                        <input
                            value={form.character}
                            onChange={(e) => setForm((p) => ({ ...p, character: e.target.value }))}
                            placeholder="😀"
                            maxLength={4}
                            className="w-full rounded-xl border border-white/10 bg-[#111009] px-4 py-2.5 text-center text-lg text-white placeholder-white/35 outline-none transition focus:border-[#e8a24b]/50 focus:ring-1 focus:ring-[#e8a24b]/50"
                            required
                        />
                    </div>
                    <div>
                        <input
                            value={form.name}
                            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                            placeholder="Emoji Name (e.g., Happy Face)"
                            className="w-full rounded-xl border border-white/10 bg-[#111009] px-4 py-2.5 text-sm text-white placeholder-white/35 outline-none transition focus:border-[#e8a24b]/50 focus:ring-1 focus:ring-[#e8a24b]/50"
                            required
                        />
                    </div>
                    <div>
                        <input
                            value={form.category}
                            onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                            placeholder="Category"
                            className="w-full rounded-xl border border-white/10 bg-[#111009] px-4 py-2.5 text-sm text-white placeholder-white/35 outline-none transition focus:border-[#e8a24b]/50 focus:ring-1 focus:ring-[#e8a24b]/50"
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={saving}
                        className="rounded-xl bg-[#e8a24b] px-6 py-2.5 text-sm font-semibold text-[#0a0906] transition hover:bg-[#f7dca6] active:scale-[0.98] disabled:opacity-60"
                    >
                        {saving ? "Adding..." : "Add Emoji"}
                    </button>
                </form>
                {error && (
                    <div className="rounded-xl border border-red-500/20 bg-red-950/20 px-4 py-2.5 text-sm text-red-200">
                        {error}
                    </div>
                )}
            </section>

            {/* Main Library View */}
            <div className="space-y-4">
                {/* Category Filters */}
                {items.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pb-2">
                        {categories.map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setSelectedCategory(cat)}
                                className={`rounded-lg px-3 py-1.5 text-xs font-semibold border transition ${selectedCategory === cat
                                    ? "bg-[#e8a24b]/10 border-[#e8a24b]/40 text-[#f7dca6]"
                                    : "bg-[#080707] border-white/5 text-white/50 hover:bg-[#111009] hover:text-white"
                                    }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                )}

                {/* Emojis Grid */}
                <section className="rounded-2xl border border-white/5 bg-[#111009] p-6">
                    {loading ? (
                        <div className="py-12 text-center text-sm text-white/45">Loading emojis…</div>
                    ) : filteredItems.length === 0 ? (
                        <div className="py-12 text-center text-sm text-white/45">No emojis found in this category.</div>
                    ) : (
                        <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                            {filteredItems.map((emoji) => (
                                <div
                                    key={emoji.id}
                                    className="group relative rounded-2xl border border-white/10 bg-[#111009] p-4 hover:bg-[#111009] hover:border-white/10 transition duration-200"
                                >
                                    <div className="flex flex-col items-center text-center">
                                        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#080707] group-hover:scale-105 transition duration-200 text-3xl">
                                            {emoji.character}
                                        </div>
                                        <div className="mt-3 font-semibold text-xs text-white truncate w-full" title={emoji.name || "Untitled"}>
                                            {emoji.name || "Untitled"}
                                        </div>
                                        <div className="mt-0.5 text-[10px] text-white/40 tracking-wider font-medium font-mono">
                                            {emoji.category}
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => deleteEmoji(emoji.id)}
                                        className="absolute right-2 top-2 rounded-lg border border-red-500/20 bg-red-500/10 p-1 text-red-200 opacity-0 group-hover:opacity-100 transition hover:bg-red-500/20"
                                        title="Delete emoji"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}
