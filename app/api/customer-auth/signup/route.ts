// app/api/customer-auth/signup/route.ts
// NEW: Customer PWA sign-up — phone + name + 4-digit PIN
import { prisma } from '@/lib/prisma'
import { err, ok } from '@/lib/api'
import { normalizePhone } from '@/lib/phone'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { cookies } from 'next/headers'

const SECRET = process.env.JWT_SECRET || 'brewpass-dev-secret'

export async function POST(req: Request) {
  try {
    const { phone: rawPhone, name, pin } = await req.json()

    if (!rawPhone?.trim()) return err('Phone number required')
    if (!name?.trim()) return err('Name required')
    if (!pin || !/^\d{4}$/.test(pin)) return err('PIN must be exactly 4 digits')

    const phone = normalizePhone(rawPhone)

    const existing = await prisma.customerAccount.findUnique({ where: { phone } })
    if (existing) return err('An account with this number already exists. Please sign in.', 409)

    const pinHash = await bcrypt.hash(pin, 10)
    const account = await prisma.customerAccount.create({
      data: { phone, name: name.trim(), pin: pinHash },
    })

    const token = jwt.sign({ customerId: account.id, phone: account.phone }, SECRET, { expiresIn: '90d' })
    const cookieStore = await cookies()
    cookieStore.set('bp_customer_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 90,
      path: '/',
      sameSite: 'lax',
    })

    return ok({ id: account.id, name: account.name, phone: account.phone }, 201)
  } catch (e) {
    console.error('[customer-auth/signup]', e)
    return err('Server error', 500)
  }
}