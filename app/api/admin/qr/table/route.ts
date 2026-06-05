import QRCode from "qrcode";

import { err, ok } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { getTableUrl } from "@/lib/url";
import { hasPermission, requireAdmin } from "@/lib/admin-auth";

export async function GET(req: Request) {
  const admin = await requireAdmin(req);
  if (!admin) return err("Unauthorized", 401);
  if (!hasPermission(admin, "shops.view")) {
    return err("Forbidden", 403);
  }

  const { searchParams } = new URL(req.url);
  const shopId = searchParams.get("shopId");
  if (!shopId) return err("shopId required", 400);

  const shop = await prisma.shop.findUnique({
    where: { id: shopId },
    select: {
      id: true,
      name: true,
      stampGoal: true,
      reward: true,
      themeColor: true,
      shopLogo: true,
      stampLogo: true,
    },
  });
  if (!shop) return err("Shop not found", 404);

  const scanUrl = getTableUrl(shopId, req);
  const qrCode = await QRCode.toDataURL(scanUrl, {
    width: 512,
    margin: 2,
    color: { dark: "#0e0a06", light: "#ffffff" },
    errorCorrectionLevel: "M",
  });

  const qrCodeUrl = `/api/admin/qr/table/image?shopId=${encodeURIComponent(shopId)}`;

  return ok({ qrCode, qrCodeUrl, scanUrl, shop });
}
