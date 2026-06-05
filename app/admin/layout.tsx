"use client";

import NotificationsProvider from "@/components/ui/NotificationsProvider";
import AdminShell from "@/components/admin/AdminShell";
import { usePathname } from "next/navigation";


export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const isLogin = pathname === "/admin/login";
    return (
        <NotificationsProvider>
            {isLogin ? children : <AdminShell>{children}</AdminShell>}
        </NotificationsProvider>
    );
}

