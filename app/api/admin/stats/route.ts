import { prisma } from "@/lib/prisma";
import { err, ok } from "@/lib/api";
import { hasPermission, requireAdmin } from "@/lib/admin-auth";

export async function GET(req: Request) {
  const admin = await requireAdmin(req);
  if (!admin) return err("Unauthorized", 401);
  if (!hasPermission(admin, "stats.view")) {
    return err("Forbidden", 403);
  }

  const now = new Date();
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const weekAgo = new Date(now);
  weekAgo.setDate(now.getDate() - 7);
  const monthAgo = new Date(now);
  monthAgo.setDate(now.getDate() - 30);
  const prevMonthStart = new Date(now);
  prevMonthStart.setDate(now.getDate() - 60);
  const fourteenDaysFromNow = new Date(now);
  fourteenDaysFromNow.setDate(now.getDate() + 14);

  const [
    totalShops,
    totalCustomers,
    totalStamps,
    totalRedeemed,
    stampsToday,
    stampsThisWeek,
    stampsThisMonth,
    stampsPrevMonth,
    newShopsThisWeek,
    newShopsThisMonth,
    activeShopsThisWeek,
    planBreakdown,
    expiringSoon,
    recentActivity,
    stampTrend,
  ] = await Promise.all([
    prisma.shop.count(),
    prisma.customer.count(),
    prisma.stamp.count(),
    prisma.stamp.count({ where: { redeemed: true } }),
    prisma.stamp.count({ where: { createdAt: { gte: today } } }),
    prisma.stamp.count({ where: { createdAt: { gte: weekAgo } } }),
    prisma.stamp.count({ where: { createdAt: { gte: monthAgo } } }),
    prisma.stamp.count({
      where: { createdAt: { gte: prevMonthStart, lt: monthAgo } },
    }),
    prisma.shop.count({ where: { createdAt: { gte: weekAgo } } }),
    prisma.shop.count({ where: { createdAt: { gte: monthAgo } } }),
    // Shops with at least 1 stamp this week
    prisma.stamp
      .groupBy({ by: ["shopId"], where: { createdAt: { gte: weekAgo } } })
      .then((r) => r.length),
    prisma.shop.groupBy({ by: ["plan"], _count: { id: true } }),
    prisma.shop.count({
      where: {
        plan: { not: "free" },
        planExpiresAt: { gte: now, lte: fourteenDaysFromNow },
      },
    }),
    // Recent 10 events (new shops + high-stamp days)
    prisma.shop.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      select: {
        id: true,
        name: true,
        plan: true,
        createdAt: true,
        email: true,
      },
    }),
    // 30-day stamp trend
    prisma.stamp.findMany({
      where: { createdAt: { gte: monthAgo } },
      select: { createdAt: true },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  // Build daily trend
  const dayMap: Record<string, number> = {};
  for (let i = 0; i < 30; i++) {
    const d = new Date(monthAgo);
    d.setDate(d.getDate() + i);
    dayMap[d.toISOString().split("T")[0]] = 0;
  }
  for (const s of stampTrend) {
    const k = s.createdAt.toISOString().split("T")[0];
    if (k in dayMap) dayMap[k]++;
  }
  const chartData = Object.entries(dayMap).map(([date, stamps]) => ({
    date: date.slice(5),
    stamps,
  }));

  // Plan breakdown map
  const plans: Record<string, number> = { free: 0, basic: 0, pro: 0 };
  for (const row of planBreakdown)
    plans[row.plan] = (plans[row.plan] || 0) + row._count.id;

  // MRR estimate (NPR)
  const mrr = (plans.basic || 0) * 1500 + (plans.pro || 0) * 3500;

  // Month-over-month stamp growth
  const stampGrowth =
    stampsPrevMonth > 0
      ? Math.round(
          ((stampsThisMonth - stampsPrevMonth) / stampsPrevMonth) * 100,
        )
      : 100;

  // Top shops this month
  const topShopsRaw = await prisma.stamp.groupBy({
    by: ["shopId"],
    where: { createdAt: { gte: monthAgo } },
    _count: { id: true },
    orderBy: { _count: { id: "desc" } },
    take: 5,
  });
  const topShopIds = topShopsRaw.map((r) => r.shopId);
  const topShopDetails = await prisma.shop.findMany({
    where: { id: { in: topShopIds } },
    select: {
      id: true,
      name: true,
      plan: true,
      shopLogo: true,
      themeColor: true,
    },
  });
  const topShops = topShopsRaw.map((r) => ({
    ...r,
    shop: topShopDetails.find((s) => s.id === r.shopId),
    stamps: r._count.id,
  }));

  return ok({
    totalShops,
    totalCustomers,
    totalStamps,
    totalRedeemed,
    stampsToday,
    stampsThisWeek,
    stampsThisMonth,
    stampGrowth,
    newShopsThisWeek,
    newShopsThisMonth,
    activeShopsThisWeek,
    mrr,
    plans,
    expiringSoon,
    recentShops: recentActivity,
    chartData,
    topShops,
    redemptionRate:
      totalStamps > 0 ? Math.round((totalRedeemed / totalStamps) * 100) : 0,
  });
}
