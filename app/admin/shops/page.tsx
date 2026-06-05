"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import ShopQrPrintModal from "@/components/admin/ShopQrPrintModal";

type ShopRow = {
    id: string;
    name: string;
    email?: string | null;
    plan?: string | null;
    createdAt?: string | null;
    healthScore?: number;
};

type ShopQrMeta = {
    id: string;
    name: string;
    stampGoal: number;
    reward: string;
    themeColor?: string | null;
    shopLogo?: string | null;
    stampLogo?: string | null;
};

type QrData = {
    qrCode?: string;
    qrCodeUrl?: string;
    scanUrl?: string;
    shop: ShopQrMeta;
};

const PLAN_CFG: Record<string, { label: string; color: string; bg: string }> = {
    free: { label: "Free", color: "rgba(245,237,224,0.5)", bg: "rgba(255,255,255,0.05)" },
    basic: { label: "Basic", color: "#60a5fa", bg: "rgba(59,130,246,0.15)" },
    pro: { label: "Pro", color: "#e8a24b", bg: "rgba(232,162,75,0.15)" },
};

function PlanBadge({ plan }: { plan: string }) {
    const cfg = PLAN_CFG[plan] || PLAN_CFG.free;
    return (
        <span
            className="inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider border"
            style={{
                background: cfg.bg,
                color: cfg.color,
                borderColor: `${cfg.color}33`,
            }}
        >
            {cfg.label}
        </span>
    );
}

