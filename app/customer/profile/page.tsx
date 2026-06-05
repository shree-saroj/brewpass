"use client";
// app/customer/profile/page.tsx

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Star, BookOpen, Sparkles, User, X, CheckCircle } from "lucide-react";

interface Account {
  id: string;
  name: string;
  phone: string;
  createdAt: string;
}

export default function CustomerProfilePage() {
  const router = useRouter();
  const [account, setAccount] = useState<Account | null>(null);
  const [loading, setLoading] = useState(true);

  const [editName, setEditName] = useState(false);
  const [nameVal, setNameVal] = useState("");
  const [nameSaving, setNameSaving] = useState(false);
  const [nameMsg, setNameMsg] = useState("");

  const [showPinForm, setShowPinForm] = useState(false);
  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [pinSaving, setPinSaving] = useState(false);
  const [pinError, setPinError] = useState("");

  const [showDelete, setShowDelete] = useState(false);
  const [expandDelete, setExpandDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [toast, setToast] = useState("");
  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  }

  useEffect(() => {
    fetch("/api/customer-auth/me", { credentials: "include" })
      .then((r) => r.json())
      .then((d) => {
        if (!d.success) { router.replace("/customer/auth"); return; }
        setAccount(d.data);
        setNameVal(d.data.name);
      })
      .finally(() => setLoading(false));
  }, [router]);

  async function saveName() {
    if (!nameVal.trim()) return;
    setNameSaving(true);
    setNameMsg("");
    try {
      const res = await fetch("/api/customer-auth/profile", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: nameVal }),
      });
      const d = await res.json();
      if (d.success) { setAccount(d.data); setEditName(false); showToast("✓ Name updated"); }
      else setNameMsg(d.error || "Update failed");
    } catch { setNameMsg("Something went wrong"); }
    finally { setNameSaving(false); }
  }

  async function savePin() {
    if (newPin !== confirmPin) { setPinError("PINs do not match"); return; }
    if (!/^\d{4}$/.test(newPin)) { setPinError("PIN must be exactly 4 digits"); return; }
    setPinSaving(true); setPinError("");
    try {
      const res = await fetch("/api/customer-auth/profile", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPin, newPin }),
      });
      const d = await res.json();
      if (d.success) { setShowPinForm(false); setCurrentPin(""); setNewPin(""); setConfirmPin(""); showToast("✓ PIN changed"); }
      else setPinError(d.error || "Failed to change PIN");
    } catch { setPinError("Something went wrong"); }
    finally { setPinSaving(false); }
  }

  async function handleLogout() {
    await fetch("/api/customer-auth/logout", { method: "POST" });
    window.location.href = "/customer/auth";
  }

  async function handleDelete() {
    setDeleting(true);
    try { await fetch("/api/customer-auth/profile", { method: "DELETE" }); window.location.href = "/customer/auth"; }
    catch { showToast("Delete failed"); }
    finally { setDeleting(false); }
  }

  const inp = "w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-white text-lg focus:outline-none focus:border-[#D4A574]/50 transition-colors placeholder:text-white/25 font-inherit";

  if (loading) return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <div className="text-gray-500">Loading…</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-black text-white pb-24">
      {/* Toast */}
      {toast && (
        <div className="fixed top-6 right-6 z-50 bg-green-700 text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-2">
          <CheckCircle className="w-4 h-4" />
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="bg-gradient-to-br from-[#4A3828] via-[#3A2818] to-[#2A1818] px-6 pt-8 pb-6 mb-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-[#D4A574]/10 rounded-full blur-3xl" />
        <div className="relative z-10 max-w-2xl mx-auto">
          <div className="flex items-center gap-3 mb-2">
            <User className="w-8 h-8 text-[#D4A574]" />
            <h1 className="text-3xl font-bold">
              <span className="text-[#D4A574]">My</span> Profile
            </h1>
          </div>
          <p className="text-gray-400 text-sm">Manage your BrewPass account</p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6">

        {/* User Info Card */}
        <div className="bg-gradient-to-br from-[#4A3828] via-[#3A2818] to-[#2A1818] rounded-2xl p-6 border border-[#6A5848] mb-6">
          <div className="flex items-center gap-5">
            <div className="bg-[#D4A574] rounded-full w-24 h-24 flex items-center justify-center shadow-xl">
              <span className="text-[#1A1A1A] text-4xl">{account?.name.charAt(0).toUpperCase() || "B"}</span>
            </div>
            <div className="flex-1">
              <h2 className="text-2xl mb-2">{account?.name}</h2>
              <p className="text-gray-300 text-sm mb-1">{account?.phone}</p>
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-[#D4A574]" />
                <span className="text-sm text-gray-400">
                  Member since{" "}
                  {account?.createdAt
                    ? new Date(account.createdAt).toLocaleDateString("en-NP", { month: "long", year: "numeric" })
                    : "—"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Account Settings */}
        <div className="mb-6">
          <h3 className="text-lg mb-4 text-gray-300">Account Settings</h3>

          {/* Display Name */}
          <div className="bg-[#1A1A1A] rounded-2xl border border-[#2A2A2A] mb-3 overflow-hidden">
            <div className="p-5">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <h4 className="text-base mb-1">Display Name</h4>
                  {!editName && <p className="text-gray-400 text-sm">{account?.name}</p>}
                </div>
                <button
                  onClick={() => { setEditName((f) => !f); setNameMsg(""); }}
                  className="bg-[#4A3828] hover:bg-[#5A4838] text-[#D4A574] rounded-xl px-5 py-2 text-sm transition-colors"
                >
                  {editName ? "Cancel" : "Edit"}
                </button>
              </div>
              {editName && (
                <div className="mt-4 flex flex-col gap-3">
                  <input value={nameVal} onChange={(e) => setNameVal(e.target.value)} placeholder="Your name" className={inp} autoFocus />
                  {nameMsg && <p className="text-red-400 text-sm">{nameMsg}</p>}
                  <button onClick={saveName} disabled={nameSaving || !nameVal.trim()} className="w-full bg-gradient-to-r from-[#4A3828] to-[#5A4838] text-white rounded-xl py-3 font-medium disabled:opacity-60 transition-opacity">
                    {nameSaving ? "Saving…" : "Save Name"}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Phone Number */}
          <div className="bg-[#1A1A1A] rounded-2xl border border-[#2A2A2A] mb-3">
            <div className="p-5 flex items-center justify-between">
              <div className="flex-1">
                <h4 className="text-base mb-1">Phone Number</h4>
                <p className="text-gray-400 text-sm">{account?.phone}</p>
              </div>
              <span className="text-gray-500 text-xs px-3 py-1 bg-[#0A0A0A] rounded-lg border border-[#2A2A2A]">Verified</span>
            </div>
          </div>

          {/* Change PIN */}
          <div className="bg-[#1A1A1A] rounded-2xl border border-[#2A2A2A] mb-3 overflow-hidden">
            <div className="p-5">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <h4 className="text-base mb-1">Security PIN</h4>
                  {!showPinForm && <p className="text-gray-400 text-sm">•••• (4-digit PIN)</p>}
                </div>
                <button
                  onClick={() => { setShowPinForm((f) => !f); setPinError(""); setCurrentPin(""); setNewPin(""); setConfirmPin(""); }}
                  className="bg-[#4A3828] hover:bg-[#5A4838] text-[#D4A574] rounded-xl px-5 py-2 text-sm transition-colors"
                >
                  {showPinForm ? "Cancel" : "Change"}
                </button>
              </div>
              {showPinForm && (
                <div className="mt-4 flex flex-col gap-3">
                  {[
                    { label: "Current PIN", value: currentPin, set: setCurrentPin },
                    { label: "New PIN", value: newPin, set: setNewPin },
                    { label: "Confirm New PIN", value: confirmPin, set: setConfirmPin },
                  ].map(({ label, value, set }) => (
                    <div key={label}>
                      <label className="block text-xs text-gray-500 uppercase tracking-wider mb-2">{label}</label>
                      <input
                        type="password"
                        value={value}
                        onChange={(e) => set(e.target.value.replace(/\D/g, "").slice(0, 4))}
                        placeholder="••••"
                        maxLength={4}
                        inputMode="numeric"
                        className={`${inp} text-center text-3xl tracking-widest`}
                      />
                    </div>
                  ))}
                  {pinError && <p className="text-red-400 text-sm">{pinError}</p>}
                  <button onClick={savePin} disabled={pinSaving || !currentPin || !newPin || !confirmPin} className="w-full bg-gradient-to-r from-[#4A3828] to-[#5A4838] text-white rounded-xl py-3 font-medium disabled:opacity-60">
                    {pinSaving ? "Changing…" : "Change PIN"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mb-6">
          <h3 className="text-lg mb-4 text-gray-300">Actions</h3>

          <button
            onClick={() => router.push("/customer/guide")}
            className="w-full bg-gradient-to-r from-blue-900/30 to-blue-800/20 hover:from-blue-800/40 hover:to-blue-700/30 border border-blue-500/30 hover:border-blue-500/50 rounded-2xl py-5 mb-3 flex items-center justify-center gap-2 text-base transition-all"
          >
            <BookOpen className="w-5 h-5 text-blue-400" />
            <span className="text-blue-300">How to Use BrewPass</span>
          </button>

          <button
            onClick={handleLogout}
            className="w-full bg-[#1A1A1A] hover:bg-[#2A2A2A] border border-[#2A2A2A] rounded-2xl py-5 mb-3 flex items-center justify-center gap-2 text-base transition-all"
          >
            <User className="w-5 h-5" />
            Sign Out
          </button>
        </div>

        {/* Hidden Danger Zone */}
        <div className="mt-8 pt-8 border-t border-white/5">
          {!expandDelete ? (
            <button
              onClick={() => setExpandDelete(true)}
              className="text-gray-700 hover:text-red-900/50 text-[10px] uppercase tracking-widest font-black transition-colors mx-auto block"
            >
              Advanced Account Settings
            </button>
          ) : (
            <div className="bg-red-950/10 border border-red-900/20 rounded-2xl p-6 animate-in slide-in-from-top-2 duration-300">
              <div className="flex items-start gap-3 mb-4">
                <div className="bg-red-500/10 rounded-lg p-2">
                  <X className="w-4 h-4 text-red-500/50" />
                </div>
                <div>
                  <h3 className="text-red-500/50 text-sm font-bold mb-1">Delete Account</h3>
                  <p className="text-gray-600 text-[11px] leading-relaxed">
                    Permanently deletes your BrewPass account and removes all your data.
                    Your stamps at individual cafés will not be affected.
                  </p>
                </div>
              </div>
              
              {!showDelete ? (
                <button
                  onClick={() => setShowDelete(true)}
                  className="w-full bg-red-500/5 hover:bg-red-500/10 border border-red-500/20 text-red-500/40 hover:text-red-500/60 rounded-xl px-4 py-3 text-xs font-bold transition-all"
                >
                  Delete My Account
                </button>
              ) : (
                <div className="flex gap-3">
                  <button onClick={() => setShowDelete(false)} className="flex-1 bg-white/5 border border-white/10 rounded-xl py-3 text-xs text-gray-500">Cancel</button>
                  <button onClick={handleDelete} disabled={deleting} className="flex-1 bg-red-600 hover:bg-red-700 text-white rounded-xl py-3 text-xs font-bold disabled:opacity-70">
                    {deleting ? "Deleting…" : "Yes, Delete"}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <p className="text-center text-gray-600 text-xs mt-8 uppercase tracking-wider">BrewPass Nepal 🇳🇵</p>
      </div>
    </div>
  );
}
