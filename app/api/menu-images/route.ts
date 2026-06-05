import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/prisma";
import { err, ok } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { requireAdmin } from "@/lib/admin-auth";
import { hasPermission } from "@/lib/admin-permissions";

const VALID_MIME_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
]);

function extFromMime(mimeType: string, originalName?: string | null) {
  if (mimeType === "image/png") return ".png";
  if (mimeType === "image/jpeg") return ".jpg";
  if (mimeType === "image/webp") return ".webp";
  if (mimeType === "image/gif") return ".gif";
  const ext = originalName ? path.extname(originalName).toLowerCase() : "";
  return [".png", ".jpg", ".jpeg", ".webp", ".gif"].includes(ext)
    ? ext
    : ".png";
}

export async function GET(req: Request) {
  const admin = await requireAdmin(req);
  if (!admin) return err("Unauthorized", 401);

  const assets = await prisma.menuImageAsset.findMany({
    orderBy: { createdAt: "desc" },
  });

  return ok(assets);
}

export async function POST(req: Request) {
  const admin = await requireAdmin(req);
  if (!admin) return err("Unauthorized", 401);
  if (!(admin.role?.name === "Super Admin" || hasPermission(admin, "shops.manage") || hasPermission(admin, "emojis.manage"))) {
    return err("Forbidden", 403);
  }

  const formData = await req.formData();
  const file = formData.get("file");
  const name = String(formData.get("name") || "").trim();

  if (!(file instanceof File)) return err("Image file required", 400);
  if (!name) return err("Image name required", 400);
  if (name.length > 100) return err("Image name must be 100 characters or less", 400);
  if (!VALID_MIME_TYPES.has(file.type))
    return err("Unsupported image type", 400);
  if (file.size > 5 * 1024 * 1024)
    return err("Image must be 5MB or smaller", 400);

  const uploadsDir = path.join(process.cwd(), "public", "uploads", "menu");
  await mkdir(uploadsDir, { recursive: true });

  const ext = extFromMime(file.type, file.name);
  const fileName = `${Date.now()}-${randomUUID()}${ext}`;
  const filePath = `/uploads/menu/${fileName}`;
  const fileBuffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(uploadsDir, fileName), fileBuffer);

  const sanitizedOriginalName = file.name ? path.basename(file.name) : null;

  const asset = await prisma.menuImageAsset.create({
    data: {
      name,
      fileName,
      filePath,
      originalName: sanitizedOriginalName,
      mimeType: file.type,
      size: file.size,
    },
  });

  return ok(asset, 201);
}
