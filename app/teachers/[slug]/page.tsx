import { notFound } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import VideoEmbed from '@/components/teachers/VideoEmbed'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { Profile, TeacherProfile } from '@/types/database'

type TeacherRow = TeacherProfile & { profile: Profile }

async function getTeacher(slug: string): Promise<TeacherRow | null> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('teacher_profiles')
    .select('*, profile:profiles!inner(id, user_id, name, avatar_url, bio, location_city, location_state, lat, lng, zip_code, role, created_at, updated_at)')
    .eq('slug', slug)
    .single()
  return (data as TeacherRow | null)
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const teacher = await getTeacher(slug)
  if (!teacher) return { title: 'Teacher not found' }
  const name = teacher.profile.name ?? 'Guitar Teacher'
  const city = teacher.profile.location_city ?? ''
  const styles = teacher.teaching_styles.slice(0, 3).join(', ')
  return {
    title: `${name} — Guitar Teacher in ${city}`,
    description: `${name} teaches ${styles} guitar in ${city}. ${teacher.profile.bio?.slice(0, 120) ?? ''}`,
    openGraph: {
      title: `${name} — Guitar Teacher`,
      description: teacher.profile.bio ?? `Guitar lessons with ${name} in ${city}`,
      images: teacher.profile.avatar_url ? [teacher.profile.avatar_url] : [],
    },
  }
}

export default async function TeacherProfilePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const teacher = await getTeacher(slug)
  if (!teacher) notFound()

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const profile = teacher.profile
  const initials = (profile.name ?? 'T').split(' ').map((w: string) => w[0]).join('').toUpperCase().slice(0, 2)

  let alreadyContacted = false
  let isOwnProfile = false

  if (user) {
    isOwnProfile = profile.user_id === user.id
    if (!isOwnProfile) {
      const { data: myProfile } = await supabase.from('profiles').select('id').eq('user_id', user.id).single()
      if (myProfile) {
        const { data: req } = await supabase
          .from('contact_requests')
          .select('id')
          .eq('student_profile_id', myProfile.id)
          .eq('teacher_profile_id', profile.id)
          .maybeSingle()
        alreadyContacted = !!req
      }
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {teacher.video_url && (
            <VideoEmbed url={teacher.video_url} title={profile.name ?? 'Teacher'} />
          )}

          <div className="flex items-start gap-4">
            {profile.avatar_url ? (
              <Image src={profile.avatar_url} alt={profile.name ?? ''} width={64} height={64}
                className="rounded-full ring-2 ring-amber-400/60 flex-shrink-0" unoptimized />
            ) : (
              <div className="w-16 h-16 rounded-full ring-2 ring-amber-400/60 bg-zinc-700
                flex items-center justify-center text-lg font-bold flex-shrink-0">
                {initials}
              </div>
            )}
            <div>
              <h1 className="text-2xl font-bold">{profile.name}</h1>
              <p className="text-zinc-400">
                {profile.location_city}{profile.location_state ? `, ${profile.location_state}` : ''}
                {teacher.years_experience > 0 && ` · ${teacher.years_experience} years teaching`}
              </p>
            </div>
          </div>

          {profile.bio && (
            <div>
              <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-widest mb-2">About</h2>
              <p className="text-zinc-300 leading-relaxed">{profile.bio}</p>
            </div>
          )}

          <div>
            <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-widest mb-3">Styles</h2>
            <div className="flex flex-wrap gap-2">
              {teacher.teaching_styles.map((s: string) => (
                <Badge key={s} variant="outline" className="border-zinc-700 text-zinc-300 capitalize">{s}</Badge>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-widest mb-3">Teaches</h2>
            <div className="flex flex-wrap gap-2">
              {teacher.skill_levels.map((l: string) => (
                <Badge key={l} className="bg-emerald-400/10 text-emerald-400 border-emerald-400/20 capitalize">{l}</Badge>
              ))}
            </div>
          </div>

          {teacher.availability_notes && (
            <div>
              <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-widest mb-2">Availability</h2>
              <p className="text-zinc-300">{teacher.availability_notes}</p>
            </div>
          )}
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-20 bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
            {teacher.rate_per_hour && (
              <div>
                <p className="text-3xl font-bold text-amber-400">${teacher.rate_per_hour}<span className="text-base font-normal text-zinc-400">/hr</span></p>
              </div>
            )}
            <div className="text-sm text-zinc-400 space-y-1">
              <p>📍 In-person lessons</p>
              <p>🎸 Guitar</p>
            </div>
            <div className="border-t border-zinc-800 pt-4">
              {isOwnProfile ? (
                <Link href="/profile/edit">
                  <Button variant="outline" className="w-full border-zinc-700 text-white hover:bg-zinc-800">
                    Edit your profile
                  </Button>
                </Link>
              ) : alreadyContacted ? (
                <div className="text-center">
                  <p className="text-emerald-400 font-semibold text-sm">&#10003; Request sent</p>
                  <p className="text-zinc-500 text-xs mt-1">Check your dashboard for updates</p>
                </div>
              ) : (
                <Link href={user ? `/teachers/${slug}/contact` : '/sign-in'}>
                  <Button className="w-full bg-amber-400 hover:bg-amber-500 text-black font-bold h-12">
                    {user ? 'Request a lesson' : 'Sign in to connect'}
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
