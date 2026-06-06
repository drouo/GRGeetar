import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/sign-in')

  const { data: profile } = await supabase
    .from('profiles').select('*').eq('user_id', user.id).single()
  if (!profile?.role) redirect('/onboarding')

  const isTeacher = profile.role === 'teacher'

  let pendingCount = 0
  let teacherSlug = ''
  if (isTeacher) {
    const { data: tp } = await supabase
      .from('teacher_profiles').select('slug').eq('profile_id', profile.id).single()
    teacherSlug = tp?.slug ?? ''
    const { count } = await supabase
      .from('contact_requests')
      .select('id', { count: 'exact', head: true })
      .eq('teacher_profile_id', profile.id)
      .eq('status', 'pending')
    pendingCount = count ?? 0
  }

  let sentRequests: {
    id: string
    status: string
    created_at: string
    teacher: { name: string | null; location_city: string | null } | null
  }[] = []
  if (!isTeacher) {
    const { data } = await supabase
      .from('contact_requests')
      .select('id, status, created_at, teacher:profiles!teacher_profile_id(name, location_city)')
      .eq('student_profile_id', profile.id)
      .order('created_at', { ascending: false })
    sentRequests = (data ?? []) as typeof sentRequests
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Welcome back, {profile.name?.split(' ')[0]}</h1>
          <p className="text-zinc-400 text-sm capitalize">{profile.role} account</p>
        </div>
        <Link href="/profile/edit">
          <Button variant="outline" size="sm" className="border-zinc-700 text-white hover:bg-zinc-800">
            Edit profile
          </Button>
        </Link>
      </div>

      {isTeacher ? (
        <div className="space-y-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex items-center justify-between">
            <div>
              <p className="font-semibold">Lesson Requests</p>
              <p className="text-zinc-400 text-sm">{pendingCount} pending</p>
            </div>
            <Link href="/dashboard/requests">
              <Button className="bg-amber-400 hover:bg-amber-500 text-black font-bold">
                View requests {pendingCount > 0 && `(${pendingCount})`}
              </Button>
            </Link>
          </div>

          {teacherSlug && (
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex items-center justify-between">
              <div>
                <p className="font-semibold">Your public profile</p>
                <p className="text-zinc-400 text-sm">Share this link to get more students</p>
              </div>
              <Link href={`/teachers/${teacherSlug}`} target="_blank">
                <Button variant="outline" size="sm" className="border-zinc-700 text-white hover:bg-zinc-800">
                  View profile &rarr;
                </Button>
              </Link>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <h2 className="font-semibold text-zinc-300">Your lesson requests</h2>
          {sentRequests.length === 0 ? (
            <div className="text-center py-12 bg-zinc-900 border border-zinc-800 rounded-xl">
              <p className="text-zinc-400 mb-4">You haven&apos;t contacted any teachers yet.</p>
              <Link href="/search">
                <Button className="bg-amber-400 hover:bg-amber-500 text-black font-bold">
                  Find a teacher
                </Button>
              </Link>
            </div>
          ) : (
            sentRequests.map((r) => (
              <div key={r.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex items-center justify-between">
                <div>
                  <p className="font-semibold">{r.teacher?.name}</p>
                  <p className="text-zinc-400 text-sm">{r.teacher?.location_city}</p>
                </div>
                <Badge variant="outline" className={
                  r.status === 'responded' ? 'border-emerald-500 text-emerald-400' :
                  r.status === 'viewed' ? 'border-amber-500 text-amber-400' :
                  'border-zinc-600 text-zinc-400'
                }>
                  {r.status}
                </Badge>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
