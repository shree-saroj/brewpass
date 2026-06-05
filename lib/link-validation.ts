const GOOGLE_HOSTS = [
  "google.com",
  "www.google.com",
  "maps.google.com",
  "maps.app.goo.gl",
  "goo.gl",
  "g.page",
  "www.g.page",
];

const SOCIAL_MEDIA_HOSTS = {
  facebook: ["facebook.com", "fb.com", "fb.watch"],
  instagram: ["instagram.com"],
  tiktok: ["tiktok.com"],
  youtube: ["youtube.com", "youtu.be"],
} as const;

export type SocialMediaPlatform = keyof typeof SOCIAL_MEDIA_HOSTS;

export function cleanOptionalUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function isGoogleHost(hostname: string): boolean {
  return GOOGLE_HOSTS.some(
    (allowed) => hostname === allowed || hostname.endsWith(`.${allowed}`),
  );
}

export function isValidGoogleMapsLink(value: string): boolean {
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return false;
    return isGoogleHost(url.hostname.toLowerCase());
  } catch {
    return false;
  }
}

export function isValidGoogleMapsIframeLink(value: string): boolean {
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return false;
    if (!isGoogleHost(url.hostname.toLowerCase())) return false;
    return url.pathname.includes("/maps/embed");
  } catch {
    return false;
  }
}

export function isValidSocialMediaLink(
  value: string,
  platform: SocialMediaPlatform,
): boolean {
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return false;

    const hostname = url.hostname.toLowerCase();
    return SOCIAL_MEDIA_HOSTS[platform].some(
      (allowed) => hostname === allowed || hostname.endsWith(`.${allowed}`),
    );
  } catch {
    return false;
  }
}

function extractIframeSrcFromHtml(value: string): string | null {
  const match = value.match(/<iframe\b[^>]*\bsrc=(['"])(.*?)\1/i);
  if (match?.[2]) return match[2].trim();

  const srcMatch = value.match(/\bsrc=(['"]?)(https?:\/\/[^\s>'"]+)\1/i);
  if (srcMatch?.[2]) return srcMatch[2].trim();

  return null;
}

export function normalizeGoogleMapsIframeInput(value: unknown): string | null {
  const cleaned = cleanOptionalUrl(value);
  if (!cleaned) return null;

  const iframeSrc = cleaned.includes("<iframe")
    ? extractIframeSrcFromHtml(cleaned)
    : cleaned;

  if (!iframeSrc) return null;
  return isValidGoogleMapsIframeLink(iframeSrc) ? iframeSrc : null;
}

export function normalizeSocialMediaLink(
  value: unknown,
  platform: SocialMediaPlatform,
): string | null {
  const cleaned = cleanOptionalUrl(value);
  if (!cleaned) return null;
  return isValidSocialMediaLink(cleaned, platform) ? cleaned : null;
}
