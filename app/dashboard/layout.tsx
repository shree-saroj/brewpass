"use client";
// app/dashboard/layout.tsx

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChartBar,
  faCheckCircle,
  faCoffee,
  faUsers,
  faIdCard,
  faGift,
  faUtensils,
  faHeart,
  faClipboardList,
  faGear,
} from "@fortawesome/free-solid-svg-icons";

const NAV = [
  { href: "/dashboard", label: "Overview", icon: faChartBar },
  { href: "/dashboard/approvals", label: "Approvals", icon: faCheckCircle },
  { href: "/dashboard/stamp", label: "Add Stamp", icon: faCoffee },
  { href: "/dashboard/customers", label: "Customers", icon: faUsers },
  { href: "/dashboard/loyalty-programs", label: "Loyalty", icon: faIdCard },
  { href: "/dashboard/offers", label: "Offers", icon: faGift },
  { href: "/dashboard/menu", label: "Menu", icon: faUtensils },
  { href: "/dashboard/heart-notes", label: "Heart Notes", icon: faHeart },
  { href: "/dashboard/reports", label: "Reports", icon: faClipboardList },
  { href: "/dashboard/settings", label: "Settings", icon: faGear },
];

// Mapped to Tailwind classes for dynamic styling
const PLAN_CLASSES: Record<string, string> = {
  free: "bg-white/[0.07] text-white/40",
  basic: "bg-blue-500/20 text-blue-300",
  pro: "bg-[#e8a24b]/20 text-[#e8a24b]",
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [shopName, setShopName] = useState("");
  const [plan, setPlan] = useState("free");
  const [planActive, setPlanActive] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    fetch("/api/shops/me")
      .then((r) => r.json())
      .then((d) => {
        if (!d.success) {
          router.push("/login");
          return;
        }
        setShopName(d.data.name);
        setPlan(d.data.plan || "free");
        setPlanActive(d.data.planActive !== false);
      })
      .catch(() => router.push("/login"));
  }, [router]);

  useEffect(() => {
    async function fetchPending() {
      try {
        const [r1, r2] = await Promise.all([
          fetch("/api/requests").then((r) => r.json()),
          fetch("/api/program-requests").then((r) => r.json()),
        ]);
        const count =
          (r1.success ? r1.data.length : 0) + (r2.success ? r2.data.length : 0);
        setPendingCount(count);
      } catch {}
    }
    fetchPending();
    const t = setInterval(fetchPending, 3000);
    return () => clearInterval(t);
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  const ps = PLAN_CLASSES[plan] || PLAN_CLASSES.free;

  const sidebarContent = (
    <>
      {/* Header */}
      <div className="px-5 py-6 border-b border-white/[0.07]">
        <div className="font-[Georgia,serif] text-xl font-bold text-[#e8a24b]">
          Brew<span className="text-[#f5ede0]">Pass</span>
        </div>
        {shopName && (
          <div className="mt-1.5">
            <div className="text-xs text-white/50 truncate">{shopName}</div>
            <div className="flex items-center gap-1.5 mt-1">
              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded uppercase tracking-wide ${ps}`}
              >
                {plan}
              </span>
              {!planActive && (
                <span className="bg-red-500/20 text-red-400 text-[10px] px-2 py-0.5 rounded">
                  Expired
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="p-3 flex-1 overflow-y-auto">
        {NAV.map((l) => {
          const active = pathname === l.href;
          const isApprovals = l.href === "/dashboard/approvals";
          return (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg mb-0.5 relative text-sm no-underline transition-colors ${
                active
                  ? "bg-[#e8a24b]/10 text-[#e8a24b] font-medium"
                  : "bg-transparent text-white/55 font-normal hover:bg-white/5 hover:text-white/80"
              }`}
            >
              <FontAwesomeIcon icon={l.icon} className="text-base w-4" />
              {l.label}
              {isApprovals && pendingCount > 0 && (
                <span className="ml-auto bg-red-600 text-white text-[10px] font-bold px-[7px] py-0.5 rounded-full min-w-[20px] text-center">
                  {pendingCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Expired Banner */}
      {!planActive && (
        <div className="mx-3 mb-3 bg-red-600/10 border border-red-500/30 rounded-lg px-3 py-2.5">
          <div className="text-xs text-red-400 font-medium">Plan expired</div>
          <div className="text-[11px] text-red-400/70 mt-0.5">
            Contact admin to renew
          </div>
        </div>
      )}

      {/* Footer / Logout */}
      <div className="p-3 border-t border-white/[0.07]">
        <button
          onClick={logout}
          className="w-full bg-transparent border border-white/10 rounded-lg px-3 py-2 text-white/45 text-[13px] cursor-pointer text-left hover:border-white/20 hover:text-white/60 transition-colors"
        >
          Sign out
        </button>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen bg-[#f8f5f0]">
      {/* Desktop Sidebar - hidden on mobile, flex on sm+ */}
      <aside className="w-[220px] bg-[#0e0a06] min-h-screen flex-col border-r border-[#e8a24b]/10 fixed top-0 left-0 z-20 hidden sm:flex">
        {sidebarContent}
      </aside>

      {/* Mobile Topbar - flex on mobile, hidden on sm+ */}
      <div className="fixed top-0 left-0 right-0 z-30 bg-[#0e0a06] border-b border-[#e8a24b]/10 px-5 py-4 flex items-center justify-between sm:hidden">
        <span className="font-[Georgia,serif] text-lg font-bold text-[#e8a24b]">
          Brew<span className="text-[#f5ede0]">Pass</span>
        </span>
        <div className="flex items-center gap-2.5">
          {pendingCount > 0 && (
            <Link
              href="/dashboard/approvals"
              className="bg-red-600 text-white text-[11px] font-bold px-2.5 py-1 rounded-full no-underline"
            >
              {pendingCount} pending
            </Link>
          )}
          <button
            onClick={() => setMobileOpen((o) => !o)}
            className="bg-transparent border-none text-[#e8a24b] text-2xl cursor-pointer"
            aria-label="Toggle menu"
          >
            ☰
          </button>
        </div>
      </div>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex">
          <div
            className="flex-1 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="w-[240px] bg-[#0e0a06] flex flex-col h-full">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content - offset left on sm+ to account for fixed sidebar, padding-top on mobile for topbar */}
      <main className="sm:ml-[220px] flex-1 p-8 sm:pt-8 pt-20 min-h-screen">
        {children}
      </main>
    </div>
  );
}
