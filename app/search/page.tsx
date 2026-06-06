import { createClient } from '@/lib/supabase/server'
import { geocodeZip } from '@/lib/geo'
import TeacherCard from '@/components/teachers/TeacherCard'
import SearchForm from '@/components/search/SearchForm'
import type { Metadata } from 'next'
import type { Profile, TeacherProfile } from '@/types/database'

export const metadata: Metadata = {
  title: 'Find Guitar Teachers',
  description: 'Search for local guitar teachers by ZIP code. Filter by style, skill level, and distance.',
}

type TeacherRow = TeacherProfile & { profile: Profile }

function distanceMeters(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLng = (lng2 - lng1) * Math.PI / 180
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180) * Math.cos(lat2*Math.PI/180) * Math.sin(dLng/2)**2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ zip?: string; radius?: string }>
}) {
  const params = await searchParams
  const zip = params.zip ?? ''
  const radius = parseInt(params.radius ?? '10')

  let teachers: TeacherRow[] = []
  let locationLabel = ''
  let geoError = false

  if (zip.match(/^\d{5}$/)) {
    const geo = await geocodeZip(zip)
    if (!geo) {
      geoError = true
    } else {
      locationLabel = `${geo.city}, ${geo.state}`
      const supabase = await createClient()
      const radiusMeters = radius * 1609.34

      const { data } = await supabase
        .from('teacher_profiles')
        .select('*, profile:profiles!inner(id, name, avatar_url, bio, location_city, location_state, lat, lng, user_id, zip_code, created_at, updated_at, role)')
        .not('slug', 'is', null)

      if (data) {
        teachers = (data as unknown as TeacherRow[]).filter((t) => {
          const p = t.profile
          if (!p.lat || !p.lng) return false
          return distanceMeters(geo.lat, geo.lng, p.lat, p.lng) <= radiusMeters
        })
      }
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-4">
          {locationLabel ? `Guitar teachers near ${locationLabel}` : 'Find a guitar teacher'}
        </h1>
        <SearchForm defaultZip={zip} defaultRadius={String(radius)} />
      </div>

      {geoError && (
        <p className="text-red-400 mt-4">We couldn&apos;t find that ZIP code. Please check and try again.</p>
      )}

      {zip && !geoError && (
        <p className="text-zinc-500 text-sm mb-6">
          {teachers.length} teacher{teachers.length !== 1 ? 's' : ''} within {radius} miles
        </p>
      )}

      {teachers.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {teachers.map((t) => (
            <TeacherCard key={t.id} teacher={t} />
          ))}
        </div>
      ) : zip && !geoError ? (
        <div className="text-center py-20">
          <p className="text-4xl mb-4">🎸</p>
          <p className="text-zinc-300 font-semibold text-lg">No teachers found in this area yet.</p>
          <p className="text-zinc-500 mt-2">Try expanding your radius or check back soon.</p>
        </div>
      ) : null}
    </div>
  )
}
