import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createClient as createAdminClient } from '@supabase/supabase-js'
import { sendContactRequestEmail } from '@/lib/email'

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { teacherProfileId, message } = await req.json()
  if (!message?.trim()) return NextResponse.json({ error: 'Message is required' }, { status: 400 })

  const { data: studentProfile } = await supabase
    .from('profiles').select('id, name, role').eq('user_id', user.id).single()
  if (!studentProfile) return NextResponse.json({ error: 'Complete your profile first' }, { status: 400 })
  if (studentProfile.role !== 'student') return NextResponse.json({ error: 'Only students can send lesson requests' }, { status: 403 })

  const { data: teacherProfile } = await supabase
    .from('profiles').select('id, name, user_id').eq('id', teacherProfileId).single()
  if (!teacherProfile) return NextResponse.json({ error: 'Teacher not found' }, { status: 404 })

  const { error } = await supabase.from('contact_requests').insert({
    student_profile_id: studentProfile.id,
    teacher_profile_id: teacherProfile.id,
    message: message.trim(),
  })

  if (error) {
    if (error.code === '23505') return NextResponse.json({ error: 'Already sent a request to this teacher' }, { status: 409 })
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  // Get teacher's email via admin client (requires service role key)
  try {
    const adminSupabase = createAdminClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )
    const { data: authData } = await adminSupabase.auth.admin.getUserById(teacherProfile.user_id)
    const teacherEmail = authData?.user?.email
    if (teacherEmail) {
      await sendContactRequestEmail({
        teacherEmail,
        teacherName: teacherProfile.name ?? 'there',
        studentName: studentProfile.name ?? 'A student',
        message: message.trim(),
        dashboardUrl: `${process.env.NEXT_PUBLIC_SITE_URL}/dashboard/requests`,
      })
    }
  } catch (emailErr) {
    console.error('Email send failed:', emailErr)
  }

  return NextResponse.json({ ok: true })
}
