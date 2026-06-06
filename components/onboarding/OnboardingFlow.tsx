'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Progress } from '@/components/ui/progress'
import { TEACHING_STYLES, SKILL_LEVELS, AGE_RANGES } from '@/lib/constants'

type Role = 'teacher' | 'student'

export default function OnboardingFlow({ userId, userEmail, userName, userAvatar }: {
  userId: string
  userEmail: string
  userName: string
  userAvatar: string
}) {
  const router = useRouter()
  const supabase = createClient()
  const [step, setStep] = useState(0)
  const [role, setRole] = useState<Role | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [name, setName] = useState(userName || '')
  const [zip, setZip] = useState('')
  const [bio, setBio] = useState('')

  const [videoUrl, setVideoUrl] = useState('')
  const [yearsExp, setYearsExp] = useState('')
  const [styles, setStyles] = useState<string[]>([])
  const [skillLevels, setSkillLevels] = useState<string[]>([])
  const [rate, setRate] = useState('')
  const [availability, setAvailability] = useState('')

  const [skillLevel, setSkillLevel] = useState('')
  const [goals, setGoals] = useState('')
  const [preferredStyles, setPreferredStyles] = useState<string[]>([])
  const [ageRange, setAgeRange] = useState('')

  function toggleMulti(val: string, arr: string[], setArr: (v: string[]) => void) {
    setArr(arr.includes(val) ? arr.filter(s => s !== val) : [...arr, val])
  }

  const teacherSteps = [
    { label: 'Role', pct: 0 },
    { label: 'About you', pct: 25 },
    { label: 'Teaching details', pct: 50 },
    { label: 'Video intro', pct: 75 },
  ]
  const studentSteps = [
    { label: 'Role', pct: 0 },
    { label: 'About you', pct: 33 },
    { label: 'Goals', pct: 66 },
  ]
  const steps = role === 'teacher' ? teacherSteps : studentSteps
  const progress = step < steps.length ? steps[step].pct : 100

  async function handleFinish(skipVideo = false) {
    setSaving(true)
    setError('')
    try {
      const geoRes = await fetch(`/api/geocode?zip=${zip}`)
      const geo = geoRes.ok ? await geoRes.json() : null

      const { data: profile, error: profileErr } = await supabase
        .from('profiles')
        .upsert({
          user_id: userId,
          role,
          name: name.trim(),
          avatar_url: userAvatar || null,
          zip_code: zip,
          location_city: geo?.city ?? '',
          location_state: geo?.state ?? '',
          lat: geo?.lat ?? null,
          lng: geo?.lng ?? null,
          bio: bio.trim() || null,
        }, { onConflict: 'user_id' })
        .select()
        .single()

      if (profileErr) throw profileErr

      if (role === 'teacher') {
        const slugRes = await fetch('/api/slug', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: name.trim(), city: geo?.city ?? zip }),
        })
        const { slug } = await slugRes.json()

        const { error: tErr } = await supabase
          .from('teacher_profiles')
          .upsert({
            profile_id: (profile as { id: string }).id,
            video_url: (!skipVideo && videoUrl) ? videoUrl : null,
            years_experience: parseInt(yearsExp) || 0,
            teaching_styles: styles,
            skill_levels: skillLevels,
            lesson_types: ['in-person'],
            rate_per_hour: parseFloat(rate) || null,
            instruments: ['guitar'],
            availability_notes: availability || null,
            slug,
          }, { onConflict: 'profile_id' })
        if (tErr) throw tErr
      } else {
        const { error: sErr } = await supabase
          .from('student_profiles')
          .upsert({
            profile_id: (profile as { id: string }).id,
            skill_level: skillLevel as 'beginner' | 'intermediate' | 'advanced',
            goals: goals.trim() || null,
            preferred_styles: preferredStyles,
            lesson_type_preference: 'in-person',
            age_range: ageRange as 'child' | 'teen' | 'adult',
          }, { onConflict: 'profile_id' })
        if (sErr) throw sErr
      }

      router.push('/dashboard')
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Please try again.')
      setSaving(false)
    }
  }

  function renderStep() {
    if (step === 0) return (
      <div className="flex flex-col gap-4">
        <h2 className="text-2xl font-bold text-center">I am a&hellip;</h2>
        {(['teacher', 'student'] as Role[]).map(r => (
          <button
            key={r}
            onClick={() => { setRole(r); setStep(1) }}
            className={`p-6 rounded-xl border text-left transition-all
              ${role === r ? 'border-amber-400 bg-amber-400/10' : 'border-zinc-700 bg-zinc-900 hover:border-zinc-500'}`}
          >
            <div className="font-semibold text-lg capitalize">{r === 'teacher' ? '🎸 Guitar Teacher' : '🎵 Student'}</div>
            <div className="text-zinc-400 text-sm mt-1">
              {r === 'teacher' ? 'I want to list my lessons and find students' : 'I want to find a local guitar teacher'}
            </div>
          </button>
        ))}
      </div>
    )

    if (role === 'teacher' && step === 1) return (
      <div className="flex flex-col gap-5">
        <h2 className="text-2xl font-bold">About you</h2>
        <div>
          <Label htmlFor="t-name">Your name</Label>
          <Input id="t-name" value={name} onChange={e => setName(e.target.value)}
            className="mt-1.5 bg-zinc-900 border-zinc-700 text-white" placeholder="Jake Elliott" />
        </div>
        <div>
          <Label htmlFor="t-zip">Your ZIP code</Label>
          <Input id="t-zip" value={zip} onChange={e => setZip(e.target.value.replace(/\D/g,'').slice(0,5))}
            className="mt-1.5 bg-zinc-900 border-zinc-700 text-white" placeholder="37064" maxLength={5} />
        </div>
        <div>
          <Label htmlFor="t-bio">Short bio</Label>
          <Textarea id="t-bio" value={bio} onChange={e => setBio(e.target.value)}
            className="mt-1.5 bg-zinc-900 border-zinc-700 text-white" rows={3}
            placeholder="Tell students about yourself and your teaching style&hellip;" />
        </div>
        <Button onClick={() => setStep(2)} disabled={!name.trim() || zip.length !== 5}
          className="bg-amber-400 hover:bg-amber-500 text-black font-bold h-12">Continue</Button>
      </div>
    )

    if (role === 'teacher' && step === 2) return (
      <div className="flex flex-col gap-5">
        <h2 className="text-2xl font-bold">Teaching details</h2>
        <div>
          <Label>Styles you teach</Label>
          <div className="flex flex-wrap gap-2 mt-2">
            {TEACHING_STYLES.map(s => (
              <button key={s.value} onClick={() => toggleMulti(s.value, styles, setStyles)}
                className={`px-3 py-1.5 rounded-full text-sm border transition-all
                  ${styles.includes(s.value) ? 'bg-amber-400 text-black border-amber-400 font-semibold' : 'border-zinc-700 text-zinc-400 hover:border-zinc-500'}`}>
                {s.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <Label>Student skill levels you teach</Label>
          <div className="flex gap-2 mt-2">
            {SKILL_LEVELS.map(s => (
              <button key={s.value} onClick={() => toggleMulti(s.value, skillLevels, setSkillLevels)}
                className={`px-3 py-1.5 rounded-full text-sm border flex-1 transition-all
                  ${skillLevels.includes(s.value) ? 'bg-amber-400 text-black border-amber-400 font-semibold' : 'border-zinc-700 text-zinc-400 hover:border-zinc-500'}`}>
                {s.label}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="t-rate">Hourly rate ($)</Label>
            <Input id="t-rate" type="number" value={rate} onChange={e => setRate(e.target.value)}
              className="mt-1.5 bg-zinc-900 border-zinc-700 text-white" placeholder="60" />
          </div>
          <div>
            <Label htmlFor="t-exp">Years teaching</Label>
            <Input id="t-exp" type="number" value={yearsExp} onChange={e => setYearsExp(e.target.value)}
              className="mt-1.5 bg-zinc-900 border-zinc-700 text-white" placeholder="3" />
          </div>
        </div>
        <div>
          <Label htmlFor="t-avail">Availability</Label>
          <Input id="t-avail" value={availability} onChange={e => setAvailability(e.target.value)}
            className="mt-1.5 bg-zinc-900 border-zinc-700 text-white"
            placeholder="Weekday evenings, Saturday mornings" />
        </div>
        <Button onClick={() => setStep(3)} disabled={styles.length === 0 || skillLevels.length === 0}
          className="bg-amber-400 hover:bg-amber-500 text-black font-bold h-12">Continue</Button>
      </div>
    )

    if (role === 'teacher' && step === 3) return (
      <div className="flex flex-col gap-5">
        <h2 className="text-2xl font-bold">Add a video intro</h2>
        <p className="text-zinc-400 text-sm">Paste a YouTube or Loom link. Students can watch it before reaching out.</p>
        <div>
          <Label htmlFor="t-video">YouTube or Loom URL</Label>
          <Input id="t-video" value={videoUrl} onChange={e => setVideoUrl(e.target.value)}
            className="mt-1.5 bg-zinc-900 border-zinc-700 text-white"
            placeholder="https://youtube.com/watch?v=..." />
        </div>
        {error && <p className="text-red-400 text-sm">{error}</p>}
        <Button onClick={() => handleFinish(false)} disabled={saving}
          className="bg-amber-400 hover:bg-amber-500 text-black font-bold h-12">
          {saving ? 'Creating your profile…' : 'Publish my profile'}
        </Button>
        <button onClick={() => handleFinish(true)} disabled={saving}
          className="text-zinc-500 text-sm hover:text-zinc-300 underline text-center">
          Skip for now
        </button>
      </div>
    )

    if (role === 'student' && step === 1) return (
      <div className="flex flex-col gap-5">
        <h2 className="text-2xl font-bold">About you</h2>
        <div>
          <Label htmlFor="s-name">Your name</Label>
          <Input id="s-name" value={name} onChange={e => setName(e.target.value)}
            className="mt-1.5 bg-zinc-900 border-zinc-700 text-white" placeholder="Alex Johnson" />
        </div>
        <div>
          <Label htmlFor="s-zip">Your ZIP code</Label>
          <Input id="s-zip" value={zip} onChange={e => setZip(e.target.value.replace(/\D/g,'').slice(0,5))}
            className="mt-1.5 bg-zinc-900 border-zinc-700 text-white" placeholder="37064" maxLength={5} />
        </div>
        <div>
          <Label>Age range</Label>
          <div className="flex gap-2 mt-2">
            {AGE_RANGES.map(a => (
              <button key={a.value} onClick={() => setAgeRange(a.value)}
                className={`px-3 py-1.5 rounded-full text-sm border flex-1 transition-all
                  ${ageRange === a.value ? 'bg-amber-400 text-black border-amber-400 font-semibold' : 'border-zinc-700 text-zinc-400 hover:border-zinc-500'}`}>
                {a.label}
              </button>
            ))}
          </div>
        </div>
        <Button onClick={() => setStep(2)} disabled={!name.trim() || zip.length !== 5 || !ageRange}
          className="bg-amber-400 hover:bg-amber-500 text-black font-bold h-12">Continue</Button>
      </div>
    )

    if (role === 'student' && step === 2) return (
      <div className="flex flex-col gap-5">
        <h2 className="text-2xl font-bold">Your goals</h2>
        <div>
          <Label>Skill level</Label>
          <div className="flex gap-2 mt-2">
            {SKILL_LEVELS.map(s => (
              <button key={s.value} onClick={() => setSkillLevel(s.value)}
                className={`px-3 py-1.5 rounded-full text-sm border flex-1 transition-all
                  ${skillLevel === s.value ? 'bg-amber-400 text-black border-amber-400 font-semibold' : 'border-zinc-700 text-zinc-400 hover:border-zinc-500'}`}>
                {s.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <Label>Styles you want to learn</Label>
          <div className="flex flex-wrap gap-2 mt-2">
            {TEACHING_STYLES.map(s => (
              <button key={s.value} onClick={() => toggleMulti(s.value, preferredStyles, setPreferredStyles)}
                className={`px-3 py-1.5 rounded-full text-sm border transition-all
                  ${preferredStyles.includes(s.value) ? 'bg-amber-400 text-black border-amber-400 font-semibold' : 'border-zinc-700 text-zinc-400 hover:border-zinc-500'}`}>
                {s.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <Label htmlFor="s-goals">What do you want to achieve?</Label>
          <Textarea id="s-goals" value={goals} onChange={e => setGoals(e.target.value)}
            className="mt-1.5 bg-zinc-900 border-zinc-700 text-white" rows={3}
            placeholder="I want to learn worship music, play my favorite songs…" />
        </div>
        {error && <p className="text-red-400 text-sm">{error}</p>}
        <Button onClick={() => handleFinish(false)} disabled={saving || !skillLevel}
          className="bg-amber-400 hover:bg-amber-500 text-black font-bold h-12">
          {saving ? 'Setting up your profile…' : 'Find my teacher'}
        </Button>
      </div>
    )

    return null
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {step > 0 && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-zinc-400">{steps[step]?.label}</span>
              <span className="text-sm text-zinc-500">{progress}%</span>
            </div>
            <Progress value={progress} className="h-1 bg-zinc-800 [&>div]:bg-amber-400" />
          </div>
        )}
        {renderStep()}
        {step > 0 && step < steps.length && (
          <button onClick={() => setStep(s => s - 1)}
            className="mt-4 text-zinc-500 text-sm hover:text-zinc-300 w-full text-center">
            &larr; Back
          </button>
        )}
      </div>
    </div>
  )
}
