// lib/phone.ts
// Normalize any Nepal phone format to 10-digit local format
// +9779856066112 → 9856066112
// 9779856066112  → 9856066112
// 09856066112    → 9856066112
// 9856066112     → 9856066112 (unchanged)

export function normalizePhone(phone: string): string {
  // Remove spaces, dashes, parentheses, plus sign
  let p = phone.replace(/[\s\-+().]/g, '').trim()

  // Remove Nepal country code 977
  if (p.startsWith('977')) p = p.slice(3)

  // Remove leading 0
  if (p.startsWith('0')) p = p.slice(1)

  return p
}

/**
 * Returns true if the normalized phone looks like a valid Nepal mobile number.
 * Nepal mobile numbers: 98XXXXXXXX, 97XXXXXXXX, 96XXXXXXXX (10 digits starting with 9)
 * Also accepts international formats after normalization (7-15 digits).
 */
export function isValidPhone(phone: string): boolean {
  const normalized = normalizePhone(phone)
  return /^\d{7,15}$/.test(normalized)
}

/**
 * Masks a phone number for display: 9841000001 → 984****001
 */
export function maskPhone(phone: string): string {
  const p = normalizePhone(phone)
  if (p.length < 6) return p
  return p.slice(0, 3) + '****' + p.slice(-3)
}