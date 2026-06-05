"use client";

import { useState } from "react";
import { useNotifications } from "@/components/ui/NotificationsProvider";

interface CustomerDetailClientProps {
    customerName: string;
    customerPhone: string;
    accountId: string;
}

export default function CustomerDetailClient({
    customerName,
    customerPhone,
    accountId,
}: CustomerDetailClientProps) {
    const [showPinModal, setShowPinModal] = useState(false);
    const [newPin, setNewPin] = useState("");
    const [pinSaving, setPinSaving] = useState(false);
    const { toast, confirm } = useNotifications();

    async function resetPin() {
        if (!/^\d{4}$/.test(newPin)) {
            toast("PIN must be exactly 4 digits", "error");
            return;
        }

        const ok = await confirm({
            title: "Reset Customer PIN",
            message: `Reset PIN for ${customerName}? They will need to use the new PIN to log in.`,
            confirmText: "Reset PIN",
            cancelText: "Cancel",
        });
        if (!ok) return;

        setPinSaving(true);
        try {
            const res = await fetch(`/api/admin/customer-accounts/reset-pin`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ customerId: accountId, newPin }),
            });
            const d = await res.json();
            if (d?.success) {
                toast("Customer PIN reset successfully", "success");
                setShowPinModal(false);
                setNewPin("");
            } else {
                toast(d?.error || d?.message || "PIN reset failed", "error");
            }
        } catch {
            toast("PIN reset failed", "error");
        } finally {
            setPinSaving(false);
        }
    }

    return (
        <>
            <button
                onClick={() => setShowPinModal(true)}
                className="rounded-lg border border-[#e8a24b]/25 bg-[#e8a24b]/10 px-3.5 py-1.5 text-xs font-semibold text-[#f7dca6] hover:bg-[#e8a24b]/20 transition active:scale-[0.98]"
            >
                Reset PIN
            </button>

            {/* PIN Reset Modal */}
            {showPinModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60  p-4">
                    <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#111009]  p-6 space-y-5 shadow-2xl">
                        <div>
                            <h3 className="text-lg font-bold text-white">Reset Customer PIN</h3>
                            <p className="mt-1.5 text-sm text-white/55">
                                Resetting PIN for <span className="font-semibold text-white">{customerName}</span>{" "}
                                <span className="font-mono text-xs text-white/45">({customerPhone})</span>
                            </p>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-[10px] uppercase tracking-wider text-white/45">
                                New 4-Digit PIN
                            </label>
                            <input
                                type="text"
                                maxLength={4}
                                inputMode="numeric"
                                value={newPin}
                                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ""))}
                                placeholder="0000"
                                className="w-full rounded-xl border border-white/10 bg-[#111009] px-4 py-3 text-center text-2xl font-mono font-bold text-white outline-none transition focus:border-[#e8a24b]/60 tracking-[0.3em]"
                            />
                            <p className="mt-2 text-[10px] text-white/40">
                                {newPin.length}/4 digits entered
                            </p>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => {
                                    setShowPinModal(false);
                                    setNewPin("");
                                }}
                                className="flex-1 rounded-xl border border-white/10 bg-[#111009] px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10 transition active:scale-[0.98]"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={resetPin}
                                disabled={pinSaving || newPin.length !== 4}
                                className="flex-1 rounded-xl bg-[#e8a24b] px-4 py-2.5 text-sm font-semibold text-[#0a0906] transition hover:bg-[#f7dca6] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {pinSaving ? "Resetting…" : "Reset PIN"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
