import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export default async function RequestsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/sign-in')

  const { data: profile } = await supabase
    .from('profiles').select('id, role').eq('user_id', user.id).single()
  if (profile?.role !== 'teacher') redirect('/dashboard')

  const { data: requests } = await supabase
    .from('contact_requests')
    .select('id, message, status, created_at, student:profiles!student_profile_id(name, bio, location_city, location_state)')
    .eq('teacher_profile_id', profile.id)
    .order('created_at', { ascending: false })

  await supabase
    .from('contact_requests')
    .update({ status: 'viewed' })
    .eq('teacher_profile_id', profile.id)
    .eq('status', 'pending')

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-bold mb-6">Lesson Requests</h1>
      {!requests?.length ? (
        <div className="text-center py-16 text-zinc-400">
          <p className="text-4xl mb-4">📭</p>
          <p>No requests yet. Share your profile to get started!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((r: {
            id: string
            message: string
            status: string
            created_at: string
            student: { name: string | null; bio: string | null; location_city: string | null; location_state: string | null } | null
          }) => (
            <div key={r.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div>
                  <p className="font-semibold">{r.student?.name}</p>
                  <p className="text-zinc-400 text-sm">
                    {r.student?.location_city}
                  </p>
                </div>
                <span className="text-xs text-zinc-500 whitespace-nowrap">
                  {new Date(r.created_at).toLocaleDateString()}
                </span>
              </div>
              <blockquote className="border-l-2 border-amber-400/40 pl-4 text-zinc-300 text-sm italic mb-3">
                {r.message}
              </blockquote>
              {r.student?.bio && (
                <p className="text-xs text-zinc-500">{r.student.bio}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