function HealthBar({ score }: { score: number }) {
    const color =
        score >= 80
            ? "#22c55e"
            : score >= 50
                ? "#e8a24b"
                : score >= 20
                    ? "#f97316"
                    : "#ef4444";
    return (
        <div className="flex items-center gap-2">
            <div className="h-1.5 w-12 rounded-full bg-white/10 overflow-hidden">
                <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${score}%`, backgroundColor: color }}
                />
            </div>
            <span className="text-xs font-semibold" style={{ color }}>{score}</span>
        </div>
    );
}

export default function AdminShopsPage() {
    const [shops, setShops] = useState<ShopRow[]>([]);
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(50);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [planFilter, setPlanFilter] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [sortBy, setSortBy] = useState("createdAt");
    const [modalShop, setModalShop] = useState<{ id: string; name: string } | null>(null);

    async function fetchShops(p = page, l = limit) {
        setLoading(true);
        setError("");
        try {
            const q = new URLSearchParams();
            q.set("page", String(p));
            q.set("limit", String(l));
            if (search) q.set("search", search);
            if (planFilter) q.set("plan", planFilter);
            if (statusFilter) q.set("status", statusFilter);
            if (sortBy) q.set("sort", sortBy);
            const res = await fetch(`/api/admin/shops?${q.toString()}`);
            const d = await res.json();
            if (d?.success) {
                const data = Array.isArray(d.data?.data) ? d.data.data : d.data;
                setShops(data || []);
                if (d.data?.page) setPage(d.data.page);
                if (d.data?.limit) setLimit(d.data.limit);
            } else {
                setError(d?.error || "Failed to load shops");
            }
        } catch (e) {
            setError("Failed to load shops");
        } finally {
            setLoading(false);
        }
    }

    // Opening the ShopQrPrintModal will fetch QR data itself.

    useEffect(() => {
        fetchShops(1, limit);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        fetchShops(1, limit);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search, planFilter, statusFilter, sortBy]);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-white">Shops</h1>
                <p className="text-sm text-white/55 mt-1">Manage coffee shop registrations, plans, and platform health.</p>
            </div>

            {/* Filter controls */}
            <div className="rounded-2xl border border-white/10 bg-[#111009]  p-5 shadow-sm">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex flex-1 flex-col gap-3 sm:flex-row">
                        <div className="relative flex-1">
                            <input
                                placeholder="Search by name, email or address..."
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

                        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
                            <select
                                value={planFilter}
                                onChange={(e) => setPlanFilter(e.target.value)}
                                className="rounded-xl border border-white/10 bg-[#111009] px-4 py-2.5 text-sm text-white outline-none focus:border-[#e8a24b]/50"
                            >
                                <option value="">All plans</option>
                                <option value="free">Free</option>
                                <option value="basic">Basic</option>
                                <option value="pro">Pro</option>
                            </select>

                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="rounded-xl border border-white/10 bg-[#111009] px-4 py-2.5 text-sm text-white outline-none focus:border-[#e8a24b]/50"
                            >
                                <option value="">All status</option>
                                <option value="active">Active</option>
                                <option value="suspended">Suspended</option>
                                <option value="expiring">Expiring</option>
                            </select>
                        </div>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <div className="flex items-center gap-2">
                            <span className="text-xs text-white/45 whitespace-nowrap">Sort by:</span>
                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                className="rounded-xl border border-white/10 bg-[#111009] px-4 py-2.5 text-sm text-white outline-none focus:border-[#e8a24b]/50"
                            >
                                <option value="createdAt">Newest</option>
                                <option value="lastActivity">Last activity</option>
                                <option value="customers">Customers</option>
                                <option value="stamps">Stamps</option>
                                <option value="health">Health</option>
                            </select>
                        </div>

                        <div className="flex items-center gap-2">
                            <span className="text-xs text-white/45 whitespace-nowrap">Show:</span>
                            <select
                                value={limit}
                                onChange={(e) => {
                                    setLimit(Number(e.target.value));
                                    fetchShops(1, Number(e.target.value));
                                }}
                                className="rounded-xl border border-white/10 bg-[#111009] px-4 py-2.5 text-sm text-white outline-none focus:border-[#e8a24b]/50"
                            >
                                <option value={10}>10</option>
                                <option value={25}>25</option>
                                <option value={50}>50</option>
                                <option value={100}>100</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            {error && (
                <div className="rounded-xl border border-red-500/20 bg-red-950/20 px-4 py-3 text-sm text-red-200">
                    {error}
                </div>
            )}

            {/* Table */}
            <div className="rounded-2xl border border-white/10 bg-[#111009]  overflow-hidden shadow-sm">
                {loading && shops.length === 0 ? (
                    <div className="py-12 text-center text-sm text-white/45">Loading shops…</div>
                ) : shops.length === 0 ? (
                    <div className="py-12 text-center text-sm text-white/45">No shops found matching filters.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full border-collapse text-left text-sm">
                            <thead className="text-xs uppercase tracking-[0.16em] text-white/40 bg-[#080707]">
                                <tr>
                                    <th className="border-b border-white/5 px-4 py-3.5 font-semibold">Shop Name</th>
                                    <th className="border-b border-white/5 px-4 py-3.5 font-semibold">Email</th>
                                    <th className="border-b border-white/5 px-4 py-3.5 font-semibold">Plan</th>
                                    <th className="border-b border-white/5 px-4 py-3.5 font-semibold">Created At</th>
                                    <th className="border-b border-white/5 px-4 py-3.5 font-semibold">Health</th>
                                    <th className="border-b border-white/5 px-4 py-3.5 font-semibold text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {shops.map((s) => (
                                    <tr key={s.id} className="border-b border-white/5 last:border-b-0 hover:bg-[#111009] transition">
                                        <td className="px-4 py-4 font-medium text-white">
                                            <Link href={`/admin/shops/${s.id}`} className="hover:text-[#ffdca0] hover:underline transition">
                                                {s.name}
                                            </Link>
                                        </td>
                                        <td className="px-4 py-4 text-white/60">{s.email || "—"}</td>
                                        <td className="px-4 py-4">
                                            <PlanBadge plan={s.plan || "free"} />
                                        </td>
                                        <td className="px-4 py-4 text-white/60">
                                            {s.createdAt ? new Date(s.createdAt).toLocaleDateString("en-NP", { day: 'numeric', month: 'short', year: 'numeric' }) : "—"}
                                        </td>
                                        <td className="px-4 py-4">
                                            <HealthBar score={s.healthScore ?? 0} />
                                        </td>
                                        <td className="px-4 py-4 text-right">
                                            <div className="inline-flex items-center gap-2">
                                                <button
                                                    onClick={() => setModalShop({ id: s.id, name: s.name })}
                                                    disabled={loading}
                                                    className="inline-flex items-center justify-center rounded-lg border border-[#e8a24b]/20 bg-[#e8a24b]/10 px-3 py-1.5 text-xs font-semibold text-[#f7dca6] hover:bg-[#e8a24b]/20 disabled:opacity-50 disabled:pointer-events-none transition active:scale-[0.98]"
                                                >
                                                    Print QR
                                                </button>
                                                <Link
                                                    href={`/admin/shops/${s.id}`}
                                                    className="inline-flex items-center justify-center rounded-lg border border-white/10 bg-[#111009] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0f0f0d] hover:border-white/20 transition active:scale-[0.98]"
                                                >
                                                    Manage
                                                </Link>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between border-t border-white/5 pt-4">
                <span className="text-xs text-white/45">Page {page}</span>
                <div className="flex gap-2">
                    <button
                        disabled={page <= 1 || loading}
                        onClick={() => {
                            const np = Math.max(1, page - 1);
                            setPage(np);
                            fetchShops(np, limit);
                        }}
                        className="rounded-lg border border-white/10 bg-[#111009] px-3 py-1.5 text-xs font-medium text-white disabled:opacity-30 disabled:pointer-events-none hover:bg-[#0f0f0d] transition active:scale-[0.98]"
                    >
                        Previous
                    </button>
                    <button
                        disabled={loading || shops.length < limit}
                        onClick={() => {
                            const np = page + 1;
                            setPage(np);
                            fetchShops(np, limit);
                        }}
                        className="rounded-lg border border-white/10 bg-[#111009] px-3 py-1.5 text-xs font-medium text-white disabled:opacity-30 disabled:pointer-events-none hover:bg-[#0f0f0d] transition active:scale-[0.98]"
                    >
                        Next
                    </button>
                </div>
            </div>

            {modalShop && (
                <ShopQrPrintModal shop={modalShop} onClose={() => setModalShop(null)} />
            )}
        </div>
    );
}
