import bcrypt from "bcryptjs";
import { hasPermission, requireAdmin } from "@/lib/admin-auth";

import { err, ok } from "@/lib/api";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ accountId: string }> },
) {
  const admin = await requireAdmin(req);
  if (!admin) return err("Unauthorized", 401);
  if (!hasPermission(admin, "customers.view")) return err("Forbidden", 403);

  const { accountId } = await params;

  const account = await prisma.customerAccount.findUnique({
    where: { id: accountId },
    select: { id: true, phone: true, name: true, createdAt: true },
  });
  if (!account) return err("Customer account not found", 404);

  return ok({
    id: `acct:${account.id}`,
    name: account.name,
    phone: account.phone,
    createdAt: account.createdAt,
    activeStamps: 0,
    totalStamps: 0,
    totalRedemptions: 0,
    isRewardReady: false,
    hasAccount: true,
    account,
    defaultRequests: {
      pending: 0,
      approved: 0,
      rejected: 0,
      latestStatus: null,
      latestAt: null,
    },
    programRequests: {
      pending: 0,
      approved: 0,
      rejected: 0,
      latestStatus: null,
      latestAt: null,
    },
    relatedShops: [],
  });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ accountId: string }> },
) {
  const admin = await requireAdmin(req);
  if (!admin) return err("Unauthorized", 401);
  if (!hasPermission(admin, "customers.manage")) return err("Forbidden", 403);

  const { accountId } = await params;
  const { newPin } = await req.json();

  if (!newPin || typeof newPin !== "string" || !/^\d{4}$/.test(newPin)) {
    return err("New PIN must be exactly 4 digits", 400);
  }

  const account = await prisma.customerAccount.findUnique({
    where: { id: accountId },
    select: { id: true },
  });
  if (!account) return err("Customer account not found", 404);

  const pinHash = await bcrypt.hash(newPin, 10);
  await prisma.customerAccount.update({
    where: { id: account.id },
    data: { pin: pinHash },
  });

  return ok({ reset: true });
}
