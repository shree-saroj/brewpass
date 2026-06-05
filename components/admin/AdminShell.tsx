"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { getRoutePermission, hasPermission } from "@/lib/admin-permissions";

const navigation = [
    { href: "/admin", label: "Overview" },
    { href: "/admin/shops", label: "Shops" },
    { href: "/admin/customers", label: "Customers" },
    { href: "/admin/roles", label: "Roles" },
    { href: "/admin/users", label: "Users" },
    { href: "/admin/emojis", label: "Emojis" },
    { href: "/admin/waitlist", label: "Waitlist" },
    { href: "/admin/menu-images", label: "Menu Images" },
];

function isActive(href: string, pathname: string) {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname.startsWith(`${href}/`);
}

export default function AdminShell({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
    const [loggingOut, setLoggingOut] = useState(false);
    const [session, setSession] = useState<null | { id: string; username: string; role: { name: string; permissions: string[] } }>(null);
    const [loadingSession, setLoadingSession] = useState(true);

    useEffect(() => {
        let active = true;

        async function loadSession() {
            try {
                const res = await fetch("/api/admin/me");
                const data = await res.json();
                if (!active) return;
                if (!data?.success) {
                    router.replace("/admin/login");
                    return;
                }
                setSession(data.data);
            } catch {
                if (active) router.replace("/admin/login");
            } finally {
                if (active) setLoadingSession(false);
            }
        }

        loadSession();

        return () => {
            active = false;
        };
    }, [router]);

    const routePermission = useMemo(() => getRoutePermission(pathname), [pathname]);
    const canAccessRoute = !routePermission || hasPermission(session, routePermission);
    const visibleNavigation = useMemo(
        () => navigation.filter((item) => {
            const permission = getRoutePermission(item.href);
            return !permission || hasPermission(session, permission);
        }),
        [session]
    );

    async function handleLogout() {
        setLoggingOut(true);
        try {
            await fetch("/api/admin/logout", { method: "POST" });
            router.replace("/admin/login");
            router.refresh();
        } catch {
            setLoggingOut(false);
        }
    }

    return (
        <div className="min-h-screen bg-[#0a0906] text-[#f5ede0]">
            <div className="mx-auto min-h-screen max-w-[1800px]">
                <aside className="fixed inset-y-0 left-0 z-40 hidden h-screen w-72 shrink-0 overflow-y-auto border-r border-white/10 bg-[#111009] px-5 py-6 lg:flex lg:flex-col shadow-lg">
                    <div className="mb-8">
                        <div className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#b8935e]">
                            BrewPass
                        </div>
                        <h1 className="mt-2 text-2xl font-semibold text-white">Admin</h1>
                    </div>

                    <nav className="flex flex-col gap-1.5">
                        {visibleNavigation.map((item) => {
                            const active = isActive(item.href, pathname);
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`rounded-xl border px-4 py-3 text-sm font-medium transition-all ${active
                                        ? "border-[#e8a24b]/50 bg-[#e8a24b]/12 text-[#f7dca6] shadow-[0_0_0_1px_rgba(232,162,75,0.15)]"
                                        : "border-transparent text-white/75 hover:border-white/10 hover:bg-white/10 hover:text-white"
                                        }`}
                                >
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>

                    <button
                        onClick={handleLogout}
                        disabled={loggingOut}
                        className="mt-auto rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-200 transition-all hover:border-red-500/30 hover:bg-red-500/20 active:scale-[0.98] disabled:opacity-50"
                    >
                        {loggingOut ? "Logging out…" : "Logout"}
                    </button>
                </aside>

                <div className="flex min-w-0 flex-1 flex-col lg:pl-72">
                    <header className="border-b border-white/10 bg-[#080707] px-4 py-4 lg:px-8">
                        <div className="flex items-center justify-between gap-4">
                            <div className="min-w-0">
                                <div className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#b8935e] lg:hidden">
                                    BrewPass Admin
                                </div>
                                <h2 className="truncate text-lg font-semibold text-white lg:text-xl">
                                    {[...visibleNavigation].reverse().find((item) => isActive(item.href, pathname))?.label || "Overview"}
                                </h2>
                            </div>

                            <button
                                onClick={handleLogout}
                                disabled={loggingOut}
                                className="rounded-full border border-red-500/20 bg-red-500/10 px-4 py-1.5 text-xs font-medium text-red-200 transition-all hover:border-red-500/30 hover:bg-red-500/20 active:scale-[0.98] disabled:opacity-50 lg:hidden"
                            >
                                {loggingOut ? "…" : "Logout"}
                            </button>
                        </div>

                        <div className="mt-4 flex gap-2 overflow-x-auto pb-1 lg:hidden">
                            {visibleNavigation.map((item) => {
                                const active = isActive(item.href, pathname);
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={`whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium ${active
                                            ? "border-[#e8a24b]/50 bg-[#1f1409] text-[#f7dca6]"
                                            : "border-white/10 bg-[#080707] text-white/70"
                                            }`}
                                    >
                                        {item.label}
                                    </Link>
                                );
                            })}
                        </div>
                    </header>

                    <main className="flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
                        {loadingSession ? (
                            <div className="rounded-2xl border border-white/10 bg-[#111009] p-5 text-sm text-white/60 shadow-md">
                                Loading admin access…
                            </div>
                        ) : !session ? null : canAccessRoute ? (
                            children
                        ) : (
                            <div className="rounded-2xl border border-amber-500/20 bg-amber-950/20 p-6 text-amber-100">
                                <h2 className="text-lg font-semibold">Access denied</h2>
                                <p className="mt-2 text-sm text-amber-100/75">
                                    Your role does not allow access to this admin section.
                                </p>
                                {visibleNavigation.length > 0 && (
                                    <div className="mt-4">
                                        <Link
                                            href={visibleNavigation[0].href}
                                            className="inline-flex items-center rounded-xl border border-amber-400/20 bg-amber-400/10 px-4 py-2 text-sm font-medium text-amber-50 transition hover:bg-amber-400/15"
                                        >
                                            Go to {visibleNavigation[0].label}
                                        </Link>
                                    </div>
                                )}
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
}