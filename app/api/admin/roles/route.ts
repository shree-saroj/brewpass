import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, hasPermission } from "@/lib/admin-auth";
import { ok, err } from "@/lib/api";

export async function GET(req: Request) {
  const user = await requireAdmin(req);
  if (!user || !hasPermission(user, "roles.view") && !hasPermission(user, "roles.manage")) {
    return err("Unauthorized", 401);
  }

  try {
    const roles = await prisma.role.findMany({
      include: {
        _count: {
          select: { users: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    return ok(roles);
  } catch (e) {
    console.error(e);
    return err("Failed to fetch roles", 500);
  }
}

export async function POST(req: Request) {
  const user = await requireAdmin(req);
  if (!user || !hasPermission(user, "roles.manage")) {
    return err("Unauthorized", 401);
  }

  try {
    const body = await req.json();
    const { name, permissions } = body;

    if (!name || typeof name !== "string") {
      return err("Invalid name", 400);
    }

    const role = await prisma.role.create({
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
    return err("Failed to create role", 500);
  }
}
