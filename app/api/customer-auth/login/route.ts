// app/api/customer-auth/login/route.ts
import { prisma } from '@/lib/prisma'
import { err, ok } from '@/lib/api'
import { normalizePhone } from '@/lib/phone'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { cookies } from 'next/headers'

const SECRET = process.env.JWT_SECRET || 'brewpass-dev-secret'

export async function POST(req: Request) {
  try {
    const { phone: rawPhone, pin } = await req.json()
    if (!rawPhone?.trim() || !pin) return err('Phone and PIN required')

    const phone = normalizePhone(rawPhone)
    const account = await prisma.customerAccount.findUnique({ where: { phone } })
    if (!account) return err('No account found with this number. Please sign up.', 404)

    const valid = await bcrypt.compare(pin, account.pin)
    if (!valid) return err('Incorrect PIN', 401)

    const token = jwt.sign({ customerId: account.id, phone: account.phone }, SECRET, { expiresIn: '90d' })
    const cookieStore = await cookies()
    cookieStore.set('bp_customer_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 90,
      path: '/',
      sameSite: 'lax',
    })

    return ok({ id: account.id, name: account.name, phone: account.phone })
  } catch (e) {
    console.error('[customer-auth/login]', e)
    return err('Server error', 500)
  }
}