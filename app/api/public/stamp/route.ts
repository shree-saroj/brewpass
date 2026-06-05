// app/api/public/stamp/route.ts — updated to support loyalty programs
import { prisma } from '@/lib/prisma'
import { err, ok } from '@/lib/api'
import { canAddCustomer, isPlanActive, getCustomerLimit } from '@/lib/plans'
import { normalizePhone } from '@/lib/phone'
import { isWithinRadius } from '@/lib/geo'

const db = prisma as any
const COOLDOWN_MS = parseInt(process.env.STAMP_COOLDOWN_MS || '600000', 10)

export async function POST(req: Request) {
  let body: Record<string, unknown>
  try { body = await req.json() }
  catch { return err('Invalid request body', 400) }

  const { shopId, phone: rawPhone, name: rawName, latitude, longitude, locationAccuracy, programId } = body

  if (!shopId || typeof shopId !== 'string') return err('Shop ID required')
  if (!rawPhone || typeof rawPhone !== 'string' || !rawPhone.trim()) return err('Phone number required')

  const phone = normalizePhone(rawPhone)
  if (!/^\d{7,15}$/.test(phone)) return err('Please enter a valid phone number')

  const name = typeof rawName === 'string' ? rawName.trim().slice(0, 80) : undefined

  const shop = await prisma.shop.findUnique({
    where: { id: shopId },
    select: {
      id: true, name: true, stampGoal: true, reward: true,
      plan: true, planExpiresAt: true, active: true,
      freeLimit: true, stampLogo: true, shopLogo: true, themeColor: true,
      latitude: true, longitude: true, radiusMeters: true, locationSet: true,
    }
  })
  if (!shop) return err('Shop not found', 404)
  if (!isPlanActive(shop)) return err("This café's loyalty program is currently paused.", 403)

  // ── GPS Geofencing ────────────────────────────────────────────────────────
  if (shop.locationSet && shop.latitude !== null && shop.longitude !== null) {
    if (latitude == null || longitude == null) return err('LOCATION_REQUIRED', 403)
    const customerLat = Number(latitude)
    const customerLng = Number(longitude)
    if (isNaN(customerLat) || isNaN(customerLng)) return err('Invalid location data', 400)
    if (!isWithinRadius(customerLat, customerLng, shop.latitude, shop.longitude, shop.radiusMeters ?? 150)) {
      return err('OUTSIDE_RADIUS', 403)
    }
  }

  // ── If a programId is given, use program-specific flow ────────────────────
  if (programId && typeof programId === 'string') {
    const program = await db.loyaltyProgram.findFirst({
      where: { id: programId, shopId, active: true }
    })
    if (!program) return err('Loyalty program not found', 404)

    // Cooldown check per program
    const cooldownSince = new Date(Date.now() - COOLDOWN_MS)
    const existingPending = await db.programStampRequest.findFirst({
      where: { programId, phone, status: 'pending', createdAt: { gte: cooldownSince } }
    })

    // Upsert customer
    const existingCustomer = await prisma.customer.findUnique({
      where: { phone_shopId: { phone, shopId } }
    })
    if (!existingCustomer) {
      const currentCount = await prisma.customer.count({ where: { shopId } })
      if (!canAddCustomer(shop, currentCount)) {
        return err(`This café has reached its customer limit. Please ask the owner to upgrade.`, 403)
      }
    }

    const customer = await prisma.customer.upsert({
      where: { phone_shopId: { phone, shopId } },
      update: name ? { name } : {},
      create: { phone, name: name || null, shopId },
    })

    if (existingPending) {
      const activeStamps = await db.programStamp.count({
        where: { programId, customerId: customer.id, redeemed: false }
      })
      return ok({
        alreadyPending: true,
        programId,
        programName: program.name,
        shopName: shop.name,
        stampLogo: program.stampLogo,
        shopLogo: shop.shopLogo,
        themeColor: program.themeColor || shop.themeColor || '#e8a24b',
        customer: { name: customer.name, phone: customer.phone },
        activeStamps,
        stampGoal: program.stampGoal,
        reward: program.reward,
      })
    }

    await db.programStampRequest.create({
      data: {
        shopId, programId,
        phone, name: name || null,
        customerId: customer.id,
        status: 'pending',
      }
    })

    const activeStamps = await db.programStamp.count({
      where: { programId, customerId: customer.id, redeemed: false }
    })

    return ok({
      alreadyPending: false,
      requested: true,
      programId,
      programName: program.name,
      shopName: shop.name,
      stampLogo: program.stampLogo,
      shopLogo: shop.shopLogo,
      themeColor: program.themeColor || shop.themeColor || '#e8a24b',
      customer: { name: customer.name, phone: customer.phone },
      activeStamps,
      stampGoal: program.stampGoal,
      reward: program.reward,
    })
  }

  // ── Legacy single-program flow (no programId) ─────────────────────────────
  const cooldownSince = new Date(Date.now() - COOLDOWN_MS)
  const existingPending = await prisma.stampRequest.findFirst({
    where: { shopId, phone, status: 'pending', createdAt: { gte: cooldownSince } }
  })

  const existingCustomer = await prisma.customer.findUnique({
    where: { phone_shopId: { phone, shopId } }
  })
  if (!existingCustomer) {
    const currentCount = await prisma.customer.count({ where: { shopId } })
    if (!canAddCustomer(shop, currentCount)) {
      return err(`This café has reached its customer limit of ${getCustomerLimit(shop)}.`, 403)
    }
  }

  const customer = await prisma.customer.upsert({
    where: { phone_shopId: { phone, shopId } },
    update: name ? { name } : {},
    create: { phone, name: name || null, shopId },
  })

  if (existingPending) {
    const activeStamps = await prisma.stamp.count({ where: { customerId: customer.id, shopId, redeemed: false } })
    return ok({
      alreadyPending: true,
      shopName: shop.name, stampLogo: shop.stampLogo, shopLogo: shop.shopLogo,
      themeColor: shop.themeColor || '#e8a24b',
      customer: { name: customer.name, phone: customer.phone },
      activeStamps, stampGoal: shop.stampGoal, reward: shop.reward,
    })
  }

  await prisma.stampRequest.create({
    data: { shopId, phone, name: name || null, customerId: customer.id, status: 'pending' }
  })

  const activeStamps = await prisma.stamp.count({
    where: { customerId: customer.id, shopId, redeemed: false }
  })

  return ok({
    alreadyPending: false, requested: true,
    shopName: shop.name, stampLogo: shop.stampLogo, shopLogo: shop.shopLogo,
    themeColor: shop.themeColor || '#e8a24b',
    customer: { name: customer.name, phone: customer.phone },
    activeStamps, stampGoal: shop.stampGoal, reward: shop.reward,
  })
}