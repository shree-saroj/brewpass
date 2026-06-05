"use client";

import { useEffect, useMemo, useState } from "react";

type Stats = {
    totalShops: number;
    totalCustomers: number;
    totalStamps: number;
    totalRedeemed: number;
    stampsToday: number;
    stampsThisWeek: number;
    stampsThisMonth: number;
    stampGrowth: number;
    newShopsThisWeek: number;
    newShopsThisMonth: number;
    activeShopsThisWeek: number;
    mrr: number;
    redemptionRate: number;
    plans: { free?: number; basic?: number; pro?: number };
    expiringSoon: number;
    chartData: Array<{ date: string; stamps: number }>;
    recentShops: Array<{ id: string; name: string; plan: string; createdAt: string; email?: string | null }>;
    topShops: Array<{ shopId: string; stamps: number; shop?: { id: string; name: string; plan?: string | null; themeColor?: string | null; shopLogo?: string | null } | null }>;
};

const card = "rounded-2xl border border-white/10 bg-[#111009] p-5 shadow-md";

function StatCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
    return (
        <div className={card}>
            <div className="text-xs uppercase tracking-[0.22em] text-white/45">{label}</div>
            <div className="mt-3 text-3xl font-semibold text-white">{value}</div>
            {hint && <div className="mt-2 text-sm text-white/55">{hint}</div>}
        </div>
    );
}

