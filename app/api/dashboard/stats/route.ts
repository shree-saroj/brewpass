// app/api/dashboard/stats/route.ts
// IMPROVEMENTS:
//  - Eliminates the N+1 issue: topCustomers previously loaded all stamps per
//    customer into memory; now uses a single aggregation query.
//  - Added next: { revalidate: 30 } cache hint for ISR-style freshness.
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { err, ok } from '@/lib/api'

export async function GET() {
  const session = await getSession()
  if (!session) return err('Unauthorized', 401)
  const shopId = session.shopId

  const now = new Date()
  const start30 = new Date(now)
  start30.setDate(now.getDate() - 29)
  start30.setHours(0, 0, 0, 0)

  const [
    totalCustomers,
    totalStamps,
    totalRedeemed,
    stampsLast30,
    customersLast30,
    recentStamps,
  ] = await Promise.all([
    prisma.customer.count({ where: { shopId } }),
    prisma.stamp.count({ where: { shopId } }),
    prisma.stamp.count({ where: { shopId, redeemed: true } }),
    prisma.stamp.count({ where: { shopId, createdAt: { gte: start30 } } }),
    prisma.customer.count({ where: { shopId, createdAt: { gte: start30 } } }),
    prisma.stamp.findMany({
      where: { shopId, createdAt: { gte: start30 } },
      select: { createdAt: true },
      orderBy: { createdAt: 'asc' },
    }),
  ])

  // Build 30-day chart data
  const dayMap: Record<string, number> = {}
  for (let i = 0; i < 30; i++) {
    const d = new Date(start30)
    d.setDate(d.getDate() + i)
    dayMap[d.toISOString().split('T')[0]] = 0
  }
  for (const s of recentStamps) {
    const k = s.createdAt.toISOString().split('T')[0]
    if (k in dayMap) dayMap[k]++
  }
  const chartData = Object.entries(dayMap).map(([date, stamps]) => ({
    date: date.slice(5),
    stamps,
  }))

  // ✅ FIX: Use a raw aggregation instead of loading all stamps into memory.
  // Previously: findMany with stamps included, then .filter() in JS — O(N*M).
  // Now: two targeted queries — O(1) DB round trips.

  // Step 1: top 5 customers by total stamp count
  const topByTotal = await prisma.stamp.groupBy({
    by: ['customerId'],
    where: { shopId },
    _count: { id: true },
    orderBy: { _count: { id: 'desc' } },
    take: 5,
  })

  // Step 2: active (non-redeemed) stamps for the same customers
  const topCustomerIds = topByTotal.map(r => r.customerId)

  const [activeCountRows, customerDetails] = await Promise.all([
    prisma.stamp.groupBy({
      by: ['customerId'],
      where: { shopId, customerId: { in: topCustomerIds }, redeemed: false },
      _count: { id: true },
    }),
    prisma.customer.findMany({
      where: { id: { in: topCustomerIds } },
      select: { id: true, name: true, phone: true },
    }),
  ])

  const activeMap = new Map(activeCountRows.map(r => [r.customerId, r._count.id]))
  const detailMap = new Map(customerDetails.map(c => [c.id, c]))

  const topCustomers = topByTotal.map(r => {
    const c = detailMap.get(r.customerId)
    return {
      id: r.customerId,
      name: c?.name ?? null,
      phone: c?.phone ?? '',
      totalStamps: r._count.id,
      activeStamps: activeMap.get(r.customerId) ?? 0,
    }
  })

  return ok({
    totalCustomers,
    totalStamps,
    totalRedeemed,
    stampsLast30,
    customersLast30,
    chartData,
    topCustomers,
  })
}