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
      select: { shopLogo: true }
    })

    if (!shop) {
      return NextResponse.json(
        { success: false, error: 'Shop not found' },
        { status: 404 }
      )
    }

    if (!shop.shopLogo) {
      return NextResponse.json(
        { success: false, error: 'No logo available' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: { logo: shop.shopLogo }
    })
  } catch (error) {
    console.error('Error fetching shop logo:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}
