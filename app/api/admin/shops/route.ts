// app/api/admin/shops/route.ts — FULLY UPDATED
import { prisma } from "@/lib/prisma";
import { err, ok } from "@/lib/api";
import { headers } from "next/headers";
import {
  hasPermission,
  requireAdmin,
  requirePermission,
} from "@/lib/admin-auth";
import bcrypt from "bcryptjs";
import {
  cleanOptionalUrl,
  normalizeGoogleMapsIframeInput,
  normalizeSocialMediaLink,
  isValidGoogleMapsLink,
  isValidSocialMediaLink,
} from "@/lib/link-validation";

// Authorization: use requireAdmin + permission checks

// ── GET: list all shops with rich activity data ───────────────────────────────
export async function GET(req: Request) {
  const admin = await requireAdmin(req);
  if (!admin) return err("Unauthorized", 401);
  if (
    !(admin.role?.name === "Super Admin" || hasPermission(admin, "shops.view"))
  )
    return err("Forbidden", 403);

  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search") || "";
  const planFilter = searchParams.get("plan") || ""; // free|basic|pro
  const statusFilter = searchParams.get("status") || ""; // active|inactive|suspended|expiring
  const sortBy = searchParams.get("sort") || "createdAt"; // createdAt|lastActivity|customers|stamps|name

  // Pagination (offset pagination)
  const page = Math.max(1, Number(searchParams.get("page") || 1));
  const limit = Math.min(200, Number(searchParams.get("limit") || 50));
  const skip = (page - 1) * limit;

  const now = new Date();
  const thirtyDaysAgo = new Date(now);
  thirtyDaysAgo.setDate(now.getDate() - 30);
  const sevenDaysAgo = new Date(now);
  sevenDaysAgo.setDate(now.getDate() - 7);
  const fourteenDaysFromNow = new Date(now);
  fourteenDaysFromNow.setDate(now.getDate() + 14);

  const shops = await prisma.shop.findMany({
    where: {
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { email: { contains: search, mode: "insensitive" } },
              { address: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
      ...(planFilter ? { plan: planFilter } : {}),
      ...(statusFilter === "suspended" ? { active: false } : {}),
      ...(statusFilter === "active" ? { active: true } : {}),
    },
    select: {
      id: true,
      name: true,
      email: true,
      address: true,
      phone: true,
      facebook: true,
      youtube: true,
      tiktok: true,
      instagram: true,
      googleMaps: true,
      googleMapsIframeLink: true,
      stampGoal: true,
      reward: true,
      stampLogo: true,
      plan: true,
      planExpiresAt: true,
      active: true,
      freeLimit: true,
      themeColor: true,
      shopLogo: true,
      wifiName: true,
      wifiPassword: true,
      wifiType: true,
      wifiHidden: true,
      latitude: true,
      longitude: true,
      radiusMeters: true,
      locationSet: true,
      createdAt: true,
      adminNotes: true,
      maxRequestTtl: true,
      _count: { select: { customers: true, stamps: true } },
    },
    orderBy: sortBy === "name" ? { name: "asc" } : { createdAt: "desc" },
    skip,
    take: limit,
  });

  // Only aggregate counts for shops on this page to keep queries efficient
  const shopIds = shops.map((s) => s.id);
  const [pendingCounts, recentStampsByShop] = await Promise.all([
    shopIds.length
      ? prisma.stampRequest.groupBy({
          by: ["shopId"],
          where: { status: "pending", shopId: { in: shopIds } },
          _count: { id: true },
        })
      : [],
    shopIds.length
      ? prisma.stamp.groupBy({
          by: ["shopId"],
          _max: { createdAt: true },
          _count: { id: true },
          where: { createdAt: { gte: thirtyDaysAgo }, shopId: { in: shopIds } },
        })
      : [],
  ] as any);

  const pendingMap = new Map<string, number>();
  for (const row of pendingCounts) pendingMap.set(row.shopId, row._count.id);

  const recentStampsMap = new Map<
    string,
    { lastStamp: Date | null; stampsThisMonth: number }
  >();
  for (const row of recentStampsByShop) {
    recentStampsMap.set(row.shopId, {
      lastStamp: row._max.createdAt,
      stampsThisMonth: row._count.id,
    });
  }

  // Also get loyalty program counts (for the current page of shops)
  const programMap = new Map<string, number>();
  try {
    const shopIds = shops.map((s) => s.id);
    if (shopIds.length > 0) {
      const programCounts = await prisma.loyaltyProgram.groupBy({
        by: ["shopId"],
        where: { shopId: { in: shopIds } },
        _count: { id: true },
      });
      for (const row of programCounts)
        programMap.set(row.shopId, row._count.id);
    }
  } catch (e) {
    // non-fatal
  }

  const enriched = shops.map((shop) => {
    const activity = recentStampsMap.get(shop.id);
    const lastStamp = activity?.lastStamp || null;
    const stampsThisMonth = activity?.stampsThisMonth || 0;
    const isExpiringSoon =
      shop.planExpiresAt &&
      new Date(shop.planExpiresAt) <= fourteenDaysFromNow &&
      new Date(shop.planExpiresAt) > now;
    const isExpired =
      shop.planExpiresAt &&
      new Date(shop.planExpiresAt) <= now &&
      shop.plan !== "free";
    const isDead = !lastStamp && new Date(shop.createdAt) < thirtyDaysAgo;
    const isInactive = lastStamp && new Date(lastStamp) < sevenDaysAgo;

    // Health score 0–100
    let health = 50;
    if (stampsThisMonth > 50) health = 95;
    else if (stampsThisMonth > 20) health = 80;
    else if (stampsThisMonth > 5) health = 65;
    else if (stampsThisMonth > 0) health = 50;
    else if (isDead) health = 10;
    else health = 25;
    if (!shop.active) health = 0;

    const result = {
      ...shop,
      _count: {
        customers: shop._count.customers,
        stamps: shop._count.stamps,
        stampRequests: pendingMap.get(shop.id) ?? 0,
      },
      lastStamp,
      stampsThisMonth,
      loyaltyPrograms: programMap.get(shop.id) ?? 0,
      isExpiringSoon: !!isExpiringSoon,
      isExpired: !!isExpired,
      isDead,
      isInactive: !!isInactive && !isDead,
      healthScore: health,
    };
    return result;
  });

  // Filter by status after enrichment
  let filtered = enriched;
  if (statusFilter === "expiring")
    filtered = enriched.filter((s) => s.isExpiringSoon);
  if (statusFilter === "inactive")
    filtered = enriched.filter((s) => s.isDead || s.isInactive);

  // Sort
  if (sortBy === "lastActivity")
    filtered.sort(
      (a, b) => (b.lastStamp?.getTime() ?? 0) - (a.lastStamp?.getTime() ?? 0),
    );
  if (sortBy === "customers")
    filtered.sort((a, b) => b._count.customers - a._count.customers);
  if (sortBy === "stamps")
    filtered.sort((a, b) => b.stampsThisMonth - a.stampsThisMonth);
  if (sortBy === "health")
    filtered.sort((a, b) => b.healthScore - a.healthScore);

  // Include pagination meta
  return ok({ data: filtered, page, limit });
}

// ── PATCH: update shop ────────────────────────────────────────────────────────
export async function PATCH(req: Request) {
  const admin = await requirePermission(req, "shops.manage");
  if (!admin) return err("Forbidden", 403);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return err("Invalid JSON body", 400);
  }

  const {
    shopId,
    plan,
    active,
    planExpiresAt,
    freeLimit,
    themeColor,
    newPassword,
    adminNotes,
    renewMonths,
    grantTrial,
    maxRequestTtl,
    shopInfo,
  } = body;
  if (!shopId || typeof shopId !== "string") return err("shopId required", 400);

  if (plan !== undefined && !["free", "basic", "pro"].includes(plan as string))
    return err("Invalid plan");
  if (freeLimit !== undefined) {
    const limit = Number(freeLimit);
    if (isNaN(limit) || limit < 1 || limit > 10000)
      return err("freeLimit must be 1–10000");
  }
  if (maxRequestTtl !== undefined) {
    const ttl = Number(maxRequestTtl);
    if (isNaN(ttl) || ttl < 1 || ttl > 60)
      return err("maxRequestTtl must be 1–60 minutes");
  }

  const existing = await prisma.shop.findUnique({
    where: { id: shopId },
    select: { id: true, planExpiresAt: true },
  });
  if (!existing) return err("Shop not found", 404);

  const data: Record<string, unknown> = {};
  if (plan !== undefined) data.plan = plan;
  if (active !== undefined) data.active = Boolean(active);
  if (freeLimit !== undefined) data.freeLimit = Number(freeLimit);
  if (themeColor !== undefined) data.themeColor = themeColor;
  if (adminNotes !== undefined) data.adminNotes = adminNotes;
  if (maxRequestTtl !== undefined) data.maxRequestTtl = Number(maxRequestTtl);

  // Expiry handling
  if (planExpiresAt !== undefined) {
    data.planExpiresAt = planExpiresAt
      ? new Date(planExpiresAt as string)
      : null;
  }

  // One-click renewal: extend from today or from current expiry, whichever is later
  if (renewMonths && typeof renewMonths === "number") {
    const base =
      existing.planExpiresAt && new Date(existing.planExpiresAt) > new Date()
        ? new Date(existing.planExpiresAt)
        : new Date();
    base.setMonth(base.getMonth() + renewMonths);
    data.planExpiresAt = base;
    data.active = true;
  }

  // Grant trial: Pro features for 14 days
  if (grantTrial) {
    const trialEnd = new Date();
    trialEnd.setDate(trialEnd.getDate() + 14);
    data.plan = "pro";
    data.planExpiresAt = trialEnd;
    data.active = true;
  }

  if (newPassword) {
    if (typeof newPassword !== "string" || newPassword.length < 6)
      return err("Password must be at least 6 characters");
    data.password = await bcrypt.hash(newPassword, 10);
    data.resetToken = null;
    data.resetTokenExpiry = null;
  }

  // Shop info update (comprehensive edit)
  if (shopInfo && typeof shopInfo === "object") {
    const info = shopInfo as Record<string, unknown>;
    const strFields = [
      "name",
      "email",
      "address",
      "phone",
      "facebook",
      "youtube",
      "tiktok",
      "instagram",
      "reward",
      "themeColor",
      "stampLogo",
      "wifiName",
      "wifiPassword",
      "wifiType",
    ] as const;
    for (const key of strFields) {
      if (info[key] !== undefined) {
        data[key] = info[key];
      }
    }

    const socialFields = [
      "facebook",
      "youtube",
      "tiktok",
      "instagram",
    ] as const;
    for (const key of socialFields) {
      if (info[key] === undefined) continue;
      if (info[key] !== null && typeof info[key] !== "string") {
        return err(`Invalid ${key} link`);
      }
      const link = normalizeSocialMediaLink(info[key], key);
      if (info[key] && !link) {
        return err(`Invalid ${key} link`);
      }
      data[key] = link;
    }

    if (info.googleMaps !== undefined) {
      if (info.googleMaps !== null && typeof info.googleMaps !== "string") {
        return err("Invalid Google Maps link");
      }
      const googleMaps = cleanOptionalUrl(info.googleMaps);
      if (googleMaps && !isValidGoogleMapsLink(googleMaps)) {
        return err("Invalid Google Maps link");
      }
      data.googleMaps = googleMaps;
    }
    if (info.googleMapsIframeLink !== undefined) {
      if (
        info.googleMapsIframeLink !== null &&
        typeof info.googleMapsIframeLink !== "string"
      ) {
        return err("Invalid Google Maps iframe link");
      }
      const iframeLink = normalizeGoogleMapsIframeInput(
        info.googleMapsIframeLink,
      );
      if (info.googleMapsIframeLink && !iframeLink) {
        return err("Invalid Google Maps iframe link");
      }
      data.googleMapsIframeLink = iframeLink;
    }
    if (info.stampGoal !== undefined) {
      const sg = Number(info.stampGoal);
      if (!isNaN(sg) && sg >= 1 && sg <= 100) data.stampGoal = sg;
    }
    if (info.wifiHidden !== undefined) {
      data.wifiHidden = Boolean(info.wifiHidden);
    }
    if (info.latitude !== undefined) {
      if (info.latitude === null) {
        data.latitude = null;
        data.longitude = null;
        data.locationSet = false;
      } else {
        const lat = Number(info.latitude);
        const lng = Number(info.longitude);
        if (!isNaN(lat) && !isNaN(lng)) {
          data.latitude = lat;
          data.longitude = lng;
          data.locationSet = true;
        }
      }
    }
    if (info.radiusMeters !== undefined) {
      const r = Number(info.radiusMeters);
      if (!isNaN(r) && r >= 10 && r <= 10000) data.radiusMeters = r;
    }
  }

  const shop = await prisma.shop.update({
    where: { id: shopId },
    data,
    select: {
      id: true,
      name: true,
      plan: true,
      active: true,
      planExpiresAt: true,
      freeLimit: true,
      adminNotes: true,
    },
  });
  return ok(shop);
}
// ── DELETE: shop or customer ──────────────────────────────────────────────────
export async function DELETE(req: Request) {
  const admin = await requireAdmin(req);
  if (!admin) return err("Unauthorized", 401);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return err("Invalid JSON body", 400);
  }

  const { shopId, customerId } = body;

  if (customerId) {
    if (typeof customerId !== "string") return err("Invalid customerId");
    if (
      !(
        admin.role?.name === "Super Admin" ||
        hasPermission(admin, "customers.manage")
      )
    ) {
      return err("Forbidden", 403);
    }
    const customer = await prisma.customer.findUnique({
      where: { id: customerId },
    });
    if (!customer) return err("Customer not found", 404);
    await prisma.$transaction([
      (prisma as any).programStampRequest.deleteMany({ where: { customerId } }),
      (prisma as any).programStamp.deleteMany({ where: { customerId } }),
      prisma.stamp.deleteMany({ where: { customerId } }),
      prisma.stampRequest.deleteMany({ where: { customerId } }),
      prisma.customer.delete({ where: { id: customerId } }),
    ]);
    return ok({ deleted: "customer", customerId });
  }

  if (shopId) {
    if (typeof shopId !== "string") return err("Invalid shopId");
    // Require SUPERADMIN for destructive shop deletion
    if (admin.role?.name !== "Super Admin") {
      return err("Forbidden", 403);
    }
    const shop = await prisma.shop.findUnique({ where: { id: shopId } });
    if (!shop) return err("Shop not found", 404);

    await prisma.$transaction(async (tx) => {
      await (tx as any).programStampRequest.deleteMany({ where: { shopId } });
      await (tx as any).programStamp.deleteMany({ where: { shopId } });
      await tx.stampRequest.deleteMany({ where: { shopId } });
      await tx.stamp.deleteMany({ where: { shopId } });
      await tx.menuItem.deleteMany({ where: { shopId } });
      await tx.offer.deleteMany({ where: { shopId } });
      await tx.waitlistItem.deleteMany({ where: { shopId } });
      const noteIds = await (tx as any).heartNote.findMany({
        where: { shopId },
        select: { id: true },
      });
      if (noteIds.length > 0)
        await (tx as any).heartNoteReport.deleteMany({
          where: { noteId: { in: noteIds.map((n: any) => n.id) } },
        });
      await (tx as any).heartNoteReport.deleteMany({ where: { shopId } });
      await (tx as any).heartNote.deleteMany({ where: { shopId } });
      await (tx as any).loyaltyProgram.deleteMany({ where: { shopId } });
      await (tx as any).pushSubscription.deleteMany({ where: { shopId } });
      await tx.customer.deleteMany({ where: { shopId } });
      await tx.shop.delete({ where: { id: shopId } });
    });
    return ok({ deleted: "shop", shopId });
  }

  return err("shopId or customerId required");
}
