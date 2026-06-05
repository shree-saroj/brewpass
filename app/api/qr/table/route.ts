// app/api/qr/table/route.ts
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { err, ok } from "@/lib/api";
import { getTableUrl } from "@/lib/url";
import QRCode from "qrcode";

export async function GET(req: Request) {
  const session = await getSession();
  if (!session) return err("Unauthorized", 401);

  // Generate QR code for /table/[shopId] (table view)
  const scanUrl = getTableUrl(session.shopId, req);

  const qrDataUrl = await QRCode.toDataURL(scanUrl, {
    width: 512,
    margin: 2,
    color: { dark: "#0e0a06", light: "#ffffff" },
    errorCorrectionLevel: "M",
  });

  return ok({ qrCode: qrDataUrl, scanUrl });
}
