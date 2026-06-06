'use client'
import { useState, use } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'

export default function ContactPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params)
  const router = useRouter()
  const supabase = createClient()
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!message.trim()) return
    setSending(true)
    setError('')

    const { data: teacherProfile } = await supabase
      .from('teacher_profiles')
      .select('profile_id')
      .eq('slug', slug)
      .single()

    if (!teacherProfile) { setError('Teacher not found'); setSending(false); return }

    const res = await fetch('/api/contact-requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ teacherProfileId: teacherProfile.profile_id, message }),
    })

    if (res.ok) {
      router.push(`/teachers/${slug}?requested=1`)
    } else {
      const data = await res.json()
      setError(data.error ?? 'Something went wrong')
      setSending(false)
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
          <h1 className="text-xl font-bold mb-1">Request a lesson</h1>
          <p className="text-zinc-400 text-sm mb-6">
            Introduce yourself &mdash; tell the teacher your experience level, what you want to learn, and when you&apos;re available.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="msg">Your message</Label>
              <Textarea
                id="msg"
                value={message}
                onChange={e => setMessage(e.target.value)}
                className="mt-1.5 bg-zinc-800 border-zinc-700 text-white min-h-32"
                placeholder="Hi! I'm a complete beginner looking to learn rock and blues…"
                required
              />
            </div>
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <Button type="submit" disabled={sending || !message.trim()}
              className="w-full bg-amber-400 hover:bg-amber-500 text-black font-bold h-12">
              {sending ? 'Sending…' : 'Send request'}
            </Button>
            <button type="button" onClick={() => router.back()}
              className="w-full text-zinc-500 text-sm hover:text-zinc-300">
              Cancel
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
