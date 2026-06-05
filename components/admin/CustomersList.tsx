"use client";
import React, { useEffect, useState } from "react";
import { useNotifications } from "@/components/ui/NotificationsProvider";

type CustomerRow = {
    id: string;
    name?: string | null;
    phone: string;
    createdAt?: string | null;
    activeStamps?: number;
    totalStamps?: number;
};

export default function CustomersList({ shopId }: { shopId: string }) {
    const [customers, setCustomers] = useState<CustomerRow[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function load() {
        setLoading(true);
        setError("");
        try {
            const res = await fetch(`/api/admin/shops/${shopId}/customers`);
            const d = await res.json();
            if (d?.success) setCustomers(d.data || []);
            else setError(d?.error || "Failed to load customers");
        } catch (e) {
            setError("Failed to load customers");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [shopId]);

    const { toast, confirm } = useNotifications();

    async function deleteCustomer(id: string) {
        const ok = await confirm({
            title: "Delete customer",
            message: "Delete this customer? This will remove their records.",
            confirmText: "Delete",
            cancelText: "Cancel"
        });
        if (!ok) return;
        try {
            const res = await fetch(`/api/admin/shops`, {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ customerId: id }),
            });
            const d = await res.json();
            if (d?.success) {
                setCustomers((prev) => prev.filter((c) => c.id !== id));
                toast("Customer deleted", "success");
            } else {
                toast(d?.error || "Delete failed", "error");
            }
        } catch (e) {
            toast("Delete failed", "error");
        }
    }

    return (
        <div className="mt-8 space-y-4">
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white">Customers</h3>
                <span className="text-xs text-white/45">{customers.length} total</span>
            </div>

            {error && (
                <div className="rounded-xl border border-red-500/20 bg-red-950/20 px-4 py-3 text-sm text-red-200">
                    {error}
                </div>
            )}

            <div className="rounded-2xl border border-white/10 bg-[#111009]  overflow-hidden shadow-sm">
                {loading && customers.length === 0 ? (
                    <div className="py-12 text-center text-sm text-white/45">Loading customers…</div>
                ) : customers.length === 0 ? (
                    <div className="py-12 text-center text-sm text-white/45">No customers registered yet.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full border-collapse text-left text-sm">
                            <thead className="text-xs uppercase tracking-[0.16em] text-white/40 bg-[#080707]">
                                <tr>
                                    <th className="border-b border-white/5 px-4 py-3.5 font-semibold">Name</th>
                                    <th className="border-b border-white/5 px-4 py-3.5 font-semibold">Phone</th>
                                    <th className="border-b border-white/5 px-4 py-3.5 font-semibold">Joined</th>
                                    <th className="border-b border-white/5 px-4 py-3.5 font-semibold text-center">Stamps</th>
                                    <th className="border-b border-white/5 px-4 py-3.5 font-semibold text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {customers.map((c) => (
                                    <tr key={c.id} className="border-b border-white/5 last:border-b-0 hover:bg-[#111009] transition">
                                        <td className="px-4 py-4 font-medium text-white">{c.name || "Unnamed customer"}</td>
                                        <td className="px-4 py-4 text-white/60 font-mono text-xs">{c.phone}</td>
                                        <td className="px-4 py-4 text-white/60">
                                            {c.createdAt ? new Date(c.createdAt).toLocaleDateString("en-NP", { day: 'numeric', month: 'short', year: 'numeric' }) : "—"}
                                        </td>
                                        <td className="px-4 py-4 text-center text-white/80 font-semibold">{c.totalStamps ?? 0}</td>
                                        <td className="px-4 py-4 text-right">
                                            <div className="flex justify-end items-center gap-2">
                                                <button
                                                    onClick={() => { window.location.href = `/admin/customers/${c.id}`; }}
                                                    className="inline-flex items-center justify-center rounded-lg border border-white/10 bg-[#111009] px-2.5 py-1.5 text-xs font-semibold text-white/85 hover:bg-white/10 hover:border-white/20 transition active:scale-[0.98]"
                                                >
                                                    Manage
                                                </button>
                                                <button
                                                    onClick={() => deleteCustomer(c.id)}
                                                    className="inline-flex items-center justify-center rounded-lg border border-red-500/20 bg-red-500/10 px-2.5 py-1.5 text-xs font-semibold text-red-200 hover:bg-red-500/20 hover:border-red-500/30 transition active:scale-[0.98]"
                                                >
                                                    Delete
                                                </button>
                                            </div>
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
