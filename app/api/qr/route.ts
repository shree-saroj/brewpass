// app/api/qr/route.ts
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { err, ok } from "@/lib/api";
import { getScanUrl } from "@/lib/url";
import QRCode from "qrcode";

export async function GET(req: Request) {
  const session = await getSession();
  if (!session) return err("Unauthorized", 401);

  // Generate QR code for /scan/[shopId] (customer scan view)
  const scanUrl = getScanUrl(session.shopId, req);

  const qrDataUrl = await QRCode.toDataURL(scanUrl, {
    width: 300,
    margin: 2,
    color: { dark: "#0e0a06", light: "#ffffff" },
    errorCorrectionLevel: "M",
  });

  await prisma.shop.update({
    where: { id: session.shopId },
    data: { qrCode: qrDataUrl },
  });

  return ok({ qrCode: qrDataUrl, scanUrl });
}
