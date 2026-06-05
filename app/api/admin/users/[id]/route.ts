import { prisma } from "@/lib/prisma";
import { err, ok } from "@/lib/api";
import { requireAdmin, hasPermission } from "@/lib/admin-auth";
import bcrypt from "bcryptjs";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = await requireAdmin(req);
  if (
    !admin ||
    (!hasPermission(admin, "users.view") &&
      !hasPermission(admin, "users.manage"))
  ) {
    return err("Unauthorized", 401);
  }
  const { id } = await params;
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      username: true,
      roleId: true,
      role: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  if (!user) return err("User not found", 404);
  return ok({ data: user });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = await requireAdmin(req);
  if (!admin || !hasPermission(admin, "users.manage"))
    return err("Unauthorized", 401);

  const { id } = await params;
  let body: any;
  try {
    body = await req.json();
  } catch {
    return err("Invalid JSON body", 400);
  }

  const updates: any = {};
  if (body.roleId) updates.roleId = body.roleId;
  if (body.status) updates.status = body.status;
  if (body.password) {
    if (typeof body.password !== "string" || body.password.length < 6)
      return err("password must be at least 6 characters", 400);
    updates.password = await bcrypt.hash(body.password, 10);
  }

  try {
    const user = await prisma.user.update({
      where: { id },
      data: updates,
      select: {
        id: true,
        username: true,
        roleId: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    return ok({ data: user });
  } catch (e: any) {
    return err(e?.message || "Update failed", 500);
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const admin = await requireAdmin(req);
  if (!admin || !hasPermission(admin, "users.manage"))
    return err("Unauthorized", 401);

  const { id } = await params;
  try {
    const user = await prisma.user.update({
      where: { id },
      data: { status: "DISABLED" },
      select: { id: true, username: true, status: true },
    });
    return ok({ data: user });
  } catch (e: any) {
    return err(e?.message || "Delete failed", 500);
  }
}
