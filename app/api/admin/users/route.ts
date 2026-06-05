import { prisma } from "@/lib/prisma";
import { err, ok } from "@/lib/api";
import bcrypt from "bcryptjs";
import { requirePermission } from "@/lib/admin-auth";

export async function GET(req: Request) {
  const admin = await requirePermission(req, "users.view");
  if (!admin) return err("Forbidden", 403);

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, Number(searchParams.get("page") || 1));
  const limit = Math.min(200, Number(searchParams.get("limit") || 50));
  const skip = (page - 1) * limit;
  const roleId = searchParams.get("roleId") || undefined;
  const q = searchParams.get("search") || undefined;

  const where: any = {};
  if (roleId) where.roleId = roleId;
  if (q) {
    where.OR = [{ username: { contains: q, mode: "insensitive" } }];
  }

  const [data, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        username: true,
        roleId: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    }),
    prisma.user.count({ where }),
  ]);

  return ok({ data, page, limit, total });
}

export async function POST(req: Request) {
  const admin = await requirePermission(req, "users.manage");
  if (!admin) return err("Forbidden", 403);

  let body: any;
  try {
    body = await req.json();
  } catch {
    return err("Invalid JSON body", 400);
  }

  const { username, password, roleId } = body;
  if (!username || typeof username !== "string")
    return err("username required", 400);
  if (!password || typeof password !== "string" || password.length < 6)
    return err("password must be at least 6 characters", 400);
  if (!roleId || typeof roleId !== "string") return err("roleId required", 400);

  const existing = await prisma.user.findUnique({ where: { username } });
  if (existing) return err("username already exists", 409);

  const hashed = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { username, password: hashed, roleId },
    select: {
      id: true,
      username: true,
      role: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return ok({ data: user });
}
