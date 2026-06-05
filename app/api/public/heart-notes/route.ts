// app/api/public/heart-notes/route.ts
// NOTE: Run `npx prisma generate` to regenerate the Prisma client if TS errors persist.
import { prisma } from "@/lib/prisma";
import { err, ok } from "@/lib/api";
import { isWithinRadius } from "@/lib/geo";
import { normalizePhone } from "@/lib/phone";

const db = prisma as any;
const MAX_APPROVED_PER_PHONE = 3;

// ── GET ──────────────────────────────────────────────────────────────────────
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const shopId = searchParams.get("shopId");

    if (!shopId) return err("shopId required");

    const shop = await prisma.shop.findUnique({
      where: { id: shopId },
      select: {
        active: true,
      },
    });
    if (!shop || !shop.active) return err("Shop not found", 404);

    // No geolocation check for viewing notes - anyone can read the wall
    const now = new Date();
    const notes = await db.heartNote.findMany({
      where: { shopId, status: "approved", expiresAt: { gt: now } },
      select: {
        id: true,
        noteText: true,
        mood: true,
        color: true,
        approvedAt: true,
        expiresAt: true,
      },
      orderBy: { approvedAt: "desc" },
      take: 30,
    });

    return ok(notes);
  } catch (e) {
    console.error("[heart-notes GET]", e);
    return err("Failed to fetch notes", 500);
  }
}

// ── POST ─────────────────────────────────────────────────────────────────────
export async function POST(req: Request) {
  try {
    let body: Record<string, unknown>;
    try {
      body = await req.json();
    } catch {
      return err("Invalid request body", 400);
    }

    const {
      shopId,
      phone: rawPhone,
      authorName,
      noteText,
      mood,
      color,
      latitude,
      longitude,
    } = body;

    if (!shopId || typeof shopId !== "string") return err("shopId required");
    if (!rawPhone || typeof rawPhone !== "string")
      return err("Phone number required");
    if (!authorName || typeof authorName !== "string" || !authorName.trim()) {
      return err("Author name required");
    }
    if (!noteText || typeof noteText !== "string" || !noteText.trim()) {
      return err("Note text required");
    }

    const cleanNote = noteText.trim().replace(/\s+/g, " ");
    if (cleanNote.length > 280)
      return err("Note too long (max 280 characters)");
    if (cleanNote.length < 3) return err("Note too short (min 3 characters)");

    const VALID_MOODS = ["happy", "grateful", "reflective", "cozy", "inspired"];
    const noteMood = VALID_MOODS.includes(mood as string)
      ? (mood as string)
      : "happy";

    const VALID_COLORS = [
      "#fef9c3",
      "#fce7f3",
      "#dbeafe",
      "#dcfce7",
      "#ffe4e6",
      "#f3e8ff",
      "#fed7aa",
    ];
    const noteColor = VALID_COLORS.includes(color as string)
      ? (color as string)
      : "#fef9c3";

    const phone = normalizePhone(rawPhone);
    if (!/^\d{7,15}$/.test(phone)) return err("Invalid phone number");

    const shop = await prisma.shop.findUnique({
      where: { id: shopId },
      select: {
        latitude: true,
        longitude: true,
        radiusMeters: true,
        locationSet: true,
        active: true,
      },
    });
    if (!shop || !shop.active) return err("Shop not found", 404);

    if (shop.locationSet && shop.latitude !== null && shop.longitude !== null) {
      if (!latitude || !longitude) return err("LOCATION_REQUIRED", 403);
      const within = isWithinRadius(
        Number(latitude),
        Number(longitude),
        shop.latitude,
        shop.longitude,
        shop.radiusMeters || 150,
      );
      if (!within) return err("OUTSIDE_RADIUS", 403);
    }

    // Check for any stamp (default or loyalty program) at this shop
    const [defaultStampCount, programStampCount] = await Promise.all([
      prisma.stamp.count({
        where: { shopId, customer: { phone } },
      }),
      db.programStamp.count({
        where: {
          customer: { phone },
          program: { shopId },
        },
      }),
    ]);
    const totalStampCount = defaultStampCount + programStampCount;
    if (totalStampCount < 1) {
      return err(
        "You need at least 1 stamp at this café to leave a Heart Note.",
        403,
      );
    }

    const existingPending = await db.heartNote.findFirst({
      where: { shopId, authorPhone: phone, status: "pending" },
    });
    if (existingPending) {
      return err(
        "You already have a note waiting for approval. Please wait for the café owner to review it first.",
        409,
      );
    }

    const now = new Date();
    const liveApprovedCount = await db.heartNote.count({
      where: {
        shopId,
        authorPhone: phone,
        status: "approved",
        expiresAt: { gt: now },
      },
    });
    if (liveApprovedCount >= MAX_APPROVED_PER_PHONE) {
      return err(
        `You already have ${MAX_APPROVED_PER_PHONE} notes on the wall. Wait for them to expire before adding more.`,
        409,
      );
    }

    const note = await db.heartNote.create({
      data: {
        shopId,
        authorPhone: phone,
        authorName: authorName.trim().slice(0, 80),
        noteText: cleanNote,
        mood: noteMood,
        color: noteColor,
        status: "pending",
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    });

    return ok({ noteId: note.id, message: "Note submitted for review." }, 201);
  } catch (e) {
    console.error("[heart-notes POST]", e);
    return err("Failed to submit note", 500);
  }
}
