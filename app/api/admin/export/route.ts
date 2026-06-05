import { prisma } from "@/lib/prisma";
import { err } from "@/lib/api";
import { hasPermission, requireAdmin } from "@/lib/admin-auth";

export async function GET(req: Request) {
  const admin = await requireAdmin(req);
  if (!admin) return err("Unauthorized", 401);
  if (!hasPermission(admin, "system.reports")) {
    return err("Forbidden", 403);
  }

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const [shops, recentStamps] = await Promise.all([
    prisma.shop.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        address: true,
        plan: true,
        planExpiresAt: true,
        active: true,
        freeLimit: true,
        createdAt: true,
        _count: { select: { customers: true, stamps: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.stamp.groupBy({
      by: ["shopId"],
      where: { createdAt: { gte: thirtyDaysAgo } },
      _count: { id: true },
      _max: { createdAt: true },
    }),
  ]);

  const recentMap = new Map(
    recentStamps.map((r) => [
      r.shopId,
      { count: r._count.id, last: r._max.createdAt },
    ]),
  );

  const headers_csv = [
    "Name",
    "Email",
    "Phone",
    "Address",
    "Plan",
    "Plan Expires",
    "Active",
    "Customers",
    "Total Stamps",
    "Stamps This Month",
    "Last Stamp",
    "Registered",
  ];

  const rows = shops.map((s) => {
    const activity = recentMap.get(s.id);
    return [
      s.name,
      s.email,
      s.phone || "",
      s.address || "",
      s.plan,
      s.planExpiresAt ? new Date(s.planExpiresAt).toLocaleDateString() : "",
      s.active ? "Yes" : "No",
      s._count.customers,
      s._count.stamps,
      activity?.count || 0,
      activity?.last ? new Date(activity.last).toLocaleDateString() : "Never",
      new Date(s.createdAt).toLocaleDateString(),
    ];
  });

  const csv = [headers_csv, ...rows]
    .map((row) =>
      row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","),
    )
    .join("\n");

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="brewpass_shops_${new Date().toISOString().split("T")[0]}.csv"`,
    },
  });
}
