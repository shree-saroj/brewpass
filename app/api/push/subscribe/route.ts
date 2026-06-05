// app/api/push/subscribe/route.ts
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { getCustomerSession } from '@/lib/customer-auth'
import { err, ok } from '@/lib/api'

const db = prisma as any

export async function POST(req: Request) {
  const { subscription, type } = await req.json()
  // type = 'shop' | 'customer'

  if (!subscription?.endpoint || !subscription?.keys?.p256dh || !subscription?.keys?.auth) {
    return err('Invalid subscription object')
  }

  const data: Record<string, unknown> = {
    endpoint: subscription.endpoint,
    p256dh: subscription.keys.p256dh,
    auth: subscription.keys.auth,
  }

  if (type === 'shop') {
    const session = await getSession()
    if (!session) return err('Unauthorized', 401)
    data.shopId = session.shopId
  } else {
    const session = await getCustomerSession()
    if (!session) return err('Unauthorized', 401)
    data.accountId = session.customerId
  }

  await db.pushSubscription.upsert({
    where: { endpoint: subscription.endpoint },
    update: data,
    create: data,
  })

  return ok({ subscribed: true })
}

export async function DELETE(req: Request) {
  const { endpoint } = await req.json()
  if (!endpoint) return err('endpoint required')
  await db.pushSubscription.deleteMany({ where: { endpoint } }).catch(() => {})
  return ok({ unsubscribed: true })
}

// GET - return the VAPID public key for client-side subscription setup
export async function GET() {
  const key = process.env.VAPID_PUBLIC_KEY
  if (!key) return err('Push notifications not configured', 503)
  return ok({ publicKey: key })
}