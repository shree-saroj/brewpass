// app/api/menu/route.ts
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { err, ok } from "@/lib/api";

export async function GET() {
  const session = await getSession();
  if (!session) return err("Unauthorized", 401);
  const items = await prisma.menuItem.findMany({
    where: { shopId: session.shopId },
    include: { imageAsset: true },
    orderBy: [{ category: "asc" }, { sortOrder: "asc" }, { name: "asc" }],
  });
  return ok(items);
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) return err("Unauthorized", 401);
  const { name, description, price, category, imageAssetId, available } =
    await req.json();
  if (!name?.trim()) return err("Name required");
  if (!price || isNaN(price) || price < 0) return err("Valid price required");

  if (typeof imageAssetId !== "string" || !imageAssetId.trim()) {
    return err("Menu image is required");
  }

  const asset = await prisma.menuImageAsset.findUnique({
    where: { id: imageAssetId.trim() },
  });
  if (!asset) return err("Selected menu image not found", 404);

  const item = await prisma.menuItem.create({
    data: {
      shopId: session.shopId,
      name: name.trim(),
      description: description?.trim() || null,
      price: Number(price),
      category: category?.trim() || "Other",
      imageAssetId: imageAssetId.trim(),
      available: available !== false,
    },
    include: { imageAsset: true },
  });
  return ok(item, 201);
}
