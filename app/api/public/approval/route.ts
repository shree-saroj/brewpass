// app/api/public/approval/route.ts — updated to support programId
import { prisma } from "@/lib/prisma";
import { err, ok } from "@/lib/api";
import { normalizePhone } from "@/lib/phone";

const db = prisma as any;

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const rawPhone = searchParams.get("phone");
  const shopId = searchParams.get("shopId");
  const programId = searchParams.get("programId");

  if (!rawPhone || !shopId) return err("phone and shopId required");
  const phone = normalizePhone(rawPhone);

  // Program-specific request
  if (programId) {
    const request = await db.programStampRequest.findFirst({
      where: { phone, shopId, programId },
      orderBy: { createdAt: "desc" },
    });
    if (!request) return ok({ status: "pending" });

    if (request.status === "pending") {
      // Return full request data for recovery
      const program = await db.loyaltyProgram.findUnique({
        where: { id: programId },
        select: {
          id: true,
          name: true,
          stampGoal: true,
          reward: true,
          stampLogo: true,
          themeColor: true,
        },
      });
      const customer = await prisma.customer.findUnique({
        where: { phone_shopId: { phone, shopId } },
        select: { id: true, name: true, phone: true },
      });
      const shop = await prisma.shop.findUnique({
        where: { id: shopId },
        select: { shopLogo: true },
      });

      if (!program || !customer || !shop) return ok({ status: "pending" });

      const activeStamps = await db.programStamp.count({
        where: { programId, customerId: customer.id, redeemed: false },
      });

      return ok({
        status: "pending",
        customer: { name: customer.name, phone: customer.phone },
        activeStamps,
        stampGoal: program.stampGoal,
        reward: program.reward,
        stampLogo: program.stampLogo,
        shopLogo: shop.shopLogo,
        themeColor: program.themeColor || "#e8a24b",
        programId: program.id,
        programName: program.name,
      });
    }

    if (request.status === "expired") return ok({ status: "expired" });
    if (request.status === "rejected") return ok({ status: "rejected" });

    const program = await db.loyaltyProgram.findUnique({
      where: { id: programId },
      select: { stampGoal: true, reward: true },
    });
    const customer = await prisma.customer.findUnique({
      where: { phone_shopId: { phone, shopId } },
    });
    if (!program || !customer)
      return ok({
        status: "approved",
        activeStamps: 1,
        stampGoal: 7,
        isRewardReady: false,
        reward: "1 free item",
      });

    const activeStamps = await db.programStamp.count({
      where: { programId, customerId: customer.id, redeemed: false },
    });
    return ok({
      status: "approved",
      activeStamps,
      stampGoal: program.stampGoal,
      isRewardReady: activeStamps >= program.stampGoal,
      reward: program.reward,
    });
  }

  // Legacy (no programId)
  const request = await prisma.stampRequest.findFirst({
    where: { phone, shopId },
    orderBy: { createdAt: "desc" },
  });

  if (!request) return ok({ status: "pending" });

  if (request.status === "pending") {
    // Return full request data for recovery
    const shop = await prisma.shop.findUnique({
      where: { id: shopId },
      select: {
        stampGoal: true,
        reward: true,
        stampLogo: true,
        shopLogo: true,
        themeColor: true,
      },
    });
    const customer = await prisma.customer.findUnique({
      where: { phone_shopId: { phone, shopId } },
      select: { id: true, name: true, phone: true },
    });

    if (!shop || !customer) return ok({ status: "pending" });

    const activeStamps = await prisma.stamp.count({
      where: { customerId: customer.id, shopId, redeemed: false },
    });

    return ok({
      status: "pending",
      customer: { name: customer.name, phone: customer.phone },
      activeStamps,
      stampGoal: shop.stampGoal,
      reward: shop.reward,
      stampLogo: shop.stampLogo,
      shopLogo: shop.shopLogo,
      themeColor: shop.themeColor || "#e8a24b",
    });
  }

  if (request.status === "expired") return ok({ status: "expired" });
  if (request.status === "rejected") return ok({ status: "rejected" });

  const shop = await prisma.shop.findUnique({
    where: { id: shopId },
    select: { stampGoal: true, reward: true },
  });
  const customer = await prisma.customer.findUnique({
    where: { phone_shopId: { phone, shopId } },
  });
  if (!shop || !customer)
    return ok({
      status: "approved",
      activeStamps: 1,
      stampGoal: 7,
      isRewardReady: false,
      reward: "1 free coffee",
    });

  const activeStamps = await prisma.stamp.count({
    where: { customerId: customer.id, shopId, redeemed: false },
  });
  return ok({
    status: "approved",
    activeStamps,
    stampGoal: shop.stampGoal,
    isRewardReady: activeStamps >= shop.stampGoal,
    reward: shop.reward,
  });
}