export default function AdminOverviewPage() {
    const [stats, setStats] = useState<Stats | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    async function loadStats() {
        setLoading(true);
        setError("");
        try {
            const res = await fetch("/api/admin/stats");
            const data = await res.json();
            if (!data.success) {
                setError(data.error || "Failed to load stats");
                setStats(null);
                return;
            }
            setStats(data.data);
        } catch {
            setError("Failed to load stats");
            setStats(null);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadStats();
    }, []);

    const maxStamps = useMemo(() => Math.max(...(stats?.chartData.map((d) => d.stamps) || [1]), 1), [stats]);
    const chartSeries = stats?.chartData || [];
    const chartTotal = useMemo(
        () => chartSeries.reduce((sum, entry) => sum + entry.stamps, 0),
        [chartSeries],
    );
    const chartAverage = chartSeries.length > 0 ? Math.round(chartTotal / chartSeries.length) : 0;
    const peakDay = useMemo(() => {
        if (chartSeries.length === 0) return null;
        return chartSeries.reduce((best, entry) => (entry.stamps > best.stamps ? entry : best), chartSeries[0]);
    }, [chartSeries]);
    const recentWeek = chartSeries.slice(-7);
    const previousWeek = chartSeries.slice(-14, -7);
    const recentWeekTotal = recentWeek.reduce((sum, entry) => sum + entry.stamps, 0);
    const previousWeekTotal = previousWeek.reduce((sum, entry) => sum + entry.stamps, 0);
    const weekChange = previousWeekTotal > 0
        ? Math.round(((recentWeekTotal - previousWeekTotal) / previousWeekTotal) * 100)
        : recentWeekTotal > 0
            ? 100
            : 0;

    const topShop = stats?.topShops[0];
    const recentShop = stats?.recentShops[0];
    const planRows = [
        { label: "Free", value: stats?.plans.free || 0 },
        { label: "Basic", value: stats?.plans.basic || 0 },
        { label: "Pro", value: stats?.plans.pro || 0 },
    ];
    const strongestPlan = planRows.reduce((best, item) => (item.value > best.value ? item : best), planRows[0]);
    const kpis = [
        { label: "Shops", value: stats?.totalShops || 0, hint: `${stats?.newShopsThisWeek || 0} new this week` },
        { label: "Customers", value: stats?.totalCustomers || 0, hint: `${stats?.activeShopsThisWeek || 0} active shops this week` },
        { label: "Stamps this week", value: stats?.stampsThisWeek || 0, hint: `${stats?.stampsToday || 0} today` },
        { label: "MRR", value: `NPR ${(stats?.mrr || 0).toLocaleString()}`, hint: `${stats?.redemptionRate || 0}% redemption rate` },
        { label: "Expiring soon", value: stats?.expiringSoon || 0, hint: "Subscriptions nearing renewal" },
        { label: "Redeemed", value: stats?.totalRedeemed || 0, hint: "Total redeemed stamps" },
    ];

    if (loading) {
        return (
            <div className="space-y-4">
                <div className={card}>
                    <div className="text-xs uppercase tracking-[0.22em] text-[#b8935e]">Admin overview</div>
                    <h1 className="mt-2 text-2xl font-semibold text-white">Loading dashboard…</h1>
                    <p className="mt-2 max-w-2xl text-sm text-white/60">
                        Preparing the latest shop, customer, and stamp activity for the admin team.
                    </p>
                </div>
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    {Array.from({ length: 4 }).map((_, index) => (
                        <div key={index} className={`${card} animate-pulse`}>
                            <div className="h-3 w-24 rounded-full bg-white/5" />
                            <div className="mt-4 h-8 w-20 rounded-full bg-white/5" />
                            <div className="mt-3 h-4 w-36 rounded-full bg-white/5" />
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (error || !stats) {
        return (
            <div className="rounded-2xl border border-red-500/20 bg-red-950/20 p-6 text-red-100">
                <div className="text-xs uppercase tracking-[0.22em] text-red-200/70">Admin overview</div>
                <h1 className="mt-2 text-2xl font-semibold text-white">Could not load stats</h1>
                <p className="mt-2 max-w-2xl text-sm text-red-100/75">
                    {error || "No stats available"}
                </p>
                <button
                    type="button"
                    onClick={loadStats}
                    className="mt-5 rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-2 text-sm font-medium text-red-50 transition hover:bg-red-400/15"
                >
                    Retry
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <section className={card}>
                <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                    <div className="max-w-3xl">
                        <div className="text-xs uppercase tracking-[0.22em] text-[#b8935e]">Admin overview</div>
                        <h1 className="mt-2 text-3xl font-semibold text-white">Operational snapshot</h1>
                        <p className="mt-3 text-sm leading-6 text-white/62">
                            Track active shops, customer growth, stamp volume, and subscription health from a single glance.
                        </p>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-sm text-white/62 sm:grid-cols-3">
                        <div className="rounded-xl border border-white/10 bg-[#111009] px-4 py-3">
                            <div className="text-[11px] uppercase tracking-[0.18em] text-white/38">Growth</div>
                            <div className="mt-1 text-lg font-semibold text-white">{stats.stampGrowth}%</div>
                        </div>
                        <div className="rounded-xl border border-white/10 bg-[#111009] px-4 py-3">
                            <div className="text-[11px] uppercase tracking-[0.18em] text-white/38">Active shops</div>
                            <div className="mt-1 text-lg font-semibold text-white">{stats.activeShopsThisWeek}</div>
                        </div>
                        <div className="rounded-xl border border-white/10 bg-[#111009] px-4 py-3 col-span-2 sm:col-span-1">
                            <div className="text-[11px] uppercase tracking-[0.18em] text-white/38">Plan leader</div>
                            <div className="mt-1 text-lg font-semibold text-white">{strongestPlan.label}</div>
                        </div>
                    </div>
                </div>
            </section>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {kpis.map((item) => (
                    <StatCard key={item.label} label={item.label} value={typeof item.value === "number" ? item.value.toLocaleString() : item.value} hint={item.hint} />
                ))}
            </div>

            <div className="grid gap-6 xl:grid-cols-[1.8fr_1fr]">
                <section className={card}>
                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <div className="text-xs uppercase tracking-[0.22em] text-[#b8935e]">Last 30 days</div>
                            <h2 className="mt-2 text-xl font-semibold text-white">Stamp activity</h2>
                            <p className="mt-2 text-sm text-white/55">
                                Thirty-day volume, with the latest week compared against the week before it.
                            </p>
                        </div>
                    </div>

                    <div className="mt-6 grid gap-3 sm:grid-cols-3">
                        <div className="rounded-2xl border border-white/10 bg-[#111009] px-4 py-3">
                            <div className="text-[11px] uppercase tracking-[0.18em] text-white/38">30-day total</div>
                            <div className="mt-1 text-lg font-semibold text-white">{chartTotal.toLocaleString()}</div>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-[#111009] px-4 py-3">
                            <div className="text-[11px] uppercase tracking-[0.18em] text-white/38">7-day average</div>
                            <div className="mt-1 text-lg font-semibold text-white">{chartAverage.toLocaleString()}</div>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-[#111009] px-4 py-3">
                            <div className="text-[11px] uppercase tracking-[0.18em] text-white/38">Week vs week</div>
                            <div className="mt-1 text-lg font-semibold text-white">{weekChange >= 0 ? "+" : ""}{weekChange}%</div>
                        </div>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2 text-xs text-white/60">
                        <span className="rounded-full border border-white/10 bg-[#111009] px-3 py-1">
                            Growth {stats.stampGrowth}% month over month
                        </span>
                        <span className="rounded-full border border-white/10 bg-[#111009] px-3 py-1">
                            Latest week {recentWeekTotal.toLocaleString()} stamps
                        </span>
                        <span className="rounded-full border border-white/10 bg-[#111009] px-3 py-1">
                            Peak day {peakDay ? `${peakDay.date} (${peakDay.stamps})` : "n/a"}
                        </span>
                    </div>

                    <div className="mt-6 flex h-64 items-end gap-1.5 rounded-2xl border border-white/10 bg-[#111009] p-4">
                        {chartSeries.map((entry, index) => {
                            const height = Math.max(6, (entry.stamps / maxStamps) * 100);
                            const showLabel = index === 0 || index === chartSeries.length - 1 || index % 5 === 0;
                            return (
                                <div key={entry.date} className="flex min-h-0 flex-1 flex-col items-center gap-1.5">
                                    <div className="flex w-full flex-1 items-end">
                                        <div
                                            className="w-full rounded-t-lg bg-gradient-to-t from-[#7c603a] via-[#b8935e] to-[#e8a24b] shadow-[0_-8px_24px_rgba(232,162,75,0.15)]"
                                            style={{ height: `${height}%` }}
                                            title={`${entry.date}: ${entry.stamps} stamps`}
                                        />
                                    </div>
                                    <div className={`text-[10px] text-white/35 ${showLabel ? "opacity-100" : "opacity-0"}`}>
                                        {entry.date}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>

                <section className={card}>
                    <div className="text-xs uppercase tracking-[0.22em] text-[#b8935e]">Plan mix</div>
                    <h2 className="mt-2 text-xl font-semibold text-white">Subscription breakdown</h2>
                    <p className="mt-2 text-sm text-white/55">Current account mix and the plan currently leading adoption.</p>
                    <div className="mt-6 space-y-4">
                        {planRows.map((item) => (
                            <div key={item.label}>
                                <div className="mb-2 flex items-center justify-between text-sm text-white/70">
                                    <span>{item.label}</span>
                                    <span>{item.value}</span>
                                </div>
                                <div className="h-2 rounded-full bg-white/5">
                                    <div className="h-2 rounded-full bg-gradient-to-r from-[#8b6f47] via-[#b8935e] to-[#e8a24b]" style={{ width: `${Math.max(6, (item.value / Math.max(stats.totalShops, 1)) * 100)}%` }} />
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-6 rounded-2xl border border-white/10 bg-[#111009] p-4 text-sm text-white/65">
                        <div className="flex items-center justify-between">
                            <span>Expiring soon</span>
                            <span className="font-semibold text-[#f7dca6]">{stats.expiringSoon}</span>
                        </div>
                        <div className="mt-2 flex items-center justify-between">
                            <span>Redeemed stamps</span>
                            <span className="font-semibold text-white">{stats.totalRedeemed.toLocaleString()}</span>
                        </div>
                        <div className="mt-2 flex items-center justify-between">
                            <span>Most active plan</span>
                            <span className="font-semibold text-white">{strongestPlan.label}</span>
                        </div>
                    </div>
                </section>
            </div>

            <div className="grid gap-6 xl:grid-cols-2">
                <section className={card}>
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-semibold text-white">Recent shops</h2>
                        <a href="/admin/shops" className="text-sm text-[#f7dca6] hover:text-[#ffdca0]">View all</a>
                    </div>
                    <p className="mt-2 text-sm text-white/55">Newest signups and their current plan status.</p>
                    <div className="mt-4 space-y-3">
                        {stats.recentShops.map((shop) => (
                            <div key={shop.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-[#111009] px-4 py-3">
                                <div>
                                    <div className="font-medium text-white">{shop.name}</div>
                                    <div className="text-sm text-white/50">{shop.email || "No email"}</div>
                                </div>
                                <div className="text-right text-sm text-white/55">
                                    <div className="uppercase tracking-[0.18em] text-[#b8935e]">{shop.plan}</div>
                                    <div>{new Date(shop.createdAt).toLocaleDateString()}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                <section className={card}>
                    <h2 className="text-xl font-semibold text-white">Top shops this month</h2>
                    <p className="mt-2 text-sm text-white/55">Highest stamp volume among active shops.</p>
                    <div className="mt-4 space-y-3">
                        {stats.topShops.map((entry, index) => (
                            <div key={entry.shopId} className="flex items-center gap-4 rounded-xl border border-white/10 bg-[#111009] px-4 py-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#111009] text-sm font-semibold text-[#f7dca6]">
                                    {index + 1}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="truncate font-medium text-white">{entry.shop?.name || entry.shopId}</div>
                                    <div className="text-sm text-white/50">{entry.shop?.plan || "free"}</div>
                                </div>
                                <div className="text-sm font-semibold text-white">{entry.stamps}</div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>

            <section className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
                <div className={card}>
                    <div className="text-xs uppercase tracking-[0.22em] text-[#b8935e]">At a glance</div>
                    <h2 className="mt-2 text-xl font-semibold text-white">Current admin priorities</h2>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        <div className="rounded-xl border border-white/10 bg-[#111009] px-4 py-3">
                            <div className="text-sm text-white/55">Most recent shop</div>
                            <div className="mt-1 truncate font-semibold text-white">{recentShop?.name || "No recent shops"}</div>
                            <div className="text-sm text-white/45">{recentShop ? recentShop.plan : "Nothing to review yet"}</div>
                        </div>
                        <div className="rounded-xl border border-white/10 bg-[#111009] px-4 py-3">
                            <div className="text-sm text-white/55">Top shop this month</div>
                            <div className="mt-1 truncate font-semibold text-white">{topShop?.shop?.name || topShop?.shopId || "No activity yet"}</div>
                            <div className="text-sm text-white/45">{topShop ? `${topShop.stamps.toLocaleString()} stamps` : "No ranking available"}</div>
                        </div>
                    </div>
                </div>

                <div className={card}>
                    <div className="text-xs uppercase tracking-[0.22em] text-[#b8935e]">Status</div>
                    <h2 className="mt-2 text-xl font-semibold text-white">Overview signals</h2>
                    <div className="mt-4 space-y-3 text-sm text-white/65">
                        <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#111009] px-4 py-3">
                            <span>Revenue indicator</span>
                            <span className="font-semibold text-white">NPR {stats.mrr.toLocaleString()}</span>
                        </div>
                        <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#111009] px-4 py-3">
                            <span>Redeem rate</span>
                            <span className="font-semibold text-white">{stats.redemptionRate}%</span>
                        </div>
                        <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#111009] px-4 py-3">
                            <span>New shops this month</span>
                            <span className="font-semibold text-white">{stats.newShopsThisMonth}</span>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
