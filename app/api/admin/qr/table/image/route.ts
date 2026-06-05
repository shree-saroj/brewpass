import QRCode from "qrcode";

import { err } from "@/lib/api";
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

  const scanUrl = getTableUrl(shopId, req);
  const png = await QRCode.toBuffer(scanUrl, {
    width: 300,
    margin: 2,
    color: { dark: "#0e0a06", light: "#ffffff" },
    errorCorrectionLevel: "M",
  });

  return new Response(new Uint8Array(png), {
    status: 200,
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "no-store",
    },
  });
}
