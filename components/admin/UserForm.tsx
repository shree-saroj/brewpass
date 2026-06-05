"use client";
import React, { useState, useEffect } from "react";
import { useNotifications } from "@/components/ui/NotificationsProvider";
import { Loader2 } from "lucide-react";

export default function UserForm({
    initial,
    onSaved,
}: {
    initial?: any;
    onSaved?: (user: any) => void;
}) {
    const [username, setUsername] = useState(initial?.username || "");
    const [password, setPassword] = useState("");
    const [roleId, setRoleId] = useState(initial?.roleId || "");
    const [status, setStatus] = useState(initial?.status || "ACTIVE");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [roles, setRoles] = useState<any[]>([]);

    const { toast } = useNotifications();

    useEffect(() => {
        async function fetchRoles() {
            try {
                const res = await fetch('/api/admin/roles');
                const d = await res.json();
                if (d.success) {
                    setRoles(d.data);
                    if (!initial?.roleId && d.data.length > 0) {
                        setRoleId(d.data[0].id);
                    }
                }
            } catch (e) {
                console.error(e);
            }
        }
        fetchRoles();
    }, [initial]);

    async function submit(e?: React.FormEvent) {
        if (e) e.preventDefault();
        setSaving(true);
        setError("");
        try {
            if (initial?.id) {
                const body: any = { roleId, status };
                if (password) body.password = password;
                const res = await fetch(`/api/admin/users/${initial.id}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(body),
                });
                const d = await res.json();
                if (d.success) {
                    onSaved?.(d.data);
                    toast("User updated", "success");
                } else {
                    setError(d.error || "Save failed");
                    toast(d.error || "Save failed", "error");
                }
            } else {
                const res = await fetch(`/api/admin/users`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ username, password, roleId }),
                });
                const d = await res.json();
                if (d.success) {
                    onSaved?.(d.data);
                    setUsername("");
                    setPassword("");
                    if (roles.length > 0) setRoleId(roles[0].id);
                    toast("User created", "success");
                } else {
                    setError(d.error || "Create failed");
                    toast(d.error || "Create failed", "error");
                }
            }
        } catch (e) {
            setError("Request failed");
            toast("Request failed", "error");
        } finally {
            setSaving(false);
        }
    }

    return (
        <form onSubmit={submit} className="space-y-4">
            {!initial?.id && (
                <div>
                    <label className="mb-1.5 block text-xs uppercase tracking-wider text-white/50">Username</label>
                    <input
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="john_doe"
                        className="w-full rounded-xl border border-white/10 bg-[#111009] px-4 py-2.5 text-sm text-white placeholder-white/35 outline-none transition focus:border-[#e8a24b]/50"
                        required
                    />
                </div>
            )}
            <div>
                <label className="mb-1.5 block text-xs uppercase tracking-wider text-white/50">
                    {initial?.id ? "New password (optional)" : "Password"}
                </label>
                <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-white/10 bg-[#111009] px-4 py-2.5 text-sm text-white placeholder-white/35 outline-none transition focus:border-[#e8a24b]/50"
                    required={!initial?.id}
                />
            </div>

            <div className="grid gap-4 grid-cols-2">
                <div>
                    <label className="mb-1.5 block text-xs uppercase tracking-wider text-white/50">Role</label>
                    <select
                        value={roleId}
                        onChange={(e) => setRoleId(e.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-[#111009] px-4 py-2.5 text-sm text-white outline-none focus:border-[#e8a24b]/50"
                        required
                    >
                        {roles.map(r => (
                            <option key={r.id} value={r.id}>{r.name}</option>
                        ))}
                    </select>
                </div>

                {initial?.id && (
                    <div>
                        <label className="mb-1.5 block text-xs uppercase tracking-wider text-white/50">Status</label>
                        <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                            className="w-full rounded-xl border border-white/10 bg-[#111009] px-4 py-2.5 text-sm text-white outline-none focus:border-[#e8a24b]/50"
                        >
                            <option value="ACTIVE">ACTIVE</option>
                            <option value="DISABLED">DISABLED</option>
                        </select>
                    </div>
                )}
            </div>

            {error && (
                <div className="rounded-xl border border-red-500/20 bg-red-950/20 px-4 py-2.5 text-sm text-red-200">
                    {error}
                </div>
            )}

            <div className="flex gap-2 pt-2">
                <button
                    type="submit"
                    disabled={saving || (!roleId && roles.length > 0)}
                    className="flex flex-1 justify-center rounded-xl bg-[#e8a24b] px-4 py-2.5 text-sm font-semibold text-[#0a0906] transition hover:bg-[#f7dca6] active:scale-[0.98] disabled:opacity-50 items-center gap-2"
                >
                    {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                    {saving ? "Saving…" : initial?.id ? "Save Details" : "Create User"}
                </button>
            </div>
        </form>
    );
}
