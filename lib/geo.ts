export async function geocodeZip(zip: string): Promise<{ lat: number; lng: number; city: string; state: string } | null> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?postalcode=${zip}&country=us&format=json&limit=1`,
      { headers: { 'User-Agent': 'GRGeetar/1.0' } }
    )
    const data = await res.json()
    if (!data.length) return null
    const result = data[0]
    const parts = result.display_name.split(', ')
    return {
      lat: parseFloat(result.lat),
      lng: parseFloat(result.lon),
      city: parts[0] ?? '',
      state: parts[2] ?? '',
    }
  } catch {
    return null
  }
}

export function buildRadiusQuery(lat: number, lng: number, radiusMiles: number) {
  const radiusMeters = radiusMiles * 1609.34
  return { lat, lng, radiusMeters }
}
