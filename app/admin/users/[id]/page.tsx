import { requireAdmin, hasPermission } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import UserForm from "@/components/admin/UserForm";

export default async function UserPage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = await params;
    const userId = resolvedParams.id;

    // We can't access Request in server components easily without Next.js headers/cookies
    // requireAdmin reads cookies automatically in server components
    const admin = await requireAdmin();
    if (!admin || !hasPermission(admin, "users.manage")) {
        return (
            <div className="rounded-2xl border border-red-500/20 bg-red-950/20 p-5 text-red-200">
                <h2 className="text-lg font-bold">Unauthorized</h2>
                <p className="mt-1 text-sm opacity-85 font-medium">You lack permission to manage platform users.</p>
            </div>
        );
    }

    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
            id: true,
            username: true,
            roleId: true,
            role: true,
            status: true,
            createdAt: true,
            updatedAt: true,
        },
    });

    if (!user) {
        return (
            <div className="rounded-2xl border border-white/5 bg-[#111009] p-5 text-white/70">
                <h2 className="text-lg font-semibold">User not found</h2>
            </div>
        );
    }

    const serializable = { ...user };

    return (
        <div className="space-y-6">
            {/* Breadcrumb */}
            <Link
                href="/admin/users"
                className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-white/50 hover:text-white transition"
            >
                ← Back to users
            </Link>

            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-white">Manage User: {user.username}</h1>
                <p className="text-sm text-white/55 mt-1">
                    Configure role settings and status for this administrator.
                </p>
            </div>

            {/* Form Container */}
            <div className="max-w-2xl rounded-2xl border border-white/5 bg-[#111009] p-6">
                <UserForm initial={serializable} />
            </div>
        </div>
    );
}
