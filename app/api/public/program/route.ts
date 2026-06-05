import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const programId = searchParams.get("programId");
  const shopId = searchParams.get("shopId");

  if (!programId) {
    return NextResponse.json(
      { success: false, error: "MISSING_PROGRAM_ID" },
      { status: 400 },
    );
  }

  if (!shopId) {
    return NextResponse.json(
      { success: false, error: "MISSING_SHOP_ID" },
      { status: 400 },
    );
  }

  const program = await prisma.loyaltyProgram.findFirst({
    where: {
      id: programId,
      shopId,
      active: true,
    },
    select: {
      id: true,
      name: true,
      description: true,
      stampGoal: true,
      reward: true,
      stampLogo: true,
      themeColor: true,
    },
  });

  if (!program) {
    return NextResponse.json(
      { success: false, error: "PROGRAM_NOT_FOUND" },
      { status: 404 },
    );
  }

  return NextResponse.json({ success: true, data: program });
}
