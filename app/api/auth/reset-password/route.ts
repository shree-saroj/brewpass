import { prisma } from '@/lib/prisma'
import { err, ok } from '@/lib/api'
import bcrypt from 'bcryptjs'

export async function POST(req: Request) {
  try {
    const { token, password } = await req.json()

    if (!token || !password) return err('Missing fields')

    const shop = await prisma.shop.findFirst({
      where: {
        resetToken: token,
        resetTokenExpiry: { gt: new Date() },
      },
    })

    if (!shop) return err('Invalid or expired token')

    const hashed = await bcrypt.hash(password, 10)

    await prisma.shop.update({
      where: { id: shop.id },
      data: {
        password: hashed,
        resetToken: null,
        resetTokenExpiry: null,
      },
    })

    return ok({ message: 'Password reset successful' })

  } catch (e) {
    return err('Reset failed')
  }
}