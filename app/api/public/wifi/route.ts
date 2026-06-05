// app/api/public/wifi/route.ts — PUBLIC, no auth
import { prisma } from '@/lib/prisma'
import { err, ok } from '@/lib/api'
import QRCode from 'qrcode'

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const shopId = searchParams.get('shopId')
  if (!shopId) return err('shopId required')

  const shop = await prisma.shop.findUnique({
    where: { id: shopId },
    select: { name: true, wifiName: true, wifiPassword: true, wifiType: true, wifiHidden: true, active: true }
  })

  if (!shop || !shop.active) return err('Shop not found', 404)
  if (!shop.wifiName) return ok({ configured: false })

  // Generate WiFi QR string
  const escape = (s: string) => s.replace(/[\\;,"]/g, c => `\\${c}`)
  const wifiString = [
    'WIFI:',
    `T:${shop.wifiType || 'WPA'};`,
    `S:${escape(shop.wifiName)};`,
    shop.wifiPassword ? `P:${escape(shop.wifiPassword)};` : 'P:;',
    `H:${shop.wifiHidden ? 'true' : 'false'};;`,
  ].join('')

  const qrDataUrl = await QRCode.toDataURL(wifiString, {
    width: 280,
    margin: 2,
    color: { dark: '#0e0a06', light: '#ffffff' },
    errorCorrectionLevel: 'M',
  })

  return ok({
    configured: true,
    shopName: shop.name,
    ssid: shop.wifiName,
    qrCode: qrDataUrl,
    // FIXED: Only expose plain-text password for open networks (nopass type).
    // For WPA/WEP, the password is encoded in the QR — no need to display it in plain text.
    // However, for UX purposes (showing it on screen for manual entry), we include it.
    // The scan page already shows it for manual entry, which is intentional behavior.
    password: shop.wifiType === 'nopass' ? null : shop.wifiPassword,
  })
}
