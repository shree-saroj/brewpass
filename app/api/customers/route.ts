// app/api/customers/route.ts — authenticated shop's own customers
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { err, ok } from "@/lib/api";

const db = prisma as any;

export async function GET(req: Request) {
  const session = await getSession();
  if (!session) return err("Unauthorized", 401);

  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search") || "";

  const shop = await prisma.shop.findUnique({
    where: { id: session.shopId },
    select: { stampGoal: true, reward: true },
  });
  if (!shop) return err("Shop not found", 404);

  const activePrograms = await db.loyaltyProgram.findMany({
    where: { shopId: session.shopId, active: true },
    select: {
      id: true,
      name: true,
      stampGoal: true,
      reward: true,
      stampLogo: true,
      themeColor: true,
    },
  });

  const customers = await prisma.customer.findMany({
    where: {
      shopId: session.shopId,
      ...(search
        ? {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { phone: { contains: search } },
          ],
        }
        : {}),
    },
    orderBy: { createdAt: "desc" },
  });

  // Batch-fetch all program stamps for all customers
  const allProgramStamps = await db.programStamp.findMany({
    where: { shopId: session.shopId },
    select: { customerId: true, programId: true, redeemed: true, createdAt: true },
  });

  const enriched = await Promise.all(
    customers.map(async (c) => {
      const stamps = await prisma.stamp.findMany({
        where: { customerId: c.id, shopId: session.shopId },
        select: { redeemed: true, createdAt: true },
      });
      const activeStamps = stamps.filter((s: any) => !s.redeemed).length;
      const totalStamps = stamps.length;
      const totalRedemptions = stamps.filter((s: any) => s.redeemed).length;

      // Program stamps breakdown
      const programStamps = activePrograms.map((p: any) => {
        const pStamps = allProgramStamps.filter(
          (ps: any) => ps.customerId === c.id && ps.programId === p.id,
        );
        const pActive = pStamps.filter((ps: any) => !ps.redeemed).length;
        const pTotal = pStamps.length;
        const pRedeemed = pStamps.filter((ps: any) => ps.redeemed).length;
        return {
          programId: p.id,
          programName: p.name,
          stampGoal: p.stampGoal,
          reward: p.reward,
          stampLogo: p.stampLogo,
          themeColor: p.themeColor,
          activeStamps: pActive,
          totalStamps: pTotal,
          totalRedemptions: pRedeemed,
          isRewardReady: pActive >= p.stampGoal,
        };
      });

      const customerProgramStamps = allProgramStamps.filter(
        (ps: any) => ps.customerId === c.id,
      );
      const allVisitDates = [
        ...stamps.map((s: any) => s.createdAt),
        ...customerProgramStamps.map((ps: any) => ps.createdAt),
      ].sort((a: Date, b: Date) => a.getTime() - b.getTime());
      const lastVisit = allVisitDates.length > 0 ? allVisitDates[allVisitDates.length - 1] : null;
      const firstVisit = allVisitDates.length > 0 ? allVisitDates[0] : null;

      return {
        id: c.id,
        name: c.name,
        phone: c.phone,
        createdAt: c.createdAt,
        activeStamps,
        totalStamps,
        totalRedemptions,
        isRewardReady: activeStamps >= shop.stampGoal,
        lastVisit,
        firstVisit,
        programStamps,
      };
    }),
  );

  return ok({
    customers: enriched,
    stampGoal: shop.stampGoal,
    shopReward: shop.reward,
  });
}
