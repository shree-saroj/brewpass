// app/api/public/shops/route.ts — PUBLIC, no auth
// Returns all active shops with optional name filter and location-radius filter
import { prisma } from "@/lib/prisma";
import { ok } from "@/lib/api";
import { getDistanceMetres } from "@/lib/geo";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const name = searchParams.get("name") || "";
  const lat = parseFloat(searchParams.get("lat") || "");
  const lng = parseFloat(searchParams.get("lng") || "");
  const radius = parseFloat(searchParams.get("radius") || "5000"); // default 5km

  const shops = await prisma.shop.findMany({
    where: {
      active: true,
      ...(name ? { name: { contains: name, mode: "insensitive" } } : {}),
    },
    select: {
      id: true,
      name: true,
      address: true,
      phone: true,
      stampGoal: true,
      reward: true,
      shopLogo: true,
      themeColor: true,
      latitude: true,
      longitude: true,
      locationSet: true,
      _count: { select: { loyaltyPrograms: { where: { active: true } } } },
    },
    orderBy: { name: "asc" },
  });

  // If lat/lng provided, filter by radius
  let result = shops.map((s) => {
    let distance: number | null = null;
    if (!isNaN(lat) && !isNaN(lng) && s.locationSet && s.latitude && s.longitude) {
      distance = Math.round(getDistanceMetres(lat, lng, s.latitude, s.longitude));
    }
    return {
      id: s.id,
      name: s.name,
      address: s.address,
      phone: s.phone,
      stampGoal: s.stampGoal,
      reward: s.reward,
      shopLogo: s.shopLogo,
      themeColor: s.themeColor || "#e8a24b",
      loyaltyProgramCount: s._count.loyaltyPrograms,
      hasLocation: s.locationSet,
      distance, // metres, null if location not set
    };
  });

  // Filter by radius if coordinates given
  if (!isNaN(lat) && !isNaN(lng)) {
    result = result.filter((s) => s.distance === null || s.distance <= radius);
    result.sort((a, b) => {
      if (a.distance === null) return 1;
      if (b.distance === null) return -1;
      return a.distance - b.distance;
    });
  }

  return ok(result);
}
