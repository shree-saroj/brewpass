// app/api/admin/customers/route.ts — cross-shop customer search
import { prisma } from "@/lib/prisma";
import { err, ok } from "@/lib/api";
import { requirePermission } from "@/lib/admin-auth";
import { normalizePhone } from "@/lib/phone";

export async function GET(req: Request) {
  const admin = await requirePermission(req, "customers.view");
  if (!admin) return err("Forbidden", 403);

  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q") || "";
  if (query.length < 3)
    return err("Search query must be at least 3 characters");

  const normalized = normalizePhone(query);

  const customers = await prisma.customer.findMany({
    where: {
      OR: [
        { phone: { contains: normalized } },
        { name: { contains: query, mode: "insensitive" } },
      ],
    },
    include: {
      shop: { select: { id: true, name: true, plan: true, themeColor: true } },
      stamps: { select: { id: true, redeemed: true, createdAt: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  const accounts = await prisma.customerAccount.findMany({
    where: {
      OR: [
        { phone: { contains: normalized } },
        { name: { contains: query, mode: "insensitive" } },
      ],
    },
    select: { id: true, phone: true, name: true, createdAt: true },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  const accountPhones = [...new Set(accounts.map((a) => a.phone))];
  const linkedByPhone = new Set(
    (
      await prisma.customer.findMany({
        where: { phone: { in: accountPhones } },
        select: { phone: true },
      })
    ).map((c) => c.phone),
  );

  const linkedRows = customers.map((c) => ({
    id: `cust:${c.id}`,
    customerId: c.id,
    accountId: null,
    isRegisteredOnly: false,
    name: c.name,
    phone: c.phone,
    createdAt: c.createdAt,
    shop: c.shop,
    activeStamps: c.stamps.filter((s) => !s.redeemed).length,
    totalStamps: c.stamps.length,
    totalRedemptions: c.stamps.filter((s) => s.redeemed).length,
    lastVisit: c.stamps[0]?.createdAt || null,
  }));

  const unlinkedRows = accounts
    .filter((a) => !linkedByPhone.has(a.phone))
    .map((a) => ({
      id: `acct:${a.id}`,
      customerId: null,
      accountId: a.id,
      isRegisteredOnly: true,
      name: a.name,
      phone: a.phone,
      createdAt: a.createdAt,
      shop: null,
      activeStamps: 0,
      totalStamps: 0,
      totalRedemptions: 0,
      lastVisit: null,
    }));

  const enriched = [...linkedRows, ...unlinkedRows]
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
    .slice(0, 30);

  return ok(enriched);
}
