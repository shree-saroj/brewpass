import { prisma } from "@/lib/prisma";
import { err, ok } from "@/lib/api";
import { hasPermission, requireAdmin } from "@/lib/admin-auth";

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = await requireAdmin(req);
  if (!admin) return err("Unauthorized", 401);
  if (!hasPermission(admin, "emojis.manage")) {
    return err("Forbidden", 403);
  }

  const resolvedParams = await params;
  try {
    await (prisma as any).emoji.delete({
      where: { id: resolvedParams.id },
    });
    return ok({ deleted: true });
  } catch (e: any) {
    return err("Could not delete emoji", 500);
  }
}
