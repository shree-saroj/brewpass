// app/api/public/nearby/route.ts — PUBLIC, no auth
import { prisma } from '@/lib/prisma'
import { err, ok } from '@/lib/api'
import { getDistanceMetres } from '@/lib/geo'

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const lat = parseFloat(searchParams.get('lat') || '')
  const lng = parseFloat(searchParams.get('lng') || '')

  if (isNaN(lat) || isNaN(lng)) return err('lat and lng required')

  const shops = await prisma.shop.findMany({
    where: { active: true },
    select: {
      id: true, name: true,
      latitude: true, longitude: true, radiusMeters: true,
      locationSet: true, themeColor: true, shopLogo: true,
    },
  })

  let closest: {
    shopId: string; shopName: string; distance: number
    themeColor: string; shopLogo: string | null
  } | null = null

  for (const shop of shops) {
    if (!shop.locationSet || !shop.latitude || !shop.longitude) continue
    const dist = getDistanceMetres(lat, lng, shop.latitude, shop.longitude)
    const welcomeRadius = (shop.radiusMeters || 150) + 50
    if (dist <= welcomeRadius) {
      if (!closest || dist < closest.distance) {
        closest = {
          shopId: shop.id,
          shopName: shop.name,
          distance: Math.round(dist),
          themeColor: shop.themeColor || '#e8a24b',
          shopLogo: shop.shopLogo,
        }
      }
    }
  }

  if (!closest) return ok(null)
  return ok(closest)
}