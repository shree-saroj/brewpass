// app/api/customer-auth/me/route.ts
import { prisma } from '@/lib/prisma'
import { getCustomerSession } from '@/lib/customer-auth'
import { err, ok } from '@/lib/api'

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