// app/api/customer-lookup/route.ts
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { err, ok } from "@/lib/api";

const db = prisma as any;

export async function GET(req: Request) {
  const session = await getSession();
  if (!session) return err("Unauthorized", 401);

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q");
  const id = searchParams.get("id");

  const shop = await prisma.shop.findUnique({
    where: { id: session.shopId },
    select: {
      stampGoal: true,
      reward: true,
      stampLogo: true,
      shopLogo: true,
      themeColor: true,
    },
  });
  if (!shop) return err("Shop not found", 404);

  // ── Single customer detail (when selected) ──────────────────────────
  if (id) {
    const customer = await prisma.customer.findFirst({
      where: { id, shopId: session.shopId },
      select: { id: true, name: true, phone: true, createdAt: true },
    });
    if (!customer) return err("Customer not found", 404);

    const activeStamps = await prisma.stamp.count({
      where: {
        customerId: customer.id,
        shopId: session.shopId,
        redeemed: false,
      },
    });
    const totalStamps = await prisma.stamp.count({
      where: { customerId: customer.id, shopId: session.shopId },
    });
    const totalRedemptions = await prisma.stamp.count({
      where: {
        customerId: customer.id,
        shopId: session.shopId,
        redeemed: true,
      },
    });

    const activePrograms = await db.loyaltyProgram.findMany({
      where: { shopId: session.shopId, active: true },
      select: {
        id: true,
        name: true,
        description: true,
        stampGoal: true,
        reward: true,
        stampLogo: true,
        themeColor: true,
      },
    });

    const programStamps = await Promise.all(
      activePrograms.map(async (p: any) => {
        const pActive = await db.programStamp.count({
          where: { programId: p.id, customerId: customer.id, redeemed: false },
        });
        const pTotal = await db.programStamp.count({
          where: { programId: p.id, customerId: customer.id },
        });
        const pRedeemed = await db.programStamp.count({
          where: { programId: p.id, customerId: customer.id, redeemed: true },
        });
        return {
          programId: p.id,
          programName: p.name,
          description: p.description,
          stampLogo: p.stampLogo,
          themeColor: p.themeColor,
          activeStamps: pActive,
          totalStamps: pTotal,
          totalRedemptions: pRedeemed,
          stampGoal: p.stampGoal,
          reward: p.reward,
          isRewardReady: pActive >= p.stampGoal,
        };
      }),
    );

    return ok({
      customer: {
        ...customer,
        activeStamps,
        totalStamps,
        totalRedemptions,
        isRewardReady: activeStamps >= shop.stampGoal,
      },
      shopGoal: shop.stampGoal,
      shopReward: shop.reward,
      shopLogo: shop.shopLogo,
      stampLogo: shop.stampLogo,
      themeColor: shop.themeColor,
      programStamps,
    });
  }

  // ── Search list ─────────────────────────────────────────────────────
  if (!q || !q.trim()) return err("Search query required", 400);
  const query = q.trim();
  const isPhone = /^\d+$/.test(query);

  let customers: any[];
  if (isPhone) {
    customers = await prisma.customer.findMany({
      where: { shopId: session.shopId, phone: { contains: query } },
      select: { id: true, name: true, phone: true },
      take: 10,
    });
  } else {
    customers = await prisma.customer.findMany({
      where: {
        shopId: session.shopId,
        name: { contains: query, mode: "insensitive" },
      },
      select: { id: true, name: true, phone: true },
      take: 10,
    });
  }

  return ok({ matches: customers });
}
