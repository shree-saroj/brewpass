// app/api/heart-notes/route.ts
// NOTE: Run `npx prisma generate` to regenerate the Prisma client if TS errors persist.
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { err, ok } from '@/lib/api'

const db = prisma as any

export async function GET(req: Request) {
  const session = await getSession()
  if (!session) return err('Unauthorized', 401)

  const { searchParams } = new URL(req.url)
  const status = searchParams.get('status') || 'pending' // pending | approved | rejected | all

  const where: Record<string, unknown> = { shopId: session.shopId }
  if (status !== 'all') where.status = status

  const notes = await db.heartNote.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      authorName: true,
      authorPhone: true,
      noteText: true,
      mood: true,
      color: true,
      status: true,
      createdAt: true,
      approvedAt: true,
      expiresAt: true,
      reportCount: true,
    },
  })
  return ok(notes)
}

export async function DELETE(req: Request) {
  const session = await getSession()
  if (!session) return err('Unauthorized', 401)

  const { id } = await req.json()
  if (!id) return err('Note ID required')

  const note = await db.heartNote.findFirst({
    where: { id, shopId: session.shopId },
  })
  if (!note) return err('Note not found', 404)

  await db.heartNoteReport.deleteMany({ where: { noteId: id } })
  await db.heartNote.delete({ where: { id } })

  return ok({ deleted: true })
}