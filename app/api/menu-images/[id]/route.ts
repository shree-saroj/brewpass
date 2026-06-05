import { unlink } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/prisma";
import { err, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/admin-auth";
import { hasPermission } from "@/lib/admin-permissions";

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = await requireAdmin(req);
  if (!admin) return err("Unauthorized", 401);
  if (!(admin.role?.name === "Super Admin" || hasPermission(admin, "shops.manage") || hasPermission(admin, "emojis.manage"))) {
    return err("Forbidden", 403);
  }

  const { id } = await params;

  const asset = await prisma.menuImageAsset.findUnique({ where: { id } });
  if (!asset) return err("Image not found", 404);

  try {
    await unlink(path.join(process.cwd(), "public", asset.filePath));
  } catch {
    // File may already be gone; remove the database record either way.
  }

  await prisma.menuImageAsset.delete({ where: { id } });
  return ok({ deleted: true });
}
