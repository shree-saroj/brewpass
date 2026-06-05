// app/api/loyalty-programs/route.ts
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { err, ok } from '@/lib/api'

const db = prisma as any

export async function GET() {
  const session = await getSession()
  if (!session) return err('Unauthorized', 401)

  const programs = await db.loyaltyProgram.findMany({
    where: { shopId: session.shopId },
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    include: {
      _count: {
        select: { stamps: true, stampRequests: { where: { status: 'pending' } } }
      }
    }
  })
  return ok(programs)
}

export async function POST(req: Request) {
  const session = await getSession()
  if (!session) return err('Unauthorized', 401)

  const { name, description, stampGoal, reward, stampLogo, themeColor } = await req.json()
  if (!name?.trim()) return err('Program name required')
  if (!reward?.trim()) return err('Reward description required')
  if (!stampGoal || stampGoal < 1 || stampGoal > 50) return err('Stamp goal must be 1–50')

  // Count existing programs
  const count = await db.loyaltyProgram.count({ where: { shopId: session.shopId } })
  const shop = await prisma.shop.findUnique({ where: { id: session.shopId }, select: { plan: true } })

  // Free plan: max 1 program, basic: max 3, pro: unlimited
  const limits: Record<string, number> = { free: 1, basic: 3, pro: Infinity }
  const limit = limits[shop?.plan || 'free'] ?? 1
  if (count >= limit) {
    return err(`Your ${shop?.plan || 'free'} plan allows up to ${limit === Infinity ? 'unlimited' : limit} loyalty program${limit === 1 ? '' : 's'}. Upgrade to add more.`, 403)
  }

  const program = await db.loyaltyProgram.create({
    data: {
      shopId: session.shopId,
      name: name.trim(),
      description: description?.trim() || null,
      stampGoal: Number(stampGoal),
      reward: reward.trim(),
      stampLogo: stampLogo || '☕',
      themeColor: themeColor || '#e8a24b',
      active: true,
      sortOrder: count,
    }
  })
  return ok(program, 201)
}