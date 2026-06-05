// app/api/auth/forgot-password/route.ts
import { prisma } from '@/lib/prisma'
import { err, ok } from '@/lib/api'
import { getBaseUrl } from '@/lib/url'
import { sendResetEmail } from '@/lib/email'
import crypto from 'crypto'

export async function POST(req: Request) {
  try {
    const { email } = await req.json()
    if (!email) return err('Email is required')

    const shop = await prisma.shop.findUnique({
      where: { email: email.toLowerCase().trim() },
    })

    // Always return the same message — don't reveal whether the email exists
    if (!shop) {
      return ok({ message: 'If that email is registered, a reset link has been sent.' })
    }

    // Generate a secure random token valid for 15 minutes
    const token  = crypto.randomBytes(32).toString('hex')
    const expiry = new Date(Date.now() + 15 * 60 * 1000)

    await prisma.shop.update({
      where: { id: shop.id },
      data: { resetToken: token, resetTokenExpiry: expiry },
    })

    const resetLink = `${getBaseUrl(req)}/reset-password?token=${token}`
    await sendResetEmail(shop.email, resetLink)

    return ok({ message: 'If that email is registered, a reset link has been sent.' })

  } catch (e) {
    console.error('[FORGOT-PASSWORD]', e)
    return err('Failed to send reset email')
  }
}