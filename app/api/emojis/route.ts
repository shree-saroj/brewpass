import { prisma } from "@/lib/prisma";
import { ok, err } from "@/lib/api";

export async function GET() {
  try {
    const emojis = await (prisma as any).emoji.findMany({
      orderBy: { createdAt: "desc" },
    });
    return ok(emojis);
  } catch (e) {
    return err("Could not fetch emojis", 500);
  }
}
