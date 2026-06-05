// app/api/customer-auth/wallet/route.ts
// Server-side wallet — syncs visited shops to CustomerAccount
import { prisma } from "@/lib/prisma";
import { getCustomerSession } from "@/lib/customer-auth";
import { err, ok } from "@/lib/api";

const db = prisma as any;

// GET: list all wallet entries with live stamp counts
export async function GET() {
  const session = await getCustomerSession();
  if (!session) return err("Not authenticated", 401);

  const entries = await db.customerWalletEntry.findMany({
    where: { accountId: session.customerId },
    orderBy: { lastVisit: "desc" },
  });

  // Fetch live stamp counts for each entry
  const enriched = await Promise.all(
    entries.map(async (e: any) => {
      const shop = await prisma.shop.findUnique({
        where: { id: e.shopId },
        select: {
          name: true,
          stampGoal: true,
          reward: true,
          stampLogo: true,
          shopLogo: true,
          themeColor: true,
          address: true,
          wifiName: true,
          _count: {
            select: { menuItems: true, offers: { where: { active: true } } }
          }
        },
      });
      if (!shop) return null;

      const customer = await prisma.customer.findUnique({
        where: { phone_shopId: { phone: e.phone, shopId: e.shopId } },
        select: { id: true },
      });

      let activeStamps = 0;
      if (customer) {
        activeStamps = await prisma.stamp.count({
          where: { customerId: customer.id, shopId: e.shopId, redeemed: false },
        });
      }

      // Always include active programs; if no customer row exists yet, counts remain 0.
      const progs = await db.loyaltyProgram.findMany({
        where: { shopId: e.shopId, active: true },
        select: {
          id: true,
          name: true,
          stampGoal: true,
          reward: true,
          stampLogo: true,
          themeColor: true,
        },
      });

      const programs: any[] = [];
      for (const prog of progs) {
        let progStamps = 0;
        if (customer) {
          progStamps = await db.programStamp.count({
            where: {
              programId: prog.id,
              customerId: customer.id,
              redeemed: false,
            },
          });
        }
        programs.push({ ...prog, activeStamps: progStamps });
      }

      return {
        id: e.id,
        shopId: e.shopId,
        shopName: shop.name,
        shopLogo: shop.shopLogo,
        stampLogo: shop.stampLogo,
        themeColor: shop.themeColor || "#e8a24b",
        address: shop.address,
        phone: e.phone,
        activeStamps,
        stampGoal: shop.stampGoal,
        reward: shop.reward,
        lastVisit: e.lastVisit,
        hasWifi: !!shop.wifiName,
        menuItemCount: shop._count.menuItems,
        offerCount: shop._count.offers,
        programs, // loyalty programs with individual stamp counts
      };
    }),
  );

  return ok(enriched.filter(Boolean));
}

// POST: upsert a wallet entry
export async function POST(req: Request) {
  const session = await getCustomerSession();
  if (!session) return err("Not authenticated", 401);

  let { shopId, shopName } = await req.json();
  if (!shopId) return err("shopId required");

  // Verify shop exists and get its name if not provided
  const shop = await db.shop.findUnique({
    where: { id: shopId },
    select: { name: true },
  });

  if (!shop) return err("Shop not found", 404);
  if (!shopName) shopName = shop.name;

  // Always use session phone number for uniqueness and security
  const phone = session.phone;
  if (!phone) return err("Session phone number required");

  await db.customerWalletEntry.upsert({
    where: {
      accountId_shopId_phone: { accountId: session.customerId, shopId, phone },
    },
    update: { lastVisit: new Date(), shopName },
    create: { accountId: session.customerId, shopId, shopName, phone },
  });

  return ok({ success: true, saved: true, shopName });
}

// DELETE: remove a wallet entry
export async function DELETE(req: Request) {
  const session = await getCustomerSession();
  if (!session) return err("Not authenticated", 401);

  const { shopId, phone } = await req.json();
  await db.customerWalletEntry.deleteMany({
    where: { accountId: session.customerId, shopId, phone },
  });
  return ok({ removed: true });
}
