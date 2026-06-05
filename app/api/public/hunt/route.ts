import { prisma } from "@/lib/prisma";
import { ok, err } from "@/lib/api";
import { getDistanceMetres } from "@/lib/geo";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") || "menu"; // "menu", "offer", "loyalty"
  const q = searchParams.get("q") || ""; // food name for menu
  const lat = parseFloat(searchParams.get("lat") || "");
  const lng = parseFloat(searchParams.get("lng") || "");
  const radius = parseFloat(searchParams.get("radius") || "5000");
  const addressQuery = searchParams.get("address") || "";

  if (isNaN(lat) && isNaN(lng) && !addressQuery) {
    return err("Either GPS location or address is required for hunt.");
  }

  let whereClause: any = {
    active: true,
  };

  if (addressQuery) {
    whereClause.address = { contains: addressQuery, mode: "insensitive" };
  } else {
    // If we only have GPS, then we must ensure shop has locationSet to calculate distance
    whereClause.locationSet = true;
  }

  if (type === "menu") {
    if (q) {
      whereClause.menuItems = {
        some: {
          name: { contains: q, mode: "insensitive" },
          available: true,
        },
      };
    } else {
      whereClause.menuItems = { some: { available: true } };
    }
  } else if (type === "offer") {
    whereClause.offers = { some: { active: true } };
  } else if (type === "loyalty") {
    // All shops have the default stamp program, so no extra constraints needed
  }

  const shops = await prisma.shop.findMany({
    where: whereClause,
    select: {
      id: true,
      name: true,
      address: true,
      phone: true,
      shopLogo: true,
      latitude: true,
      longitude: true,
      googleMaps: true,
      wifiName: true,
      wifiHidden: true,
      stampGoal: true,
      reward: true,
      stampLogo: true,
      menuItems: type === "menu" && q ? {
        where: { name: { contains: q, mode: "insensitive" }, available: true }
      } : {
        where: { available: true },
        take: 5
      },
      loyaltyPrograms: { where: { active: true } },
      offers: { where: { active: true } },
      _count: {
        select: {
          menuItems: { where: { available: true } },
          loyaltyPrograms: { where: { active: true } },
          offers: { where: { active: true } },
        },
      },
    },
  });

  // Calculate distances and filter
  let result = shops
    .map((s) => {
      let distance = null;
      if (!isNaN(lat) && !isNaN(lng) && s.latitude && s.longitude) {
        distance = Math.round(getDistanceMetres(lat, lng, s.latitude, s.longitude));
      }

      return {
        id: s.id,
        name: s.name,
        address: s.address,
        phone: s.phone,
        shopLogo: s.shopLogo,
        latitude: s.latitude,
        longitude: s.longitude,
        googleMaps: s.googleMaps,
        hasWifi: !!s.wifiName && !s.wifiHidden,
        menuItemCount: s._count.menuItems,
        loyaltyProgramCount: s._count.loyaltyPrograms + 1,
        offerCount: s._count.offers,
        distance,
        menuItems: s.menuItems,
        loyaltyPrograms: s.loyaltyPrograms,
        offers: s.offers,
        defaultStamp: {
          goal: s.stampGoal,
          reward: s.reward,
          logo: s.stampLogo || "☕",
        },
      };
    });

  // Filter by radius if GPS was provided
  if (!isNaN(lat) && !isNaN(lng)) {
    result = result.filter((s) => s.distance !== null && s.distance <= radius);
  }

  // Sort by distance if available, else by name
  result.sort((a, b) => {
    if (a.distance !== null && b.distance !== null) return a.distance - b.distance;
    return a.name.localeCompare(b.name);
  });

  return ok(result);
}
