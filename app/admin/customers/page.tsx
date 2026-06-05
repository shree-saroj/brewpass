"use client";

import { useEffect, useState } from "react";
import { useNotifications } from "@/components/ui/NotificationsProvider";

type CustomerRow = {
    id: string;
    customerId: string | null;
    accountId: string | null;
    isRegisteredOnly: boolean;
    name: string | null;
    phone: string;
    createdAt: string;
    shop: { id: string; name: string; plan: string; themeColor?: string | null } | null;
    activeStamps: number;
    totalStamps: number;
    totalRedemptions: number;
    lastVisit: string | null;
};

export default function AdminCustomersPage() {
    const [query, setQuery] = useState("");
    const [rows, setRows] = useState<CustomerRow[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const { toast, confirm } = useNotifications();

    // PIN reset modal state
    const [pinResetTarget, setPinResetTarget] = useState<CustomerRow | null>(null);
    const [newPin, setNewPin] = useState("");
    const [pinSaving, setPinSaving] = useState(false);

    async function searchCustomers(nextQuery = query) {
        const q = nextQuery.trim();
        if (q.length < 3) {
            setRows([]);
            setError("Enter at least 3 characters to search");
            return;
        }

        setLoading(true);
        setError("");
        try {
            const res = await fetch(`/api/admin/customers?q=${encodeURIComponent(q)}`);
            const data = await res.json();
            if (!data.success) {
                setError(data.error || "Search failed");
                return;
            }
            setRows(data.data || []);
        } catch {
            setError("Search failed");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        const timer = window.setTimeout(() => {
            if (query.trim().length >= 3) {
                searchCustomers(query);
            } else {
                setRows([]);
                setError("");
            }
        }, 300);
        return () => window.clearTimeout(timer);
    }, [query]);

    async function resetPin() {
        if (!pinResetTarget?.accountId) return;
        if (!/^\d{4}$/.test(newPin)) {
            toast("PIN must be exactly 4 digits", "error");
            return;
        }

        const ok = await confirm({
            title: "Reset Customer PIN",
            message: `Reset PIN for ${pinResetTarget.name || pinResetTarget.phone}? They will need to use the new PIN to log in.`,
            confirmText: "Reset PIN",
            cancelText: "Cancel",
        });
        if (!ok) return;

        setPinSaving(true);
        try {
            const res = await fetch(`/api/admin/customer-accounts/${pinResetTarget.accountId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ newPin }),
            });
            const d = await res.json();
            if (d?.success) {
                toast("Customer PIN reset successfully", "success");
                setPinResetTarget(null);
                setNewPin("");
            } else {
                toast(d?.error || "PIN reset failed", "error");
            }
        } catch {
            toast("PIN reset failed", "error");
        } finally {
            setPinSaving(false);
        }
    }

    return (
        <div className="space-y-5">
            <section className="rounded-2xl border border-white/10 bg-[#111009]  p-5 shadow-sm">
                <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                    <div>
                        <div className="text-xs uppercase tracking-[0.22em] text-[#b8935e]">Customers</div>
                        <h1 className="mt-2 text-2xl font-semibold text-white">Cross-shop customer search</h1>
                        <p className="mt-2 max-w-2xl text-sm text-white/55">Search by name or phone to inspect customer activity across all shops.</p>
                    </div>
                    <div className="md:w-[360px]">
                        <label className="mb-2 block text-xs uppercase tracking-[0.18em] text-white/45">Search</label>
                        <input
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Name or phone"
                            className="w-full rounded-xl border border-white/10 bg-[#111009] px-4 py-3 text-sm text-white outline-none transition focus:border-[#e8a24b]/60"
                        />
                    </div>
                </div>
                {error && <div className="mt-4 rounded-xl border border-amber-500/20 bg-amber-950/20 px-4 py-3 text-sm text-amber-100">{error}</div>}
            </section>

            <section className="rounded-2xl border border-white/10 bg-[#111009]  p-5 shadow-sm">
                {loading ? (
                    <div className="text-sm text-white/55">Loading customers…</div>
                ) : rows.length === 0 ? (
                    <div className="py-10 text-center text-sm text-white/45">No results yet. Search to load customers.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full border-collapse text-left text-sm">
                            <thead className="text-xs uppercase tracking-[0.16em] text-white/40">
                                <tr>
                                    <th className="border-b border-white/5 px-4 py-3">Customer</th>
                                    <th className="border-b border-white/5 px-4 py-3">Shop</th>
                                    <th className="border-b border-white/5 px-4 py-3">Stamps</th>
                                    <th className="border-b border-white/5 px-4 py-3">Joined</th>
                                    <th className="border-b border-white/5 px-4 py-3">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {rows.map((row) => (
                                    <tr key={row.id} className="border-b border-white/5 last:border-b-0 hover:bg-[#111009] transition">
                                        <td className="px-4 py-4">
                                            <div className="font-medium text-white">{row.name || "Unnamed customer"}</div>
                                            <div className="text-white/50">{row.phone}</div>
                                            {row.isRegisteredOnly && <div className="mt-1 inline-flex rounded-full border border-[#e8a24b]/30 bg-[#e8a24b]/10 px-2 py-0.5 text-[11px] text-[#f7dca6]">Registered only</div>}
                                        </td>
                                        <td className="px-4 py-4 text-white/70">{row.shop?.name || "—"}</td>
                                        <td className="px-4 py-4 text-white/70">{row.totalStamps} total · {row.activeStamps} active</td>
                                        <td className="px-4 py-4 text-white/70">{new Date(row.createdAt).toLocaleDateString()}</td>
                                        <td className="px-4 py-4">
                                            <div className="flex gap-2">
                                                {row.customerId ? (
                                                    <a href={`/admin/customers/${row.customerId}`} className="rounded-lg border border-white/10 bg-[#111009] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0f0f0d] transition">Open</a>
                                                ) : (
                                                    <span className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-white/35">No profile</span>
                                                )}
                                                {row.accountId && (
                                                    <button
                                                        onClick={() => {
                                                            setPinResetTarget(row);
                                                            setNewPin("");
                                                        }}
                                                        className="rounded-lg border border-[#e8a24b]/25 bg-[#e8a24b]/10 px-3 py-1.5 text-xs font-semibold text-[#f7dca6] hover:bg-[#e8a24b]/20 transition active:scale-[0.98]"
                                                    >
                                                        Reset PIN
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {/* PIN Reset Modal */}
            {pinResetTarget && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60  p-4">
                    <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#111009]  p-6 space-y-5 shadow-2xl">
                        <div>
                            <h3 className="text-lg font-bold text-white">Reset Customer PIN</h3>
                            <p className="mt-1.5 text-sm text-white/55">
                                Resetting PIN for <span className="font-semibold text-white">{pinResetTarget.name || "Unnamed"}</span>{" "}
                                <span className="font-mono text-xs text-white/45">({pinResetTarget.phone})</span>
                            </p>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-[10px] uppercase tracking-wider text-white/45">New 4-Digit PIN</label>
                            <input
                                type="text"
                                inputMode="numeric"
                                maxLength={4}
                                value={newPin}
                                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
                                placeholder="0000"
                                className="w-full rounded-xl border border-white/10 bg-[#111009] px-4 py-3 text-center text-xl font-mono tracking-[0.5em] text-white placeholder-white/25 outline-none transition focus:border-[#e8a24b]/50 focus:ring-1 focus:ring-[#e8a24b]/50"
                            />
                            {newPin.length > 0 && newPin.length < 4 && (
                                <p className="mt-1.5 text-xs text-amber-300/70">PIN must be exactly 4 digits</p>
                            )}
                        </div>

                        <div className="flex gap-2 pt-1">
                            <button
                                disabled={pinSaving || newPin.length !== 4}
                                onClick={resetPin}
                                className="flex-1 rounded-xl bg-[#e8a24b] px-4 py-2.5 text-sm font-semibold text-[#0a0906] transition hover:bg-[#f7dca6] active:scale-[0.98] disabled:opacity-40"
                            >
                                {pinSaving ? "Resetting…" : "Reset PIN"}
                            </button>
                            <button
                                onClick={() => {
                                    setPinResetTarget(null);
                                    setNewPin("");
                                }}
                                className="rounded-xl border border-white/10 bg-[#111009] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#0f0f0d] active:scale-[0.98]"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
