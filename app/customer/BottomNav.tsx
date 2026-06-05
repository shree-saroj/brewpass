"use client";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Home, Wallet, QrCode, Compass, Settings, MapPin } from "lucide-react";

const NAV = [
  { href: "/customer", label: "Home", icon: Home },
  { href: "/customer/wallet", label: "Wallet", icon: Wallet },
  { href: "/customer/scan", label: "Scan", icon: QrCode, isCenter: true },
  { href: "/customer/hunt", label: "Hunt", icon: MapPin },
  { href: "/customer/profile", label: "Profile", icon: Settings },
];

export default function BottomNav() {
  const pathname = usePathname();
  const [show, setShow] = useState(false);

  useEffect(() => {
    fetch("/api/customer-auth/me", { cache: "no-store", credentials: "include" })
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setShow(true);
        else setShow(false);
      })
      .catch(() => setShow(false));
  }, [pathname]); // Re-check on navigation to handle login/logout state changes

  if (!show) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-[#0A0A0A]/95 backdrop-blur-lg border-t border-[#2A2A2A] z-40">
      <div className="max-w-2xl mx-auto px-4 py-3">
        <div className="flex justify-around items-end">
          {NAV.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;

            if (item.isCenter) {
              return (
                <Link key={item.href} href={item.href} className="flex flex-col items-center gap-1 -mt-6 group">
                  <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-[#4A3828] to-[#5A4838] rounded-full animate-pulse opacity-50 scale-110 blur-md"></div>
                    <div className="relative bg-gradient-to-br from-[#4A3828] to-[#5A4838] rounded-full p-4 shadow-2xl border-4 border-[#0A0A0A] group-hover:scale-110 transition-transform">
                      <Icon className="w-8 h-8 text-white" />
                    </div>
                  </div>
                  <span className="text-xs text-[#D4A574] font-medium">Scan</span>
                </Link>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all ${
                  isActive
                    ? "text-[#D4A574] scale-105"
                    : "text-gray-500 hover:text-gray-400 hover:scale-105"
                }`}
              >
                <Icon className={`w-6 h-6 transition-transform ${isActive ? "scale-110" : ""}`} />
                <span className="text-xs font-medium">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
