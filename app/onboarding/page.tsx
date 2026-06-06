import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import OnboardingFlow from '@/components/onboarding/OnboardingFlow'

export default async function OnboardingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/sign-in')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('user_id', user.id)
    .maybeSingle()
  if (profile?.role) redirect('/dashboard')

  return (
    <OnboardingFlow
      userId={user.id}
      userEmail={user.email ?? ''}
      userName={user.user_metadata?.full_name ?? ''}
      userAvatar={user.user_metadata?.avatar_url ?? ''}
    />
  )
}
