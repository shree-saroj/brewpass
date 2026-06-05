import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { err, ok } from "@/lib/api";
import { signAdminToken } from "@/lib/admin-auth";

const COOKIE_NAME = "bp_admin_token";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const username =
      typeof body?.username === "string"
        ? body.username.trim().toLowerCase()
        : "";
    const password = typeof body?.password === "string" ? body.password : "";
    if (!username || !password)
      return err("Username and password required", 400);

    const user = await prisma.user.findUnique({ where: { username }, include: { role: true } });
    if (!user) return err("Invalid credentials", 401);
    if (user.status !== "ACTIVE") return err("User is disabled", 403);

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return err("Invalid credentials", 401);

    const token = signAdminToken({
      userId: user.id,
      username: user.username,
      role: user.role?.name || "Unknown",
    });
    const cookieStore = await cookies();
    // Use object form for cookies().set to be compatible with Next's API
    cookieStore.set({
      name: COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
      sameSite: "lax",
    });

    return ok({ id: user.id, username: user.username, role: user.role?.name || "Unknown" });
  } catch (e) {
    console.error(e);
    return err("Server error", 500);
  }
}
