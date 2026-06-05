import { prisma } from "@/lib/prisma";
import { err, ok } from "@/lib/api";
import { hasPermission, requireAdmin } from "@/lib/admin-auth";

export async function GET(req: Request) {
  const admin = await requireAdmin(req);
  if (!admin) return err("Unauthorized", 401);
  if (!hasPermission(admin, "emojis.view")) {
    return err("Forbidden", 403);
  }

  const emojis = await (prisma as any).emoji.findMany({
    orderBy: { createdAt: "desc" },
  });
  return ok(emojis);
}

export async function POST(req: Request) {
  const admin = await requireAdmin(req);
  if (!admin) return err("Unauthorized", 401);
  if (!hasPermission(admin, "emojis.manage")) {
    return err("Forbidden", 403);
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return err("Invalid JSON body", 400);
  }

  const { character, name, category } = body;
  if (!character || typeof character !== "string") {
    return err("Valid emoji character required", 400);
  }

  try {
    const emoji = await (prisma as any).emoji.create({
      data: {
        character,
        name: name || null,
        category: category || "General",
      },
    });
    return ok(emoji);
  } catch (e: any) {
    if (e.code === "P2002") {
      return err("Emoji already exists", 400);
    }
    return err("Internal server error", 500);
  }
}
