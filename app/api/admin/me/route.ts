import { err, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/admin-auth";

export async function GET(req: Request) {
  const admin = await requireAdmin(req);
  if (!admin) return err("Unauthorized", 401);

  return ok({
    id: admin.id,
    username: admin.username,
    role: {
      name: admin.role?.name || "Unknown",
      permissions: Array.isArray(admin.role?.permissions)
        ? admin.role.permissions
        : [],
    },
  });
}
