import bcrypt from "bcryptjs";
import { hasPermission, requireAdmin } from "@/lib/admin-auth";

import { err, ok } from "@/lib/api";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ customerId: string }> },
) {
  const admin = await requireAdmin(req);
  if (!admin) return err("Unauthorized", 401);
  if (!hasPermission(admin, "customers.view")) return err("Forbidden", 403);

  const { customerId } = await params;

  const customer = await prisma.customer.findUnique({
    where: { id: customerId },
    select: {
      id: true,
      name: true,
      phone: true,
      createdAt: true,
    },
  });
  if (!customer) return err("Customer not found", 404);

  const relatedCustomers = await prisma.customer.findMany({
    where: { phone: customer.phone },
    select: {
      id: true,
      name: true,
      phone: true,
      createdAt: true,
      shop: {
        select: {
          id: true,
          name: true,
          plan: true,
          stampGoal: true,
          themeColor: true,
        },
      },
      stamps: { select: { id: true, redeemed: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const relatedIds = relatedCustomers.map((c) => c.id);

  const [defaultRequests, programRequests, account] = await Promise.all([
    prisma.stampRequest.findMany({
      where: { customerId: { in: relatedIds } },
      select: {
        customerId: true,
        status: true,
        createdAt: true,
        resolvedAt: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    (prisma as any).programStampRequest.findMany({
      where: { customerId: { in: relatedIds } },
      select: {
        customerId: true,
        status: true,
        createdAt: true,
        resolvedAt: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.customerAccount.findUnique({
      where: { phone: customer.phone },
      select: { id: true, phone: true, name: true, createdAt: true },
    }),
  ]);

  function summarize(
    reqs: Array<{ status: string; createdAt: Date; resolvedAt: Date | null }>,
  ) {
    let pending = 0;
    let approved = 0;
    let rejected = 0;
    let latestStatus: string | null = null;
    let latestAt: Date | null = null;

    for (const r of reqs) {
      if (r.status === "pending") pending += 1;
      else if (r.status === "approved") approved += 1;
      else if (r.status === "rejected") rejected += 1;

      const ts = r.resolvedAt || r.createdAt;
      if (!latestAt || ts > latestAt) {
        latestAt = ts;
        latestStatus = r.status;
      }
    }

    return { pending, approved, rejected, latestStatus, latestAt };
  }

  const defaultReqMap = new Map<
    string,
    Array<{ status: string; createdAt: Date; resolvedAt: Date | null }>
  >();
  for (const r of defaultRequests) {
    const arr = defaultReqMap.get(r.customerId) || [];
    arr.push({
      status: r.status,
      createdAt: r.createdAt,
      resolvedAt: r.resolvedAt,
    });
    defaultReqMap.set(r.customerId, arr);
  }

  const programReqMap = new Map<
    string,
    Array<{ status: string; createdAt: Date; resolvedAt: Date | null }>
  >();
  for (const r of programRequests) {
    const arr = programReqMap.get(r.customerId) || [];
    arr.push({
      status: r.status,
      createdAt: r.createdAt,
      resolvedAt: r.resolvedAt,
    });
    programReqMap.set(r.customerId, arr);
  }

  const relatedShops = relatedCustomers.map((c) => {
    const activeStamps = c.stamps.filter((s) => !s.redeemed).length;
    const defaultSummary = summarize(defaultReqMap.get(c.id) || []);
    const programSummary = summarize(programReqMap.get(c.id) || []);

    return {
      customerId: c.id,
      shop: c.shop,
      createdAt: c.createdAt,
      activeStamps,
      totalStamps: c.stamps.length,
      totalRedemptions: c.stamps.filter((s) => s.redeemed).length,
      isRewardReady: activeStamps >= c.shop.stampGoal,
      defaultRequests: defaultSummary,
      programRequests: programSummary,
    };
  });

  const totalActiveStamps = relatedShops.reduce(
    (sum, s) => sum + s.activeStamps,
    0,
  );
  const totalStamps = relatedShops.reduce((sum, s) => sum + s.totalStamps, 0);
  const totalRedemptions = relatedShops.reduce(
    (sum, s) => sum + s.totalRedemptions,
    0,
  );

  const aggregateDefault = summarize(
    defaultRequests.map((r) => ({
      status: r.status,
      createdAt: r.createdAt,
      resolvedAt: r.resolvedAt,
    })),
  );
  const aggregateProgram = summarize(
    programRequests.map(
      (r: { status: string; createdAt: Date; resolvedAt: Date | null }) => ({
        status: r.status,
        createdAt: r.createdAt,
        resolvedAt: r.resolvedAt,
      }),
    ),
  );

  return ok({
    id: customer.id,
    name: customer.name,
    phone: customer.phone,
    createdAt: customer.createdAt,
    activeStamps: totalActiveStamps,
    totalStamps,
    totalRedemptions,
    isRewardReady: relatedShops.some((s) => s.isRewardReady),
    hasAccount: !!account,
    account,
    defaultRequests: aggregateDefault,
    programRequests: aggregateProgram,
    relatedShops,
  });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ customerId: string }> },
) {
  const admin = await requireAdmin(req);
  if (!admin) return err("Unauthorized", 401);
  if (!hasPermission(admin, "customers.manage")) return err("Forbidden", 403);

  const { customerId } = await params;
  const { newPin } = await req.json();

  if (!newPin || typeof newPin !== "string" || !/^\d{4}$/.test(newPin)) {
    return err("New PIN must be exactly 4 digits", 400);
  }

  const customer = await prisma.customer.findUnique({
    where: { id: customerId },
    select: { id: true, phone: true },
  });
  if (!customer) return err("Customer not found", 404);

  const account = await prisma.customerAccount.findUnique({
    where: { phone: customer.phone },
    select: { id: true },
  });
  if (!account) {
    return err("No customer account linked to this phone number", 404);
  }

  const pinHash = await bcrypt.hash(newPin, 10);
  await prisma.customerAccount.update({
    where: { id: account.id },
    data: { pin: pinHash },
  });

  return ok({ reset: true });
}
