// app/api/admin/shops/[shopId]/customers/route.ts
import { prisma } from "@/lib/prisma";
import { err, ok } from "@/lib/api";
import { hasPermission, requireAdmin } from "@/lib/admin-auth";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ shopId: string }> },
) {
  const admin = await requireAdmin(req);
  if (!admin) return err("Unauthorized", 401);
  if (!hasPermission(admin, "customers.view")) return err("Forbidden", 403);

  const { shopId } = await params;

  const shop = await prisma.shop.findUnique({
    where: { id: shopId },
    select: { id: true, stampGoal: true },
  });
  if (!shop) return err("Shop not found", 404);

  const customers = await prisma.customer.findMany({
    where: { shopId },
    include: {
      stamps: { select: { id: true, redeemed: true, createdAt: true } },
      programStamps: {
        select: {
          id: true,
          redeemed: true,
          createdAt: true,
          programId: true,
          program: { select: { stampGoal: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const customerIds = customers.map((c) => c.id);
  const phones = [...new Set(customers.map((c) => c.phone))];

  const [stampRequests, programRequests, accounts] = await Promise.all([
    prisma.stampRequest.findMany({
      where: { shopId, customerId: { in: customerIds } },
      select: {
        customerId: true,
        status: true,
        createdAt: true,
        resolvedAt: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    (prisma as any).programStampRequest.findMany({
      where: { shopId, customerId: { in: customerIds } },
      select: {
        customerId: true,
        status: true,
        createdAt: true,
        resolvedAt: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.customerAccount.findMany({
      where: { phone: { in: phones } },
      select: { id: true, phone: true },
    }),
  ]);

  function aggregateRequests(
    reqs: Array<{
      customerId: string;
      status: string;
      createdAt: Date;
      resolvedAt: Date | null;
    }>,
  ) {
    const map = new Map<
      string,
      {
        pending: number;
        approved: number;
        rejected: number;
        latestStatus: string | null;
        latestAt: Date | null;
      }
    >();

    for (const req of reqs) {
      const row = map.get(req.customerId) || {
        pending: 0,
        approved: 0,
        rejected: 0,
        latestStatus: null,
        latestAt: null,
      };

      if (req.status === "pending") row.pending += 1;
      else if (req.status === "approved") row.approved += 1;
      else if (req.status === "rejected") row.rejected += 1;

      const ts = req.resolvedAt || req.createdAt;
      if (!row.latestAt || ts > row.latestAt) {
        row.latestAt = ts;
        row.latestStatus = req.status;
      }

      map.set(req.customerId, row);
    }

    return map;
  }

  const defaultReqMap = aggregateRequests(stampRequests);
  const programReqMap = aggregateRequests(programRequests);
  const accountPhoneSet = new Set(accounts.map((a) => a.phone));

  const enriched = customers.map((c) => {
    const defaultActive = c.stamps.filter((s) => !s.redeemed).length;
    const defaultRedeemed = c.stamps.filter((s) => s.redeemed).length;

    const programActive = c.programStamps.filter((s) => !s.redeemed).length;
    const programRedeemed = c.programStamps.filter((s) => s.redeemed).length;

    const activeStamps = defaultActive + programActive;
    const totalRedemptions = defaultRedeemed + programRedeemed;
    const totalStamps = c.stamps.length + c.programStamps.length;
    const defaultApprovedRequests = defaultReqMap.get(c.id)?.approved || 0;
    const programApprovedRequests = programReqMap.get(c.id)?.approved || 0;
    const manualAddedStamps = Math.max(
      totalStamps - (defaultApprovedRequests + programApprovedRequests),
      0,
    );

    const defaultRewardReady = defaultActive >= shop.stampGoal;
    const programCounts = new Map<string, { active: number; goal: number }>();
    for (const ps of c.programStamps) {
      const row = programCounts.get(ps.programId) || {
        active: 0,
        goal: ps.program.stampGoal,
      };
      if (!ps.redeemed) row.active += 1;
      row.goal = ps.program.stampGoal;
      programCounts.set(ps.programId, row);
    }
    const programRewardReady = Array.from(programCounts.values()).some(
      (p) => p.active >= p.goal,
    );

    return {
      id: c.id,
      name: c.name,
      phone: c.phone,
      createdAt: c.createdAt,
      activeStamps,
      totalStamps,
      totalRedemptions,
      manualAddedStamps,
      isRewardReady: defaultRewardReady || programRewardReady,
      hasAccount: accountPhoneSet.has(c.phone),
      defaultRequests: defaultReqMap.get(c.id) || {
        pending: 0,
        approved: 0,
        rejected: 0,
        latestStatus: null,
        latestAt: null,
      },
      programRequests: programReqMap.get(c.id) || {
        pending: 0,
        approved: 0,
        rejected: 0,
        latestStatus: null,
        latestAt: null,
      },
    };
  });

  return ok(enriched);
}
