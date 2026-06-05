import { requireAdmin } from "@/lib/admin-auth";
import { hasPermission } from "@/lib/admin-permissions";
import { err, ok } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    const admin = await requireAdmin(req);
    if (!admin) return err("Unauthorized", 401);
    if (
      !(
        admin.role?.name === "Super Admin" ||
        hasPermission(admin, "customer-accounts.update")
      )
    )
      return err("Forbidden", 403);

    const { customerId, newPin } = await req.json();

    if (!customerId) return err("Customer ID is required", 400);
    if (!newPin) return err("New PIN is required", 400);

    // Validate PIN format: must be exactly 4 digits
    if (!/^\d{4}$/.test(newPin)) {
      return err("PIN must be exactly 4 digits", 400);
    }

    // Check if customer account exists
    const account = await prisma.customerAccount.findUnique({
      where: { id: customerId },
    });

    if (!account) {
      return err("Customer account not found", 404);
    }

    // Hash the new PIN with bcrypt (10 rounds for consistency with existing PIN storage)
    const hashedPin = await bcrypt.hash(newPin, 10);

    // Update the PIN
    await prisma.customerAccount.update({
      where: { id: customerId },
      data: { pin: hashedPin },
    });

    return ok({
      success: true,
      message: `PIN has been successfully reset for customer ${account.phone}`,
    });
  } catch (e) {
    console.error("[RESET-PIN]", e);
    return err("Failed to reset PIN", 500);
  }
}
