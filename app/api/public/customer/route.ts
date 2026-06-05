// app/api/public/customer/route.ts — PUBLIC
import { prisma } from '@/lib/prisma'
import { err, ok } from '@/lib/api'
import { normalizePhone } from '@/lib/phone'                             // ← CHANGED: added import

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const shopId = searchParams.get('shopId')
  const rawPhone = searchParams.get('phone')                             // ← CHANGED: rawPhone
  if (!shopId || !rawPhone) return err('shopId and phone required')

  const phone = normalizePhone(rawPhone)                                 // ← CHANGED: normalize

  const shop = await prisma.shop.findUnique({
    where: { id: shopId },
    select: { name: true, stampGoal: true, reward: true, stampLogo: true, shopLogo: true, themeColor: true }
  })
  if (!shop) return err('Shop not found', 404)

  const activePrograms = await prisma.loyaltyProgram.findMany({
    where: { shopId, active: true },
    select: {
      id: true,
      name: true,
      description: true,
      stampGoal: true,
      reward: true,
      stampLogo: true,
      themeColor: true,
    },
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
  })

  const customer = await prisma.customer.findUnique({
    where: { phone_shopId: { phone, shopId } },
    include: { stamps: { orderBy: { createdAt: 'desc' } } }
  })

  const customerStamps = customer?.stamps ?? []
  const activeStamps = customerStamps.filter(s => !s.redeemed).length
  const totalStamps = customerStamps.length
  const totalRedemptions = customerStamps.filter(s => s.redeemed).length
  const isRewardReady = activeStamps >= shop.stampGoal
  const history = customerStamps.map(s => ({ id: s.id, createdAt: s.createdAt, redeemed: s.redeemed, redeemedAt: s.redeemedAt }))

  const defaultCard = {
    cardId: 'default',
    cardType: 'default',
    title: 'Default stamps',
    subtitle: shop.name,
    description: 'Your shop-wide loyalty card used for the default stamp goal.',
    stampGoal: shop.stampGoal,
    reward: shop.reward,
    stampLogo: shop.stampLogo,
    shopLogo: shop.shopLogo,
    themeColor: shop.themeColor,
    activeStamps,
    totalStamps,
    totalRedemptions,
    isRewardReady,
    firstVisit: customerStamps[customerStamps.length - 1]?.createdAt ?? null,
    lastVisit: customerStamps[0]?.createdAt ?? null,
    history,
  }

  const programCards = await Promise.all(
    activePrograms.map(async (program: any) => {
      const programStampRows = customer
        ? await prisma.programStamp.findMany({
          where: { shopId, customerId: customer.id, programId: program.id },
          select: { id: true, createdAt: true, redeemed: true, redeemedAt: true },
          orderBy: { createdAt: 'desc' },
        })
        : []

      const programActiveStamps = programStampRows.filter((s: any) => !s.redeemed).length
      const programTotalStamps = programStampRows.length
      const programTotalRedemptions = programStampRows.filter((s: any) => s.redeemed).length
      const programHistory = programStampRows.map((s: any) => ({
        id: s.id,
        createdAt: s.createdAt,
        redeemed: s.redeemed,
        redeemedAt: s.redeemedAt,
      }))

      return {
        cardId: program.id,
        cardType: 'program',
        programId: program.id,
        programName: program.name,
        title: program.name,
        subtitle: program.description || 'Loyalty program',
        description: program.description,
        stampGoal: program.stampGoal,
        reward: program.reward,
        stampLogo: program.stampLogo,
        shopLogo: shop.shopLogo,
        themeColor: program.themeColor,
        activeStamps: programActiveStamps,
        totalStamps: programTotalStamps,
        totalRedemptions: programTotalRedemptions,
        isRewardReady: programActiveStamps >= program.stampGoal,
        firstVisit: programStampRows[programStampRows.length - 1]?.createdAt ?? null,
        lastVisit: programStampRows[0]?.createdAt ?? null,
        history: programHistory,
      }
    }),
  )

  return ok({
    exists: !!customer,
    shopName: shop.name,
    stampGoal: shop.stampGoal,
    reward: shop.reward,
    stampLogo: shop.stampLogo,
    shopLogo: shop.shopLogo,
    themeColor: shop.themeColor,
    customer: customer ? { name: customer.name, phone: customer.phone } : undefined,
    activeStamps,
    totalStamps,
    totalRedemptions,
    isRewardReady,
    history
    , defaultCard,
    programCards,
    cards: [defaultCard, ...programCards]
  })
}
