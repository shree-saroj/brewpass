import { prisma } from "@/lib/prisma";
import { err, ok } from "@/lib/api";
import { hasPermission, requireAdmin } from "@/lib/admin-auth";

export async function GET(req: Request) {
  const admin = await requireAdmin(req);
  if (!admin) return err("Unauthorized", 401);
  if (!hasPermission(admin, "waitlist.view")) {
    return err("Forbidden", 403);
  }
  const items = await prisma.platformWaitlist.findMany({
    orderBy: { createdAt: "desc" },
  });
  return ok(items);
}

export async function DELETE(req: Request) {
  const admin = await requireAdmin(req);
  if (!admin) return err("Unauthorized", 401);
  if (!hasPermission(admin, "waitlist.manage")) {
    return err("Forbidden", 403);
  }
  const { id } = await req.json();
  await prisma.platformWaitlist.delete({ where: { id } });
  return ok({ deleted: true });
}
