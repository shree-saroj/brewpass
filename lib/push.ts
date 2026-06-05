// lib/push.ts — Web Push notification helpers
// Setup: npm install web-push
// Generate keys: npx web-push generate-vapid-keys
// Add to .env: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_EMAIL

import { prisma } from '@/lib/prisma'

const db = prisma as any

// Lazy-load web-push to avoid build errors if not installed
async function getWebPush() {
  try {
    const webpush = await import('web-push')
    const publicKey = process.env.VAPID_PUBLIC_KEY
    const privateKey = process.env.VAPID_PRIVATE_KEY
    const email = process.env.VAPID_EMAIL || 'mailto:hello@brewpass.com'

    if (!publicKey || !privateKey) {
      console.warn('[PUSH] VAPID keys not configured. Push notifications disabled.')
      return null
    }

    webpush.default.setVapidDetails(email, publicKey, privateKey)
    return webpush.default
  } catch {
    console.warn('[PUSH] web-push not installed. Run: npm install web-push')
    return null
  }
}

export interface PushPayload {
  title: string
  body: string
  icon?: string
  badge?: string
  tag?: string
  data?: Record<string, unknown>
}

// Send push to all subscriptions for a shop (staff devices)
export async function sendPushToShop(shopId: string, payload: PushPayload) {
  const webpush = await getWebPush()
  if (!webpush) return

  const subs = await db.pushSubscription.findMany({ where: { shopId } })
  const message = JSON.stringify(payload)

  await Promise.allSettled(
    subs.map(async (sub: any) => {
      try {
        await webpush.sendNotification(
          { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
          message
        )
      } catch (e: any) {
        // Remove expired/invalid subscriptions
        if (e.statusCode === 410 || e.statusCode === 404) {
          await db.pushSubscription.delete({ where: { id: sub.id } }).catch(() => {})
        }
      }
    })
  )
}

// Send push to a customer account
export async function sendPushToCustomer(accountId: string, payload: PushPayload) {
  const webpush = await getWebPush()
  if (!webpush) return

  const subs = await db.pushSubscription.findMany({ where: { accountId } })
  const message = JSON.stringify(payload)

  await Promise.allSettled(
    subs.map(async (sub: any) => {
      try {
        await webpush.sendNotification(
          { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
          message
        )
      } catch (e: any) {
        if (e.statusCode === 410 || e.statusCode === 404) {
          await db.pushSubscription.delete({ where: { id: sub.id } }).catch(() => {})
        }
      }
    })
  )
}