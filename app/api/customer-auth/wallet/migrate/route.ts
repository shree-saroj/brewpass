import { err, ok } from "@/lib/api";
import { getCustomerSession } from "@/lib/customer-auth";
import { prisma } from "@/lib/prisma";

type WalletMigrationEntry = {
  shopId?: string;
  shopName?: string;
};

export async function POST(req: Request) {
  try {
    const session = await getCustomerSession();
    if (!session) return err("Not authenticated", 401);

    const body = await req.json().catch(() => null);
    const entries = Array.isArray(body?.walletEntries)
      ? (body.walletEntries as WalletMigrationEntry[])
      : [];

    if (!entries.length) return ok({ migrated: 0 });

    // Deduplicate by shopId so repeated local entries do not trigger extra writes.
    const uniqueShopIds = [
      ...new Set(entries.map((entry) => entry?.shopId).filter(Boolean)),
    ] as string[];

    let migrated = 0;
    for (const shopId of uniqueShopIds) {
      const shop = await prisma.shop.findUnique({
        where: { id: shopId },
        select: { name: true },
      });
      if (!shop) continue;

      await prisma.customerWalletEntry.upsert({
        where: {
          accountId_shopId_phone: {
            accountId: session.customerId,
            shopId,
            phone: session.phone,
          },
        },
        update: {
          shopName: shop.name,
          lastVisit: new Date(),
        },
        create: {
          accountId: session.customerId,
          shopId,
          shopName: shop.name,
          phone: session.phone,
        },
      });
      migrated += 1;
    }

    return ok({ migrated });
  } catch (e) {
    console.error("[customer-auth/wallet/migrate]", e);
    return err("Server error", 500);
  }
}
