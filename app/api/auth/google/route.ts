import { prisma } from '@/lib/prisma'
import { signToken } from '@/lib/auth'
import { err, ok } from '@/lib/api'
import { OAuth2Client } from 'google-auth-library'
import { cookies } from 'next/headers'
import type { NextRequest } from 'next/server'
import { sendWelcomeEmail } from '@/lib/email'

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID)

export async function POST(req: NextRequest) {
  try {
    const { idToken } = await req.json()
    if (!idToken) return err('ID token required')

    // ✅ Verify Google token
    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    })

    const payload = ticket.getPayload()
    if (!payload) return err('Invalid token')

    const {
      email,
      email_verified,
      name,
      sub: googleId,
    } = payload

    if (!email_verified || !email || !googleId) {
      return err('Invalid Google account')
    }

    const shopEmail = email.toLowerCase().trim()

    // 🔍 Check if shop exists
    let shop = await prisma.shop.findUnique({
      where: { email: shopEmail },
    })

    // ===============================
    // 🆕 CASE 1: NEW USER (SIGNUP)
    // ===============================
    if (!shop) {
      shop = await prisma.shop.create({
        data: {
          name: name || 'Google Cafe',
          email: shopEmail,
          googleId,
        },
      })

      // 📧 Send welcome email
      await sendWelcomeEmail({
        name: shop.name,
        email: shop.email,
      })
    }

    // ===============================
    // ⚠️ CASE 2: EMAIL EXISTS BUT DIFFERENT GOOGLE ACCOUNT
    // ===============================
    else if (shop.googleId && shop.googleId !== googleId) {
      return err('This email is already linked to another Google account.')
    }

    // ===============================
    // 🔗 CASE 3: EMAIL EXISTS (EMAIL/PASSWORD USER → LINK GOOGLE)
    // ===============================
    else if (!shop.googleId) {
      shop = await prisma.shop.update({
        where: { email: shopEmail },
        data: { googleId },
      })
    }

    // ===============================
    // ✅ CASE 4: EXISTING GOOGLE USER (LOGIN)
    // ===============================
    // (no change needed, just continue)

    // 🔐 Create session token
    const token = signToken({
      shopId: shop.id,
      email: shop.email,
    })

    const cookieStore = await cookies()
    cookieStore.set('bp_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
      sameSite: 'lax',
    })

    return ok({
      shopId: shop.id,
      name: shop.name,
      google: !!shop.googleId,
    })

  } catch (e: any) {
    console.error('[GOOGLE]', e)
    return err(e.message || 'Google authentication failed', 400)
  }
}