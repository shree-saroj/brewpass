// app/api/requests/route.ts
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { err, ok } from "@/lib/api";

export async function GET() {
  const session = await getSession();
  if (!session) return err("Unauthorized", 401);

  // Get shop to check maxRequestTtl
  const shop = await prisma.shop.findUnique({
    where: { id: session.shopId },
    select: { stampGoal: true, maxRequestTtl: true },
  });

  if (!shop) return err("Shop not found", 404);

  // Calculate cutoff time based on maxRequestTtl
  const cutoffTime = new Date(Date.now() - shop.maxRequestTtl * 60 * 1000);

  // Mark expired requests as "expired" instead of deleting
  await prisma.stampRequest.updateMany({
    where: {
      shopId: session.shopId,
      status: "pending",
      createdAt: { lt: cutoffTime },
    },
    data: {
      status: "expired",
      resolvedAt: new Date(),
    },
  });

  const requests = await prisma.stampRequest.findMany({
    where: {
      shopId: session.shopId,
      status: "pending",
      createdAt: { gte: cutoffTime },
    },
    include: {
      customer: {
        include: {
          stamps: { where: { redeemed: false } },
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  const enriched = requests.map((r) => ({
    id: r.id,
    phone: r.phone,
    name: r.name,
    createdAt: r.createdAt,
    status: r.status,
    activeStamps: r.customer?.stamps.length ?? 0,
    stampGoal: shop.stampGoal,
    customerId: r.customerId,
    maxRequestTtl: shop.maxRequestTtl,
    expiresAt: new Date(
      new Date(r.createdAt).getTime() + shop.maxRequestTtl * 60 * 1000,
    ),
  }));

  return ok(enriched);
}
