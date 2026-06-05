"use client";
import React, { useState } from "react";
import Link from "next/link";
import CustomersList from "./CustomersList";
import ShopQrPrintModal from "./ShopQrPrintModal";
import { useNotifications } from "@/components/ui/NotificationsProvider";

type Shop = {
    id: string;
    name: string;
    email?: string | null;
    address?: string | null;
    phone?: string | null;
    plan?: string | null;
    planExpiresAt?: string | null;
    active?: boolean;
    adminNotes?: string | null;
    createdAt?: string | null;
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
            className="inline-flex items-center rounded-md px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider border"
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

export default function ShopDetail({ initialShop }: { initialShop: Shop }) {
    const [shop, setShop] = useState<Shop>(initialShop);
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [showQrModal, setShowQrModal] = useState(false);
    const { toast: showToast, confirm } = useNotifications();

    // Password reset state
    const [showPasswordReset, setShowPasswordReset] = useState(false);
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [passwordSaving, setPasswordSaving] = useState(false);

    // Send reset password link state
    const [sendingResetLink, setSendingResetLink] = useState(false);

    // Form inputs state
    const [editForm, setEditForm] = useState({
        name: shop.name,
        email: shop.email || "",
        address: shop.address || "",
        phone: shop.phone || "",
        adminNotes: shop.adminNotes || "",
    });

    function printQr() {
        setShowQrModal(true);
    }

    async function saveChanges() {
        setSaving(true);
        setError("");
        try {
            const body: any = {
                shopId: shop.id,
                shopInfo: {
                    name: editForm.name,
                    email: editForm.email,
                    address: editForm.address,
                    phone: editForm.phone,
                },
                adminNotes: editForm.adminNotes,
                active: shop.active,
                plan: shop.plan,
            };
            const res = await fetch(`/api/admin/shops`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });
            const d = await res.json();
            if (d?.success) {
                setShop((prev) => ({ ...prev, ...d.data }));
                setEditing(false);
                showToast("Shop saved", "success");
            } else {
                setError(d?.error || "Save failed");
                showToast(d?.error || "Save failed", "error");
            }
        } catch (e) {
            setError("Save failed");
            showToast("Save failed", "error");
        } finally {
            setSaving(false);
        }
    }

    async function sendPasswordResetLink() {
        const ok = await confirm({
            title: "Send Password Reset Link",
            message: `Send password reset link to ${shop.email}?`,
            confirmText: "Send Link",
            cancelText: "Cancel",
        });
        if (!ok) return;

        setSendingResetLink(true);
        try {
            const res = await fetch(`/api/admin/shops/send-reset-password`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ shopId: shop.id }),
            });
            const d = await res.json();
            if (d?.success) {
                showToast(`Reset link sent to ${shop.email}`, "success");
            } else {
                showToast(d?.message || d?.error || "Failed to send reset link", "error");
            }
        } catch (e) {
            showToast("Failed to send reset link", "error");
        } finally {
            setSendingResetLink(false);
        }
    }

    async function deleteShop() {
        const ok = await confirm({
            title: "Delete shop",
            message: "Delete this shop? This action is irreversible and requires SUPERADMIN.",
            confirmText: "Delete",
            cancelText: "Cancel"
        });
        if (!ok) return;
        try {
            const res = await fetch(`/api/admin/shops`, {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ shopId: shop.id }),
            });
            const d = await res.json();
            if (d?.success) {
                showToast("Shop deleted", "success");
                window.location.href = "/admin/shops";
            } else {
                setError(d?.error || "Delete failed");
                showToast(d?.error || "Delete failed", "error");
            }
        } catch (e) {
            setError("Delete failed");
            showToast("Delete failed", "error");
        }
    }

    async function quickAction(updates: Record<string, unknown>, msg?: string) {
        setSaving(true);
        setError("");
        try {
            const res = await fetch(`/api/admin/shops`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ shopId: shop.id, ...updates }),
            });
            const d = await res.json();
            if (d?.success) {
                setShop((prev) => ({ ...prev, ...d.data }));
                if (msg) showToast(msg, "success");
            } else {
                setError(d?.error || "Operation failed");
                showToast(d?.error || "Operation failed", "error");
            }
        } catch (e) {
            setError("Operation failed");
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="space-y-6">
            {/* Breadcrumb */}
            <Link
                href="/admin/shops"
                className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-white/50 hover:text-white transition"
            >
                ← Back to shops
            </Link>

            {/* Header section */}
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <h1 className="text-3xl font-extrabold text-white tracking-tight">{shop.name}</h1>
                    <p className="text-sm text-white/55 mt-1">
                        ID: <span className="font-mono text-xs text-white/70">{shop.id}</span> · Created {shop.createdAt ? new Date(shop.createdAt).toLocaleDateString() : "—"}
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    {shop.active ? (
                        <span className="inline-flex items-center rounded-full border border-green-500/35 bg-green-500/10 px-3 py-1 text-xs font-semibold text-green-200">
                            Active
                        </span>
                    ) : (
                        <span className="inline-flex items-center rounded-full border border-red-500/35 bg-red-500/10 px-3 py-1 text-xs font-semibold text-red-200">
                            Suspended
                        </span>
                    )}
                    <PlanBadge plan={shop.plan || "free"} />
                </div>
            </div>

            {error && (
                <div className="rounded-xl border border-red-500/20 bg-red-950/20 px-4 py-3 text-sm text-red-200">
                    {error}
                </div>
            )}

            {/* Main cards grid */}
            <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
                {/* Left Card: Details / Form */}
                <div className="rounded-2xl border border-white/10 bg-[#111009]  p-6 space-y-6 shadow-sm">
                    <div className="flex items-center justify-between border-b border-white/5 pb-4">
                        <h2 className="text-lg font-semibold text-white">Shop Information</h2>
                        {!editing && (
                            <button
                                onClick={() => {
                                    setEditForm({
                                        name: shop.name,
                                        email: shop.email || "",
                                        address: shop.address || "",
                                        phone: shop.phone || "",
                                        adminNotes: shop.adminNotes || "",
                                    });
                                    setEditing(true);
                                }}
                                className="inline-flex items-center justify-center rounded-lg border border-white/10 bg-[#111009] px-3.5 py-1.5 text-xs font-semibold text-white/80 hover:bg-white/10 hover:border-white/20 transition active:scale-[0.98]"
                            >
                                Edit details
                            </button>
                        )}
                    </div>

                    {editing ? (
                        <div className="space-y-4">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-xs uppercase tracking-wider text-white/50">Shop Name</label>
                                    <input
                                        value={editForm.name}
                                        onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                        className="w-full rounded-xl border border-white/10 bg-black/35 px-4 py-2.5 text-sm text-white placeholder-white/35 outline-none transition focus:border-[#e8a24b]/50"
                                    />
                                </div>
                                <div>
                                    <label className="mb-2 block text-xs uppercase tracking-wider text-white/50">Email</label>
                                    <input
                                        type="email"
                                        value={editForm.email}
                                        onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                                        className="w-full rounded-xl border border-white/10 bg-black/35 px-4 py-2.5 text-sm text-white placeholder-white/35 outline-none transition focus:border-[#e8a24b]/50"
                                    />
                                </div>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-xs uppercase tracking-wider text-white/50">Phone</label>
                                    <input
                                        value={editForm.phone}
                                        onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                                        className="w-full rounded-xl border border-white/10 bg-black/35 px-4 py-2.5 text-sm text-white placeholder-white/35 outline-none transition focus:border-[#e8a24b]/50"
                                    />
                                </div>
                                <div>
                                    <label className="mb-2 block text-xs uppercase tracking-wider text-white/50">Address</label>
                                    <input
                                        value={editForm.address}
                                        onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                                        className="w-full rounded-xl border border-white/10 bg-black/35 px-4 py-2.5 text-sm text-white placeholder-white/35 outline-none transition focus:border-[#e8a24b]/50"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-2 block text-xs uppercase tracking-wider text-white/50">Admin Notes</label>
                                <textarea
                                    value={editForm.adminNotes}
                                    onChange={(e) => setEditForm({ ...editForm, adminNotes: e.target.value })}
                                    rows={4}
                                    className="w-full rounded-xl border border-white/10 bg-black/35 px-4 py-2.5 text-sm text-white placeholder-white/35 outline-none transition focus:border-[#e8a24b]/50"
                                />
                            </div>

                            <div className="flex gap-2 pt-2">
                                <button
                                    disabled={saving}
                                    onClick={saveChanges}
                                    className="rounded-xl bg-[#e8a24b] px-4 py-2.5 text-sm font-semibold text-[#0a0906] transition hover:bg-[#f7dca6] active:scale-[0.98] disabled:opacity-50"
                                >
                                    {saving ? "Saving…" : "Save Changes"}
                                </button>
                                <button
                                    onClick={() => setEditing(false)}
                                    className="rounded-xl border border-white/10 bg-[#111009] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/10 active:scale-[0.98]"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="grid gap-6 sm:grid-cols-2">
                            <div className="space-y-4">
                                <div>
                                    <div className="text-xs uppercase tracking-wider text-white/45">Email</div>
                                    <div className="mt-1.5 text-sm text-white font-medium">{shop.email || "—"}</div>
                                </div>
                                <div>
                                    <div className="text-xs uppercase tracking-wider text-white/45">Phone</div>
                                    <div className="mt-1.5 text-sm text-white font-medium">{shop.phone || "—"}</div>
                                </div>
                                <div>
                                    <div className="text-xs uppercase tracking-wider text-white/45">Address</div>
                                    <div className="mt-1.5 text-sm text-white font-medium">{shop.address || "—"}</div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <div className="text-xs uppercase tracking-wider text-white/45">Plan Expiry Date</div>
                                    <div className="mt-1.5 text-sm text-white font-medium">
                                        {shop.planExpiresAt ? new Date(shop.planExpiresAt).toLocaleDateString() : "—"}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-xs uppercase tracking-wider text-white/45">Admin Notes</div>
                                    <div className="mt-1.5 rounded-xl border border-white/5 bg-black/25 p-3.5 text-sm text-white/70 leading-relaxed whitespace-pre-wrap min-h-[100px]">
                                        {shop.adminNotes || "No admin notes added."}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Card: Quick Actions */}
                <div className="rounded-2xl border border-white/10 bg-[#111009]  p-6 space-y-6 shadow-sm">
                    <h2 className="text-lg font-semibold text-white border-b border-white/5 pb-4">Actions & Management</h2>

                    <div className="space-y-4">
                        {/* Plan Switcher */}
                        <div className="flex flex-col gap-2">
                            <label className="text-xs uppercase tracking-wider text-white/45">Plan Level</label>
                            <select
                                value={shop.plan || ""}
                                onChange={(e) => quickAction({ plan: e.target.value }, `Plan changed to ${e.target.value}`)}
                                className="w-full rounded-xl border border-white/10 bg-[#111009] px-4 py-2.5 text-sm text-white outline-none focus:border-[#e8a24b]/50"
                            >
                                <option value="">Select plan</option>
                                <option value="free">Free</option>
                                <option value="basic">Basic</option>
                                <option value="pro">Pro</option>
                            </select>
                        </div>

                        {/* Renewals */}
                        <div className="grid grid-cols-2 gap-2">
                            <button
                                onClick={() => quickAction({ renewMonths: 1 }, "Renewed 1 month")}
                                className="rounded-xl border border-white/10 bg-[#111009] px-3 py-2.5 text-xs font-semibold text-white hover:bg-white/10 transition active:scale-[0.98]"
                            >
                                Renew +1m
                            </button>
                            <button
                                onClick={() => quickAction({ renewMonths: 3 }, "Renewed 3 months")}
                                className="rounded-xl border border-white/10 bg-[#111009] px-3 py-2.5 text-xs font-semibold text-white hover:bg-white/10 transition active:scale-[0.98]"
                            >
                                Renew +3m
                            </button>
                        </div>

                        <button
                            onClick={() => quickAction({ grantTrial: true }, "Granted 14-day trial")}
                            className="w-full rounded-xl border border-white/10 bg-[#111009] px-3 py-2.5 text-xs font-semibold text-white hover:bg-white/10 transition active:scale-[0.98]"
                        >
                            Grant 14-Day Trial
                        </button>

                        <div className="flex gap-2">
                            <button
                                onClick={() => quickAction({ active: !shop.active }, shop.active ? "Deactivated" : "Activated")}
                                className={`flex-1 rounded-xl px-4 py-2.5 text-xs font-semibold transition active:scale-[0.98] ${shop.active
                                    ? "border border-red-500/20 bg-red-500/10 text-red-200 hover:bg-red-500/20"
                                    : "border border-green-500/20 bg-green-500/10 text-green-200 hover:bg-green-500/20"
                                    }`}
                            >
                                {shop.active ? "Deactivate Shop" : "Activate Shop"}
                            </button>
                            <button
                                onClick={printQr}
                                className="rounded-xl border border-white/10 bg-[#111009] px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/10 transition active:scale-[0.98]"
                            >
                                QR Poster
                            </button>
                        </div>

                        {/* Password Reset */}
                        <div className="border-t border-white/5 pt-4 space-y-3">
                            <button
                                onClick={() => setShowPasswordReset(!showPasswordReset)}
                                className="w-full rounded-xl border border-white/10 bg-[#111009] px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/10 transition active:scale-[0.98] flex items-center justify-between"
                            >
                                <span>Reset Dashboard Password</span>
                                <span className="text-white/40">{showPasswordReset ? "▲" : "▼"}</span>
                            </button>

                            {showPasswordReset && (
                                <div className="rounded-xl border border-white/5 bg-black/25 p-4 space-y-3">
                                    <div>
                                        <label className="mb-1.5 block text-[10px] uppercase tracking-wider text-white/45">New Password</label>
                                        <input
                                            type="password"
                                            value={newPassword}
                                            onChange={(e) => setNewPassword(e.target.value)}
                                            placeholder="Min 6 characters"
                                            className="w-full rounded-xl border border-white/10 bg-black/35 px-4 py-2.5 text-sm text-white placeholder-white/35 outline-none transition focus:border-[#e8a24b]/50"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1.5 block text-[10px] uppercase tracking-wider text-white/45">Confirm Password</label>
                                        <input
                                            type="password"
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            placeholder="Repeat password"
                                            className="w-full rounded-xl border border-white/10 bg-black/35 px-4 py-2.5 text-sm text-white placeholder-white/35 outline-none transition focus:border-[#e8a24b]/50"
                                        />
                                    </div>
                                    <button
                                        disabled={passwordSaving || newPassword.length < 6 || newPassword !== confirmPassword}
                                        onClick={async () => {
                                            if (newPassword.length < 6) {
                                                showToast("Password must be at least 6 characters", "error");
                                                return;
                                            }
                                            if (newPassword !== confirmPassword) {
                                                showToast("Passwords do not match", "error");
                                                return;
                                            }
                                            setPasswordSaving(true);
                                            try {
                                                const res = await fetch(`/api/admin/shops`, {
                                                    method: "PATCH",
                                                    headers: { "Content-Type": "application/json" },
                                                    body: JSON.stringify({ shopId: shop.id, newPassword }),
                                                });
                                                const d = await res.json();
                                                if (d?.success) {
                                                    showToast("Dashboard password reset successfully", "success");
                                                    setNewPassword("");
                                                    setConfirmPassword("");
                                                    setShowPasswordReset(false);
                                                } else {
                                                    showToast(d?.error || "Password reset failed", "error");
                                                }
                                            } catch {
                                                showToast("Password reset failed", "error");
                                            } finally {
                                                setPasswordSaving(false);
                                            }
                                        }}
                                        className="w-full rounded-xl bg-[#e8a24b] px-4 py-2.5 text-sm font-semibold text-[#0a0906] transition hover:bg-[#f7dca6] active:scale-[0.98] disabled:opacity-40"
                                    >
                                        {passwordSaving ? "Resetting…" : "Reset Password"}
                                    </button>
                                </div>
                            )}

                            {/* Send Password Reset Link */}
                            <button
                                onClick={sendPasswordResetLink}
                                disabled={sendingResetLink}
                                className="w-full rounded-xl border border-[#e8a24b]/25 bg-[#e8a24b]/10 px-4 py-2.5 text-xs font-semibold text-[#f7dca6] hover:bg-[#e8a24b]/20 transition active:scale-[0.98] disabled:opacity-50"
                            >
                                {sendingResetLink ? "Sending…" : "Send Password Reset Link"}
                            </button>
                        </div>

                        <div className="border-t border-white/5 pt-4">
                            <button
                                onClick={deleteShop}
                                className="w-full rounded-xl border border-red-500/20 bg-red-950/20 px-4 py-2.5 text-xs font-bold text-red-300 hover:bg-red-900/30 transition active:scale-[0.98]"
                            >
                                Delete Shop
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {showQrModal && (
                <ShopQrPrintModal
                    shop={{ id: shop.id, name: shop.name }}
                    onClose={() => setShowQrModal(false)}
                />
            )}

            {/* Customers table */}
            <div id="shop-customers" className="rounded-2xl border border-white/10 bg-[#111009]  p-6 shadow-sm">
                <CustomersList shopId={shop.id} />
            </div>
        </div>
    );
}
