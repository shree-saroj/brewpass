// app/api/shops/me/route.ts
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { err, ok } from "@/lib/api";
import { isPlanActive } from "@/lib/plans";
import {
  cleanOptionalUrl,
  normalizeGoogleMapsIframeInput,
  normalizeSocialMediaLink,
  isValidGoogleMapsLink,
  isValidSocialMediaLink,
} from "@/lib/link-validation";

export async function GET() {
  const session = await getSession();
  if (!session) return err("Unauthorized", 401);

  const shop = await prisma.shop.findUnique({
    where: { id: session.shopId },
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
      qrCode: true,
      plan: true,
      planExpiresAt: true,
      active: true,
      freeLimit: true,
      stampLogo: true,
      shopLogo: true,
      themeColor: true,
      wifiName: true,
      wifiPassword: true,
      wifiType: true,
      wifiHidden: true,
      latitude: true,
      longitude: true,
      radiusMeters: true,
      locationSet: true,
      createdAt: true,
    },
  });
  if (!shop) return err("Shop not found", 404);
  return ok({ ...shop, planActive: isPlanActive(shop) });
}

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session) return err("Unauthorized", 401);

  const body = await req.json();

  const allowed = [
    "name",
    "address",
    "phone",
    "facebook",
    "youtube",
    "tiktok",
    "instagram",
    "googleMaps",
    "googleMapsIframeLink",
    "stampGoal",
    "reward",
    "stampLogo",
    "shopLogo",
    "themeColor",
  ];
  const data: Record<string, unknown> = {};
  for (const key of allowed) {
    if (body[key] !== undefined) data[key] = body[key];
  }

  const socialFields = ["facebook", "youtube", "tiktok", "instagram"] as const;

  for (const key of socialFields) {
    if (body[key] === undefined) continue;
    if (body[key] !== null && typeof body[key] !== "string") {
      return err(`Invalid ${key} link`);
    }
    const link = normalizeSocialMediaLink(body[key], key);
    if (body[key] && !link) {
      return err(`Invalid ${key} link`);
    }
    data[key] = link;
  }

  if (body.googleMaps !== undefined) {
    if (body.googleMaps !== null && typeof body.googleMaps !== "string") {
      return err("Invalid Google Maps link");
    }
    const googleMaps = cleanOptionalUrl(body.googleMaps);
    if (googleMaps && !isValidGoogleMapsLink(googleMaps)) {
      return err("Invalid Google Maps link");
    }
    data.googleMaps = googleMaps;
  }

  if (body.googleMapsIframeLink !== undefined) {
    if (
      body.googleMapsIframeLink !== null &&
      typeof body.googleMapsIframeLink !== "string"
    ) {
      return err("Invalid Google Maps iframe link");
    }
    const iframeLink = normalizeGoogleMapsIframeInput(
      body.googleMapsIframeLink,
    );
    if (body.googleMapsIframeLink && !iframeLink) {
      return err("Invalid Google Maps iframe link");
    }
    data.googleMapsIframeLink = iframeLink;
  }

  // ── GPS location update ──────────────────────────────────────────────────
  if (body.latitude !== undefined && body.longitude !== undefined) {
    const lat = Number(body.latitude);
    const lng = Number(body.longitude);

    if (
      isNaN(lat) ||
      isNaN(lng) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180
    ) {
      return err("Invalid GPS coordinates");
    }

    data.latitude = lat;
    data.longitude = lng;
    data.locationSet = true;

    if (body.radiusMeters !== undefined) {
      const radius = Number(body.radiusMeters);
      if (!isNaN(radius) && radius >= 50 && radius <= 1000) {
        data.radiusMeters = radius;
      }
    }
  }

  // ── Clear location ───────────────────────────────────────────────────────
  if (body.clearLocation === true) {
    data.latitude = null;
    data.longitude = null;
    data.locationSet = false;
  }

  const shop = await prisma.shop.update({
    where: { id: session.shopId },
    data,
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
      plan: true,
      planExpiresAt: true,
      freeLimit: true,
      stampLogo: true,
      shopLogo: true,
      themeColor: true,
      latitude: true,
      longitude: true,
      radiusMeters: true,
      locationSet: true,
    },
  });
  return ok(shop);
}
