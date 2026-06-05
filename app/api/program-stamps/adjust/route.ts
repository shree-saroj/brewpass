import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { err, ok } from '@/lib/api'

const db = prisma as any

export async function PATCH(req: Request) {
  const session = await getSession()
  if (!session) return err('Unauthorized', 401)

  const { customerId, programId, action, targetCount } = await req.json()
  if (!customerId || !programId) return err('customerId and programId required', 400)

  // Verify program belongs to shop
  const program = await db.loyaltyProgram.findFirst({
    where: { id: programId, shopId: session.shopId }
  })
  if (!program) return err('Program not found', 404)

  const customer = await prisma.customer.findFirst({
    where: { id: customerId, shopId: session.shopId }
  })
  if (!customer) return err('Customer not found', 404)

  const activeStamps = await db.programStamp.findMany({
    where: { customerId, shopId: session.shopId, programId, redeemed: false },
    orderBy: { createdAt: 'desc' }
  })

  if (action === 'remove') {
    if (activeStamps.length === 0) return err('No stamps to remove', 400)
    await db.programStamp.delete({ where: { id: activeStamps[0].id } })
  } else if (action === 'add') {
    await db.programStamp.create({ data: { shopId: session.shopId, customerId, programId } })
  } else if (action === 'set') {
    if (targetCount === undefined || targetCount < 0) return err('Invalid targetCount', 400)
    const current = activeStamps.length
    if (targetCount > current) {
      const toAdd = targetCount - current
      await db.programStamp.createMany({
        data: Array.from({ length: toAdd }).map(() => ({ shopId: session.shopId, customerId, programId }))
      })
    } else if (targetCount < current) {
      const toRemove = activeStamps.slice(0, current - targetCount)
      await db.programStamp.deleteMany({ where: { id: { in: toRemove.map((s: any) => s.id) } } })
    }
  } else {
    return err('Invalid action', 400)
  }

  const newCount = await db.programStamp.count({
    where: { customerId, shopId: session.shopId, programId, redeemed: false }
  })

  return ok({ customerId, programId, activeStamps: newCount, stampGoal: program.stampGoal, isRewardReady: newCount >= program.stampGoal })
}
