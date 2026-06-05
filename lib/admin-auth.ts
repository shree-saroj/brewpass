import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { hasPermission } from "@/lib/admin-permissions";

export { hasPermission };

export const COOKIE_NAME = "bp_admin_token";

// Enforce explicit JWT secret in non-development environments.
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET && process.env.NODE_ENV !== "development") {
  throw new Error("JWT_SECRET must be set in non-development environments");
}
const SECRET = JWT_SECRET ?? "brewpass-dev-secret";

export function signAdminToken(payload: {
  userId: string;
  username: string;
  role: string;
}) {
  return jwt.sign(payload, SECRET, { expiresIn: "7d" });
}

export function verifyAdminToken(token: string) {
  try {
    return jwt.verify(token, SECRET) as {
      userId: string;
      username: string;
      role: string;
    };
  } catch (e) {
    // Keep simple null surface for invalid tokens
    return null;
  }
}

export async function requireAdmin(req?: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (!token) return null;
    const payload = verifyAdminToken(token);
    if (!payload) return null;
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      include: { role: true },
    });
    if (!user) return null;
    if (user.status !== "ACTIVE") return null;
    return user;
  } catch (e) {
    console.error("requireAdmin error:", e);
    return null;
  }
}

export async function requirePermission(
  req: Request | undefined,
  permission: string,
) {
  const admin = await requireAdmin(req);
  if (!admin) return null;
  if (!hasPermission(admin, permission)) return null;
  return admin;
}

export async function clearAdminCookie() {
  const cookieStore = await cookies();
  try {
    // remove cookie by setting it to expired (server-side not supported in all runtimes)
    cookieStore.set({ name: COOKIE_NAME, value: "", maxAge: 0, path: "/" });
  } catch (e) {
    console.error("clearAdminCookie error:", e);
  }
}
