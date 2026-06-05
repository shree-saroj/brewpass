"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import UserForm from "@/components/admin/UserForm";
import { useNotifications } from "@/components/ui/NotificationsProvider";

export default function UsersPage() {
    const [users, setUsers] = useState<any[]>([]);
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(50);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("");
    const [roles, setRoles] = useState<any[]>([]);
    const { toast } = useNotifications();

    async function load(p = page, l = limit) {
        setLoading(true);
        try {
            const q = new URLSearchParams();
            q.set("page", String(p));
            q.set("limit", String(l));
            if (search) q.set("search", search);
            if (roleFilter) q.set("roleId", roleFilter);
            const res = await fetch(`/api/admin/users?${q.toString()}`);
            const d = await res.json();
            if (d.success) {
                const nextUsers = Array.isArray(d.data)
                    ? d.data
                    : Array.isArray(d.data?.data)
                        ? d.data.data
                        : [];
                setUsers(nextUsers);
            }
        } catch {
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        load(1, limit);
        fetch('/api/admin/roles').then(r => r.json()).then(d => {
            if (d.success) setRoles(d.data);
        });
    }, []);

    // Color helpers for role badges
    function getRoleBadgeStyle(roleName: string) {
        const lower = roleName?.toLowerCase() || "";
        if (lower.includes("super")) return "border-purple-500/30 bg-purple-500/10 text-purple-200";
        if (lower.includes("admin")) return "border-[#e8a24b]/35 bg-[#e8a24b]/10 text-[#f7dca6]";
        return "border-blue-500/30 bg-blue-500/10 text-blue-200";
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-white">Users & Admins</h1>
                <p className="text-sm text-white/55 mt-1">Manage administrative credentials, roles, and platform permissions.</p>
            </div>

            {/* Grid layout */}
            <div className="grid gap-6 lg:grid-cols-[1.7fr_1fr]">
                {/* Users List Column */}
                <div className="space-y-4">
                    {/* Search & Filter Bar */}
                    <div className="rounded-2xl border border-white/5 bg-[#111009] p-5">
                        <div className="flex flex-col gap-3 sm:flex-row">
                            <div className="relative flex-1">
                                <input
                                    placeholder="Search users..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="w-full rounded-xl border border-white/10 bg-[#111009] px-4 py-2.5 text-sm text-white placeholder-white/35 outline-none transition focus:border-[#e8a24b]/50 focus:ring-1 focus:ring-[#e8a24b]/50"
                                />
                                {search && (
                                    <button
                                        onClick={() => {
                                            setSearch("");
                                            load(1, limit);
                                        }}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 text-xs"
                                    >
                                        ✕
                                    </button>
                                )}
                            </div>

                            <select
                                value={roleFilter}
                                onChange={(e) => setRoleFilter(e.target.value)}
                                className="rounded-xl border border-white/10 bg-[#111009] px-4 py-2.5 text-sm text-white outline-none focus:border-[#e8a24b]/50"
                            >
                                <option value="">All roles</option>
                                {roles.map(r => (
                                    <option key={r.id} value={r.id}>{r.name}</option>
                                ))}
                            </select>

                            <button
                                onClick={() => load(1, limit)}
                                className="rounded-xl bg-[#e8a24b] px-5 py-2.5 text-sm font-semibold text-[#0a0906] transition hover:bg-[#f7dca6] active:scale-[0.98]"
                            >
                                Filter
                            </button>
                        </div>
                    </div>

                    {/* Table Box */}
                    <div className="rounded-2xl border border-white/10 bg-[#080707] overflow-hidden">
                        {loading && users.length === 0 ? (
                            <div className="py-12 text-center text-sm text-white/45">Loading users…</div>
                        ) : users.length === 0 ? (
                            <div className="py-12 text-center text-sm text-white/45">No administrative users found.</div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="min-w-full border-collapse text-left text-sm">
                                    <thead className="text-xs uppercase tracking-[0.16em] text-white/40 bg-white/[0.01]">
                                        <tr>
                                            <th className="border-b border-white/5 px-4 py-3.5 font-semibold">Username</th>
                                            <th className="border-b border-white/5 px-4 py-3.5 font-semibold">Role</th>
                                            <th className="border-b border-white/5 px-4 py-3.5 font-semibold">Status</th>
                                            <th className="border-b border-white/5 px-4 py-3.5 font-semibold">Permissions</th>
                                            <th className="border-b border-white/5 px-4 py-3.5 font-semibold text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {users.map((u) => (
                                            <tr key={u.id} className="border-b border-white/5 last:border-b-0 hover:bg-[#080707] transition">
                                                <td className="px-4 py-4 font-medium text-white">{u.username}</td>
                                                <td className="px-4 py-4">
                                                    <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-bold tracking-wider border ${getRoleBadgeStyle(u.role?.name)}`}>
                                                        {u.role?.name || "Unknown"}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-4">
                                                    {u.status === "ACTIVE" ? (
                                                        <span className="inline-flex items-center rounded-full border border-green-500/30 bg-green-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-green-200">
                                                            Active
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center rounded-full border border-red-500/30 bg-red-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-red-200">
                                                            Disabled
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-4 py-4 text-white/60 text-xs">
                                                    {u.role?.permissions && Array.isArray(u.role.permissions) && u.role.permissions.length > 0
                                                        ? u.role.permissions.slice(0, 3).join(", ") + (u.role.permissions.length > 3 ? "..." : "")
                                                        : "None"}
                                                </td>
                                                <td className="px-4 py-4 text-right">
                                                    <Link
                                                        href={`/admin/users/${u.id}`}
                                                        className="inline-flex items-center justify-center rounded-lg border border-white/10 bg-[#111009] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0f0f0d] hover:border-white/20 transition active:scale-[0.98]"
                                                    >
                                                        Manage
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>

                {/* Sidebar Creation Form Column */}
                <div>
                    <div className="rounded-2xl border border-white/5 bg-[#111009] p-6 space-y-4 sticky top-6">
                        <h2 className="text-lg font-semibold text-white border-b border-white/5 pb-3">Create User</h2>
                        <UserForm
                            onSaved={(u) => {
                                toast("User created successfully", "success");
                                load();
                            }}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
