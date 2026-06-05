import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, hasPermission } from "@/lib/admin-auth";
import { ok, err } from "@/lib/api";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireAdmin(req);
  if (!user || !hasPermission(user, "roles.manage")) {
    return err("Unauthorized", 401);
  }

  try {
    const { id } = await params;
    const body = await req.json();
    const { name, permissions } = body;

    if (!name || typeof name !== "string") {
      return err("Invalid name", 400);
    }

    const role = await prisma.role.update({
      where: { id },
      data: {
        name,
        permissions: Array.isArray(permissions) ? permissions : [],
      },
    });

    return ok(role);
  } catch (e: any) {
    console.error(e);
    if (e.code === 'P2002') {
      return err("Role name already exists", 400);
    }
    return err("Failed to update role", 500);
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireAdmin(req);
  if (!user || !hasPermission(user, "roles.manage")) {
    return err("Unauthorized", 401);
  }

  try {
    const { id } = await params;
    
    // Check if role is used by any users
    const usersCount = await prisma.user.count({ where: { roleId: id } });
    if (usersCount > 0) {
      return err("Cannot delete role that is assigned to users. Reassign users first.", 400);
    }

    await prisma.role.delete({ where: { id } });
    return ok({ success: true });
  } catch (e) {
    console.error(e);
    return err("Failed to delete role", 500);
  }
}
