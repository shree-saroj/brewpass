/**
 * lib/url.ts
 *
 * Single source of truth for the app's base URL.
 *
 * Priority order (server-side):
 *   1. NEXT_PUBLIC_APP_URL env var  (set this in production)
 *   2. Request headers              (x-forwarded-proto + host — works on Vercel / any proxy)
 *   3. http://<device-ip>:3000      (local dev — uses actual IP so mobile QR works)
 *   4. http://localhost:3000        (final fallback if no network interface found)
 *
 * For client-side code just use `window.location.origin` directly.
 */

import os from "os";

function isLoopbackHost(hostname: string): boolean {
  return (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "0.0.0.0"
  );
}

function getLocalDeviceIp(): string | null {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]!) {
      if (iface.family === "IPv4" && !iface.internal) {
        return iface.address;
      }
    }
  }
  return null;
}

function getRequestBaseUrl(req?: Request): string | null {
  if (!req) return null;

  try {
    const url = new URL(req.url);
    const proto =
      req.headers.get("x-forwarded-proto") || url.protocol.replace(":", "");
    const host =
      req.headers.get("x-forwarded-host") ||
      req.headers.get("host") ||
      url.host;
    if (!host) return null;
    return `${proto}://${host}`;
  } catch {
    return null;
  }
}

/**
 * Returns the base URL from a Next.js Request object.
 * Use this inside API route handlers (app/api/**).
 *
 * @example
 * import { getBaseUrl } from '@/lib/url'
 * const base = getBaseUrl(req)          // "https://brewpass.com" or "http://localhost:3000"
 * const link = `${base}/reset-password?token=${token}`
 */
export function getBaseUrl(req?: Request): string {
  const requestUrl = getRequestBaseUrl(req);

  // In development: if request came from localhost/loopback, replace with
  // device IP so QR codes work on other devices on the same network.
  if (process.env.NODE_ENV !== "production" && requestUrl) {
    try {
      const parsed = new URL(requestUrl);
      if (isLoopbackHost(parsed.hostname)) {
        const deviceIp = getLocalDeviceIp();
        if (deviceIp) {
          parsed.hostname = deviceIp;
          return parsed.toString().replace(/\/$/, "");
        }
      }
      // Not loopback — request came via LAN IP already, use as-is
      return requestUrl;
    } catch {
      // fall through
    }
  }

  // 1. Explicit env var — most reliable in production.
  const envUrl = process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/$/, "");
  if (envUrl && envUrl.length > 0 && !envUrl.includes("yourdomain")) {
    return envUrl;
  }

  // 2. Derive from request headers — works on Vercel, Railway, Render, nginx proxies
  if (requestUrl) return requestUrl;

  // 3. Local dev — use device IP so QR codes work on other devices on same network
  const deviceIp = getLocalDeviceIp();
  if (deviceIp) return `http://${deviceIp}:3000`;

  // 4. Final fallback
  return "http://localhost:3000";
}

/**
 * Convenience: build the full scan URL for a shop.
 */
export function getScanUrl(shopId: string, req?: Request): string {
  return `${getBaseUrl(req)}/scan/${shopId}`;
}

/**
 * Convenience: build the full table URL for a shop.
 */
export function getTableUrl(shopId: string, req?: Request): string {
  return `${getBaseUrl(req)}/table/${shopId}`;
}
