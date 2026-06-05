// app/api/loyalty-programs/[id]/redeem/route.ts
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { err, ok } from "@/lib/api";

const db = prisma as any;

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: programId } = await params;
  const session = await getSession();
  if (!session) return err("Unauthorized", 401);

  const { customerId } = await req.json();
  if (!customerId) return err("Customer ID required", 400);

  // Verify program exists and belongs to this shop
  const program = await db.loyaltyProgram.findFirst({
    where: { id: programId, shopId: session.shopId },
  });
  if (!program) return err("Loyalty program not found or inactive", 404);

  const customer = await prisma.customer.findFirst({
    where: { id: customerId, shopId: session.shopId },
  });
  if (!customer) return err("Customer not found", 404);

  // Count active program stamps
  const activeStamps = await db.programStamp.count({
    where: { programId, customerId, redeemed: false },
  });
  if (activeStamps < program.stampGoal) {
    return err(
      `Not enough stamps. Has ${activeStamps}, needs ${program.stampGoal}`,
      400,
    );
  }

  // Find stamps to redeem
  const toRedeem = await db.programStamp.findMany({
    where: { programId, customerId, redeemed: false },
    take: program.stampGoal,
    orderBy: { createdAt: "asc" },
  });

  // Mark as redeemed
  await db.programStamp.updateMany({
    where: { id: { in: toRedeem.map((s: any) => s.id) } },
    data: { redeemed: true, redeemedAt: new Date() },
  });

  // Get remaining active stamps
  const remainingStamps = await db.programStamp.count({
    where: { programId, customerId, redeemed: false },
  });

  return ok({
    redeemed: toRedeem.length,
    reward: program.reward,
    programId: program.id,
    programName: program.name,
    customer,
    remainingStamps,
    stampGoal: program.stampGoal,
  });
}
