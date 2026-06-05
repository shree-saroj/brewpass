import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ programId: string }> }
) {
  try {
    const { programId } = await params
    
    const program = await prisma.loyaltyProgram.findUnique({
      where: { id: programId },
      select: { stampLogo: true }
    })

    if (!program) {
      return NextResponse.json(
        { success: false, error: 'Loyalty program not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: { stampLogo: program.stampLogo || '☕' }
    })
  } catch (error) {
    console.error('Error fetching program stamp logo:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}
