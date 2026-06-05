import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";
import ShopDetail from "@/components/admin/ShopDetail";

export default async function ShopPage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = await params;
    const shopId = resolvedParams.id;

    const admin = await requireAdmin();
    if (!admin) {
        return (
            <div className="rounded-2xl border border-red-500/20 bg-red-950/20 p-5 text-red-200">
                <h2 className="text-lg font-bold">Unauthorized</h2>
                <p className="mt-1 text-sm opacity-80">You must be logged in as an admin to view this page.</p>
            </div>
        );
    }

    const shop = await prisma.shop.findUnique({
        where: { id: shopId },
        select: {
            id: true,
            name: true,
            email: true,
            address: true,
            phone: true,
            plan: true,
            planExpiresAt: true,
            active: true,
            adminNotes: true,
            createdAt: true,
        },
    });

    if (!shop) {
        return (
            <div className="rounded-2xl border border-white/5 bg-[#111009] p-5 text-white/70">
                <h2 className="text-lg font-semibold">Shop not found</h2>
            </div>
        );
    }

    // Serialize dates to strings for the client
    const serializableShop = {
        ...shop,
        createdAt: shop.createdAt ? shop.createdAt.toISOString() : null,
        planExpiresAt: shop.planExpiresAt ? shop.planExpiresAt.toISOString() : null,
    };

    return <ShopDetail initialShop={serializableShop as any} />;
}
