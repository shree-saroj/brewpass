import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ shopId: string }> }
) {
  try {
    const { shopId } = await params
    
    const shop = await prisma.shop.findUnique({
      where: { id: shopId },
      select: { stampLogo: true }
    })

    if (!shop) {
      return NextResponse.json(
        { success: false, error: 'Shop not found' },
        { status: 404 }
      )
    }

    // Return even if stampLogo is null/emoji - client can use fallback
    return NextResponse.json({
      success: true,
      data: { stampLogo: shop.stampLogo || '☕' }
    })
  } catch (error) {
    console.error('Error fetching shop stamp logo:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}
