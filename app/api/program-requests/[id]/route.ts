// app/api/program-requests/[id]/route.ts
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { err, ok } from "@/lib/api";
import { canAddCustomer, getCustomerLimit } from "@/lib/plans";
import { sendPushToShop } from "@/lib/push";

const db = prisma as any;

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getSession();
  if (!session) return err("Unauthorized", 401);

  const { id } = await params;
  const { action } = await req.json();
  if (!["approve", "reject"].includes(action)) return err("Invalid action");

  const request = await db.programStampRequest.findFirst({
    where: { id, shopId: session.shopId, status: "pending" },
    include: { program: true },
  });
  if (!request) return err("Request not found", 404);

  if (action === "reject") {
    await db.programStampRequest.update({
      where: { id },
      data: { status: "rejected", resolvedAt: new Date() },
    });
    return ok({ message: "Request rejected" });
  }

  // APPROVE
  const shop = await prisma.shop.findUnique({
    where: { id: session.shopId },
    select: { id: true, plan: true, freeLimit: true, active: true, name: true },
  });
  if (!shop) return err("Shop not found", 404);

  const existingCustomer = await prisma.customer.findUnique({
    where: { phone_shopId: { phone: request.phone, shopId: session.shopId } },
  });

  if (!existingCustomer) {
    const currentCount = await prisma.customer.count({
      where: { shopId: session.shopId },
    });
    if (!canAddCustomer(shop, currentCount)) {
      await db.programStampRequest.update({
        where: { id },
        data: { status: "rejected", resolvedAt: new Date() },
      });
      return err(`Customer limit of ${getCustomerLimit(shop)} reached.`, 403);
    }
  }

  const customer = await prisma.customer.upsert({
    where: { phone_shopId: { phone: request.phone, shopId: session.shopId } },
    update: request.name ? { name: request.name } : {},
    create: {
      phone: request.phone,
      name: request.name,
      shopId: session.shopId,
    },
  });

  await db.programStamp.create({
    data: {
      shopId: session.shopId,
      programId: request.programId,
      customerId: customer.id,
    },
  });

  await db.programStampRequest.update({
    where: { id },
    data: {
      status: "approved",
      resolvedAt: new Date(),
      customerId: customer.id,
    },
  });

  // Ensure wallet entry exists for signed-in customer accounts using this phone.
  const account = await prisma.customerAccount.findUnique({
    where: { phone: request.phone },
    select: { id: true, phone: true },
  });
  if (account) {
    await prisma.customerWalletEntry.upsert({
      where: {
        accountId_shopId_phone: {
          accountId: account.id,
          shopId: session.shopId,
          phone: account.phone,
        },
      },
      update: {
        shopName: shop.name,
        lastVisit: new Date(),
      },
      create: {
        accountId: account.id,
        shopId: session.shopId,
        shopName: shop.name,
        phone: account.phone,
      },
    });
  }

  const activeStamps = await db.programStamp.count({
    where: {
      programId: request.programId,
      customerId: customer.id,
      redeemed: false,
    },
  });

  const isRewardReady = activeStamps >= request.program.stampGoal;

  return ok({
    message: "Stamp approved",
    customer,
    activeStamps,
    stampGoal: request.program.stampGoal,
    isRewardReady,
    reward: request.program.reward,
    programName: request.program.name,
  });
}
