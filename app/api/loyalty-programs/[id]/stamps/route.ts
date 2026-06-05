// app/api/loyalty-programs/[programId]/stamps/route.ts
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { err, ok } from "@/lib/api";
import { normalizePhone } from "@/lib/phone";

const db = prisma as any;

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: programId } = await params;
  const session = await getSession();
  if (!session) return err("Unauthorized", 401);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return err("Invalid request body", 400);
  }

  const { phone: rawPhone, name: rawName } = body;
  if (!rawPhone || typeof rawPhone !== "string" || !rawPhone.trim())
    return err("Phone number required", 400);

  const phone = normalizePhone(rawPhone);
  if (!/^\d{7,15}$/.test(phone))
    return err("Please enter a valid phone number");

  const name =
    typeof rawName === "string" ? rawName.trim().slice(0, 80) : undefined;

  // Verify program exists and belongs to this shop
  const program = await db.loyaltyProgram.findFirst({
    where: { id: programId, shopId: session.shopId, active: true },
  });
  if (!program) return err("Loyalty program not found or inactive", 404);

  // Upsert customer
  const existingCustomer = await prisma.customer.findUnique({
    where: { phone_shopId: { phone, shopId: session.shopId } },
  });
  if (!existingCustomer) {
    const currentCount = await prisma.customer.count({
      where: { shopId: session.shopId },
    });
    const shop = await prisma.shop.findUnique({
      where: { id: session.shopId },
      select: { freeLimit: true },
    });
    if (shop && currentCount >= shop.freeLimit) {
      return err(
        `Customer limit reached (${shop.freeLimit}). Ask admin to increase.`,
        403,
      );
    }
  }

  const customer = await prisma.customer.upsert({
    where: { phone_shopId: { phone, shopId: session.shopId } },
    update: name ? { name } : {},
    create: { phone, name: name || null, shopId: session.shopId },
  });

  // Add program stamp
  await db.programStamp.create({
    data: {
      programId,
      shopId: session.shopId,
      customerId: customer.id,
      redeemed: false,
    },
  });

  const walletAccount = await prisma.customerAccount.findUnique({
    where: { phone: customer.phone },
    select: { id: true, phone: true },
  });

  if (walletAccount) {
    const shopForWallet = await prisma.shop.findUnique({
      where: { id: session.shopId },
      select: { name: true },
    });

    if (shopForWallet) {
      await prisma.customerWalletEntry.upsert({
        where: {
          accountId_shopId_phone: {
            accountId: walletAccount.id,
            shopId: session.shopId,
            phone: walletAccount.phone,
          },
        },
        update: {
          shopName: shopForWallet.name,
          lastVisit: new Date(),
        },
        create: {
          accountId: walletAccount.id,
          shopId: session.shopId,
          shopName: shopForWallet.name,
          phone: walletAccount.phone,
        },
      });
    }
  }

  // Get active stamp count for this program
  const activeStamps = await db.programStamp.count({
    where: { programId, customerId: customer.id, redeemed: false },
  });

  const shop = await prisma.shop.findUnique({
    where: { id: session.shopId },
    select: { shopLogo: true, themeColor: true },
  });

  return ok({
    requested: true,
    isProgramStamp: true,
    programId: program.id,
    programName: program.name,
    customer: { id: customer.id, name: customer.name, phone: customer.phone },
    activeStamps,
    stampGoal: program.stampGoal,
    isRewardReady: activeStamps >= program.stampGoal,
    reward: program.reward,
    stampLogo: program.stampLogo,
    shopLogo: shop?.shopLogo || null,
    themeColor: program.themeColor || shop?.themeColor || "#e8a24b",
  });
}
