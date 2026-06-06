'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { TEACHING_STYLES, SKILL_LEVELS } from '@/lib/constants'
import type { Profile, TeacherProfile } from '@/types/database'

export default function ProfileEditForm({ profile, teacherProfile }: {
  profile: Profile
  teacherProfile: TeacherProfile | null
}) {
  const router = useRouter()
  const supabase = createClient()
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  const [name, setName] = useState(profile.name ?? '')
  const [bio, setBio] = useState(profile.bio ?? '')
  const [videoUrl, setVideoUrl] = useState(teacherProfile?.video_url ?? '')
  const [rate, setRate] = useState(teacherProfile?.rate_per_hour?.toString() ?? '')
  const [yearsExp, setYearsExp] = useState(teacherProfile?.years_experience?.toString() ?? '')
  const [styles, setStyles] = useState<string[]>(teacherProfile?.teaching_styles ?? [])
  const [skillLevels, setSkillLevels] = useState<string[]>(teacherProfile?.skill_levels ?? [])
  const [availability, setAvailability] = useState(teacherProfile?.availability_notes ?? '')

  function toggle(val: string, arr: string[], setArr: (v: string[]) => void) {
    setArr(arr.includes(val) ? arr.filter(x => x !== val) : [...arr, val])
  }

  async function handleSave() {
    setSaving(true)
    setError('')
    try {
      const { error: pErr } = await supabase
        .from('profiles')
        .update({ name: name.trim(), bio: bio.trim() || null })
        .eq('id', profile.id)
      if (pErr) throw pErr

      if (profile.role === 'teacher' && teacherProfile) {
        const { error: tErr } = await supabase
          .from('teacher_profiles')
          .update({
            video_url: videoUrl || null,
            rate_per_hour: parseFloat(rate) || null,
            years_experience: parseInt(yearsExp) || 0,
            teaching_styles: styles,
            skill_levels: skillLevels,
            availability_notes: availability || null,
          })
          .eq('id', teacherProfile.id)
        if (tErr) throw tErr
      }

      setSaved(true)
      setTimeout(() => { setSaved(false); router.push('/dashboard') }, 1200)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'An error occurred')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-2xl font-bold mb-8">Edit Profile</h1>
      <div className="space-y-6">
        <div>
          <Label>Name</Label>
          <Input value={name} onChange={e => setName(e.target.value)}
            className="mt-1.5 bg-zinc-900 border-zinc-700 text-white" />
        </div>
        <div>
          <Label>Bio</Label>
          <Textarea value={bio} onChange={e => setBio(e.target.value)}
            className="mt-1.5 bg-zinc-900 border-zinc-700 text-white" rows={4} />
        </div>

        {profile.role === 'teacher' && (
          <>
            <div>
              <Label>Video intro URL (YouTube or Loom)</Label>
              <Input value={videoUrl} onChange={e => setVideoUrl(e.target.value)}
                className="mt-1.5 bg-zinc-900 border-zinc-700 text-white"
                placeholder="https://youtube.com/watch?v=..." />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Rate ($/hr)</Label>
                <Input type="number" value={rate} onChange={e => setRate(e.target.value)}
                  className="mt-1.5 bg-zinc-900 border-zinc-700 text-white" />
              </div>
              <div>
                <Label>Years teaching</Label>
                <Input type="number" value={yearsExp} onChange={e => setYearsExp(e.target.value)}
                  className="mt-1.5 bg-zinc-900 border-zinc-700 text-white" />
              </div>
            </div>
            <div>
              <Label>Styles</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {TEACHING_STYLES.map(s => (
                  <button key={s.value} onClick={() => toggle(s.value, styles, setStyles)}
                    className={`px-3 py-1.5 rounded-full text-sm border transition-all
                      ${styles.includes(s.value) ? 'bg-amber-400 text-black border-amber-400 font-semibold' : 'border-zinc-700 text-zinc-400 hover:border-zinc-500'}`}>
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Label>Skill levels taught</Label>
              <div className="flex gap-2 mt-2">
                {SKILL_LEVELS.map(s => (
                  <button key={s.value} onClick={() => toggle(s.value, skillLevels, setSkillLevels)}
                    className={`px-3 py-1.5 rounded-full text-sm border flex-1 transition-all
                      ${skillLevels.includes(s.value) ? 'bg-amber-400 text-black border-amber-400 font-semibold' : 'border-zinc-700 text-zinc-400 hover:border-zinc-500'}`}>
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Label>Availability</Label>
              <Input value={availability} onChange={e => setAvailability(e.target.value)}
                className="mt-1.5 bg-zinc-900 border-zinc-700 text-white"
                placeholder="Weekday evenings, Saturday mornings" />
            </div>
          </>
        )}

        {error && <p className="text-red-400 text-sm">{error}</p>}
        <Button onClick={handleSave} disabled={saving || saved}
          className="w-full bg-amber-400 hover:bg-amber-500 text-black font-bold h-12">
          {saved ? '&#10003; Saved!' : saving ? 'Saving…' : 'Save changes'}
        </Button>
      </div>
    </div>
  )
}
