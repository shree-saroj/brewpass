// app/api/scan/[shopId]/route.ts — PUBLIC (updated to include loyalty programs)
import { prisma } from "@/lib/prisma";
import { err, ok } from "@/lib/api";

const db = prisma as any;

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ shopId: string }> },
) {
  const { shopId } = await params;
  const now = new Date();

  const [shop, offers, programs] = await Promise.all([
    prisma.shop.findUnique({
      where: { id: shopId, active: true },
      select: {
        id: true,
        name: true,
        address: true,
        stampGoal: true,
        reward: true,
        stampLogo: true,
        shopLogo: true,
        themeColor: true,
        facebook: true,
        youtube: true,
        tiktok: true,
        instagram: true,
        googleMaps: true,
        googleMapsIframeLink: true,
        locationSet: true,
        latitude: true,
        longitude: true,
        radiusMeters: true,
      },
    }),
    prisma.offer.findMany({
      where: {
        shopId,
        active: true,
        OR: [{ validUntil: null }, { validUntil: { gte: now } }],
      },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    db.loyaltyProgram.findMany({
      where: { shopId, active: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      select: {
        id: true,
        name: true,
        description: true,
        stampGoal: true,
        reward: true,
        stampLogo: true,
        themeColor: true,
      },
    }),
  ]);

  if (!shop) return err("Shop not found", 404);
  return ok({ ...shop, offers, loyaltyPrograms: programs });
}
