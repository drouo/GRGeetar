import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import ProfileEditForm from '@/components/profile/ProfileEditForm'

export default async function ProfileEditPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/sign-in')

  const { data: profile } = await supabase
    .from('profiles').select('*').eq('user_id', user.id).single()
  if (!profile) redirect('/onboarding')

  let teacherProfile = null
  if (profile.role === 'teacher') {
    const { data } = await supabase
      .from('teacher_profiles').select('*').eq('profile_id', profile.id).single()
    teacherProfile = data
  }

  return <ProfileEditForm profile={profile} teacherProfile={teacherProfile} />
}
