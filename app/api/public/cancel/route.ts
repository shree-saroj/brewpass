// app/api/public/cancel/route.ts
import { prisma } from '@/lib/prisma'
import { err, ok } from '@/lib/api'
import { normalizePhone } from '@/lib/phone'

const db = prisma as any

export async function POST(req: Request) {
  let body: Record<string, unknown>
  try { body = await req.json() }
  catch { return err('Invalid request body', 400) }

  const { shopId, phone, programId } = body

  if (!shopId || typeof shopId !== 'string') return err('Shop ID required', 400)
  if (!phone || typeof phone !== 'string' || !phone.trim()) return err('Phone number required', 400)

  const normalizedPhone = normalizePhone(phone)
  if (!/^\d{7,15}$/.test(normalizedPhone)) return err('Invalid phone number', 400)

  try {
    // Cancel program request if programId is provided
    if (programId && typeof programId === 'string') {
      await db.programStampRequest.deleteMany({
        where: {
          shopId,
          phone: normalizedPhone,
          programId,
          status: 'pending'
        }
      })
    } else {
      // Cancel legacy stamp request
      await prisma.stampRequest.deleteMany({
        where: {
          shopId,
          phone: normalizedPhone,
          status: 'pending'
        }
      })
    }

    return ok({ cancelled: true })
  } catch (error) {
    console.error('Cancel request error:', error)
    return err('Failed to cancel request', 500)
  }
}
