"use client";

import { useNotifications } from "@/components/ui/NotificationsProvider";
import { useEffect, useState } from "react";

type WaitlistRow = { id: string; contact: string; createdAt: string };

export default function AdminWaitlistPage() {
    const [items, setItems] = useState<WaitlistRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const { toast, confirm } = useNotifications();

    async function load() {
        setLoading(true);
        try {
            const res = await fetch("/api/admin/waitlist");
            const data = await res.json();
            if (!data.success) {
                setError(data.error || "Failed to load waitlist");
                return;
            }
            setItems(data.data || []);
        } catch {
            setError("Failed to load waitlist");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        load();
    }, []);

    async function deleteEntry(id: string) {
        const ok = await confirm({
            title: "Remove waitlist entry",
            message: "Remove this entry from the platform waitlist?",
            confirmText: "Remove",
            cancelText: "Cancel"
        });
        if (!ok) return;
        const res = await fetch("/api/admin/waitlist", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id }),
        });
        const data = await res.json();
        if (!data.success) {
            toast(data.error || "Delete failed", "error");
            return;
        }
        setItems((prev) => prev.filter((entry) => entry.id !== id));
        toast("Entry removed", "success");
    }

    // Filters waitlist items based on search query
    const filteredItems = items.filter((item) =>
        item.contact.toLowerCase().includes(search.toLowerCase())
    );

    // Calc simple stats
    const totalEntries = items.length;
    const newestEntry = items.length > 0
        ? new Date(Math.max(...items.map(i => new Date(i.createdAt).getTime()))).toLocaleDateString()
        : "—";

    return (
        <div className="space-y-6">
            {/* Header & Stats Grid */}
            <div className="grid gap-4 sm:grid-cols-2">
                <section className="rounded-2xl border border-white/10 bg-[#111009] p-6 flex flex-col justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-white">Platform Waitlist</h1>
                        <p className="mt-1 text-sm text-white/55">Review prospective partners and users waiting for access.</p>
                    </div>
                </section>

                <div className="grid grid-cols-2 gap-4">
                    <div className="rounded-2xl border border-white/10 bg-[#111009] p-5">
                        <div className="text-xs uppercase tracking-[0.16em] text-white/45">Total Signups</div>
                        <div className="mt-2 text-2xl font-bold text-[#e8a24b]">{totalEntries}</div>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-[#111009] p-5">
                        <div className="text-xs uppercase tracking-[0.16em] text-white/45">Newest Entry</div>
                        <div className="mt-2 text-md font-bold text-white/95 mt-3">{newestEntry}</div>
                    </div>
                </div>
            </div>

            {/* Filter Control bar */}
            <div className="rounded-2xl border border-white/10 bg-[#111009] p-5">
                <div className="relative max-w-md">
                    <input
                        placeholder="Search waitlist by email or phone..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-[#111009] px-4 py-2.5 text-sm text-white placeholder-white/35 outline-none transition focus:border-[#e8a24b]/50 focus:ring-1 focus:ring-[#e8a24b]/50"
                    />
                    {search && (
                        <button
                            onClick={() => setSearch("")}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 text-xs"
                        >
                            ✕
                        </button>
                    )}
                </div>
            </div>

            {error && (
                <div className="rounded-xl border border-red-500/20 bg-red-950/20 px-4 py-3 text-sm text-red-200">
                    {error}
                </div>
            )}

            {/* Table */}
            <div className="rounded-2xl border border-white/5 bg-[#080707] overflow-hidden">
                {loading && items.length === 0 ? (
                    <div className="py-12 text-center text-sm text-white/45">Loading waitlist…</div>
                ) : filteredItems.length === 0 ? (
                    <div className="py-12 text-center text-sm text-white/45">No waitlist entries found.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full border-collapse text-left text-sm">
                            <thead className="text-xs uppercase tracking-[0.16em] text-white/40 bg-white/[0.01]">
                                <tr>
                                    <th className="border-b border-white/5 px-6 py-4 font-semibold">Contact Detail</th>
                                    <th className="border-b border-white/5 px-6 py-4 font-semibold">Registered Date</th>
                                    <th className="border-b border-white/5 px-6 py-4 font-semibold text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredItems.map((item) => (
                                    <tr key={item.id} className="border-b border-white/5 last:border-b-0 hover:bg-[#080707] transition">
                                        <td className="px-6 py-4 font-medium text-white font-mono text-sm">{item.contact}</td>
                                        <td className="px-6 py-4 text-white/60">
                                            {new Date(item.createdAt).toLocaleString("en-NP", {
                                                day: "numeric",
                                                month: "short",
                                                year: "numeric",
                                                hour: "2-digit",
                                                minute: "2-digit"
                                            })}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button
                                                onClick={() => deleteEntry(item.id)}
                                                className="inline-flex items-center justify-center rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-200 hover:bg-red-500/20 hover:border-red-500/30 transition active:scale-[0.98]"
                                            >
                                                Remove
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
