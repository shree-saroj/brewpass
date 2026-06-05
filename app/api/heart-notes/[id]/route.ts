// app/api/heart-notes/[id]/route.ts
// NOTE: Run `npx prisma generate` to regenerate the Prisma client if TS errors persist.
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { err, ok } from '@/lib/api'

const db = prisma as any

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession()
  if (!session) return err('Unauthorized', 401)

  const { id } = await params
  const body = await req.json()
  const { action, noteText, mood, color } = body

  const note = await db.heartNote.findFirst({
    where: { id, shopId: session.shopId },
  })
  if (!note) return err('Note not found', 404)

  const data: Record<string, unknown> = {}

  // Handle status changes
  if (action === 'approve') {
    data.status = 'approved'
    data.approvedAt = new Date()
  } else if (action === 'reject') {
    data.status = 'rejected'
    data.approvedAt = null
  } else if (action === 'pending') {
    data.status = 'pending'
    data.approvedAt = null
  }

  // Handle content edits
  const VALID_MOODS = ['happy', 'grateful', 'reflective', 'cozy', 'inspired']
  const VALID_COLORS = ['#fef9c3', '#fce7f3', '#dbeafe', '#dcfce7', '#ffe4e6', '#f3e8ff', '#fed7aa']

  if (noteText !== undefined) {
    const clean = String(noteText).trim().replace(/\s+/g, ' ')
    if (clean.length < 3 || clean.length > 280) return err('Note must be 3–280 characters')
    data.noteText = clean
  }
  if (mood !== undefined) {
    if (!VALID_MOODS.includes(mood)) return err('Invalid mood')
    data.mood = mood
  }
  if (color !== undefined) {
    if (!VALID_COLORS.includes(color)) return err('Invalid color')
    data.color = color
  }

  if (Object.keys(data).length === 0) return err('Nothing to update')

  const updated = await db.heartNote.update({ where: { id }, data })
  return ok(updated)
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession()
  if (!session) return err('Unauthorized', 401)

  const { id } = await params

  const note = await db.heartNote.findFirst({
    where: { id, shopId: session.shopId },
  })
  if (!note) return err('Note not found', 404)

  await db.heartNoteReport.deleteMany({ where: { noteId: id } })
  await db.heartNote.delete({ where: { id } })

  return ok({ deleted: true })
}