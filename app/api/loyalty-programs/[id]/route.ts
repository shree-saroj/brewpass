// app/api/loyalty-programs/[id]/route.ts
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { err, ok } from '@/lib/api'

const db = prisma as any

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession()
  if (!session) return err('Unauthorized', 401)

  const { id } = await params
  const program = await db.loyaltyProgram.findFirst({ where: { id, shopId: session.shopId } })
  if (!program) return err('Program not found', 404)

  const body = await req.json()
  const allowed = ['name', 'description', 'stampGoal', 'reward', 'stampLogo', 'themeColor', 'active', 'sortOrder']
  const data: Record<string, unknown> = {}
  for (const k of allowed) {
    if (body[k] !== undefined) data[k] = body[k]
  }

  const updated = await db.loyaltyProgram.update({ where: { id }, data })
  return ok(updated)
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession()
  if (!session) return err('Unauthorized', 401)

  const { id } = await params
  const program = await db.loyaltyProgram.findFirst({ where: { id, shopId: session.shopId } })
  if (!program) return err('Program not found', 404)

  // Check for active stamps
  const stampCount = await db.programStamp.count({ where: { programId: id } })
  if (stampCount > 0) {
    // Soft delete — just deactivate
    await db.loyaltyProgram.update({ where: { id }, data: { active: false } })
    return ok({ deactivated: true, reason: 'Has existing stamps — deactivated instead of deleted' })
  }

  await db.programStampRequest.deleteMany({ where: { programId: id } })
  await db.loyaltyProgram.delete({ where: { id } })
  return ok({ deleted: true })
}