import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { err, ok } from "@/lib/api";

export async function GET() {
  const session = await getSession();
  if (!session) return err("Unauthorized", 401);

  const assets = await prisma.menuImageAsset.findMany({
    orderBy: { createdAt: "desc" },
  });

  return ok(assets);
}
