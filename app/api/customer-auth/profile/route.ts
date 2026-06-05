// app/api/customer-auth/profile/route.ts
import { prisma } from '@/lib/prisma'
import { getCustomerSession } from '@/lib/customer-auth'
import { err, ok } from '@/lib/api'
import bcrypt from 'bcryptjs'
import { cookies } from 'next/headers'

const db = prisma as any

export async function GET() {
  const session = await getCustomerSession()
  if (!session) return err('Not authenticated', 401)

  const account = await prisma.customerAccount.findUnique({
    where: { id: session.customerId },
    select: { id: true, name: true, phone: true, createdAt: true },
  })
  if (!account) return err('Account not found', 404)
  return ok(account)
}

export async function PATCH(req: Request) {
  const session = await getCustomerSession()
  if (!session) return err('Not authenticated', 401)

  const { name, currentPin, newPin } = await req.json()
  const data: Record<string, unknown> = {}

  if (name !== undefined) {
    if (!name?.trim()) return err('Name cannot be empty')
    data.name = name.trim().slice(0, 80)
  }

  if (newPin !== undefined) {
    if (!currentPin) return err('Current PIN required to set new PIN')
    if (!/^\d{4}$/.test(newPin)) return err('New PIN must be exactly 4 digits')

    const account = await prisma.customerAccount.findUnique({
      where: { id: session.customerId },
      select: { pin: true }
    })
    if (!account) return err('Account not found', 404)

    const valid = await bcrypt.compare(currentPin, account.pin)
    if (!valid) return err('Current PIN is incorrect', 401)

    data.pin = await bcrypt.hash(newPin, 10)
  }

  if (Object.keys(data).length === 0) return err('Nothing to update')

  const updated = await prisma.customerAccount.update({
    where: { id: session.customerId },
    data,
    select: { id: true, name: true, phone: true, createdAt: true },
  })
  return ok(updated)
}

export async function DELETE() {
  const session = await getCustomerSession()
  if (!session) return err('Not authenticated', 401)

  // Delete wallet entries and push subs
  await db.customerWalletEntry.deleteMany({ where: { accountId: session.customerId } })
  await db.pushSubscription.deleteMany({ where: { accountId: session.customerId } })
  await prisma.customerAccount.delete({ where: { id: session.customerId } })

  const cookieStore = await cookies()
  cookieStore.delete('bp_customer_token')

  return ok({ deleted: true })
}