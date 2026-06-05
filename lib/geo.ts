// lib/geo.ts
// Haversine formula — calculates distance between two GPS coordinates in metres

export function getDistanceMetres(
  lat1: number, lng1: number,
  lat2: number, lng2: number
): number {
  const R = 6371000 // Earth radius in metres
  const toRad = (deg: number) => deg * Math.PI / 180

  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLng / 2) ** 2

  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

export function isWithinRadius(
  customerLat: number, customerLng: number,
  shopLat: number, shopLng: number,
  radiusMeters: number
): boolean {
  const distance = getDistanceMetres(customerLat, customerLng, shopLat, shopLng)
  return distance <= radiusMeters
}

// Accuracy tier from browser GPS
export function getAccuracyLabel(accuracy: number): string {
  if (accuracy <= 20)  return 'excellent'
  if (accuracy <= 50)  return 'good'
  if (accuracy <= 100) return 'fair'
  return 'poor'
}