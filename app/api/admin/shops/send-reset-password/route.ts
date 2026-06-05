import { requireAdmin } from "@/lib/admin-auth";
import { hasPermission } from "@/lib/admin-permissions";
import { err, ok } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { sendResetEmail } from "@/lib/email";
import { getBaseUrl } from "@/lib/url";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const admin = await requireAdmin(req);
    if (!admin) return err("Unauthorized", 401);
    if (!(admin.role?.name === "Super Admin" || hasPermission(admin, "shops.update")))
      return err("Forbidden", 403);

    const { shopId } = await req.json();

    if (!shopId) return err("Shop ID is required", 400);

    // Check if shop exists
    const shop = await prisma.shop.findUnique({
      where: { id: shopId },
      select: { id: true, email: true, name: true },
    });

    if (!shop) {
      return err("Shop not found", 404);
    }

    // Generate a secure random token valid for 15 minutes
    const token = crypto.randomBytes(32).toString("hex");
    const expiry = new Date(Date.now() + 15 * 60 * 1000);

    // Update shop with reset token
    await prisma.shop.update({
      where: { id: shopId },
      data: { resetToken: token, resetTokenExpiry: expiry },
    });

    // Send reset email
    const resetLink = `${getBaseUrl(req)}/reset-password?token=${token}`;
    await sendResetEmail(shop.email, resetLink);

    return ok({
      success: true,
      message: `Password reset link has been sent to ${shop.email}`,
    });
  } catch (e) {
    console.error("[SEND-RESET-PASSWORD]", e);
    return err("Failed to send reset password link", 500);
  }
}
