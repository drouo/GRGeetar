import type { Metadata } from 'next'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export const metadata: Metadata = {
  title: 'How It Works',
  description: 'GRGeetar connects local guitar teachers and students. Learn how to find a teacher or list your lessons.',
}

const TEACHER_STEPS = [
  { step: '01', title: 'Create your profile', desc: 'Sign in with Google or Apple, then fill out your teaching profile — styles, rates, availability, and a video intro.' },
  { step: '02', title: 'Go live instantly', desc: 'Your profile is published at a unique URL you can share on social media, in your bio, or by word of mouth.' },
  { step: '03', title: 'Receive lesson requests', desc: "When a student reaches out, you'll get an email notification. Log in to see their profile and message, then take it from there." },
]

const STUDENT_STEPS = [
  { step: '01', title: 'Search near you', desc: 'Enter your ZIP code and choose a search radius. Browse teachers filtered by style, skill level, and availability.' },
  { step: '02', title: 'Watch their intro', desc: 'Every teacher can add a video intro so you can hear their playing and teaching style before you reach out.' },
  { step: '03', title: 'Send a request', desc: 'Write a short intro about your goals and experience. The teacher will receive your message and follow up directly.' },
]

export default function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-bold mb-4">How GRGeetar works</h1>
        <p className="text-zinc-400 text-lg max-w-xl mx-auto">
          A simple, direct way for guitar teachers and students to connect locally.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-16">
        <div>
          <p className="text-amber-400 font-semibold uppercase tracking-widest text-sm mb-6">For Teachers</p>
          <div className="space-y-8">
            {TEACHER_STEPS.map(s => (
              <div key={s.step} className="flex gap-5">
                <span className="text-3xl font-bold text-zinc-700 flex-shrink-0 w-10">{s.step}</span>
                <div>
                  <h3 className="font-semibold text-lg mb-1">{s.title}</h3>
                  <p className="text-zinc-400 text-sm leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-8">
            <Link href="/sign-in">
              <Button className="bg-amber-400 hover:bg-amber-500 text-black font-bold">
                List your lessons free
              </Button>
            </Link>
          </div>
        </div>

        <div>
          <p className="text-emerald-400 font-semibold uppercase tracking-widest text-sm mb-6">For Students</p>
          <div className="space-y-8">
            {STUDENT_STEPS.map(s => (
              <div key={s.step} className="flex gap-5">
                <span className="text-3xl font-bold text-zinc-700 flex-shrink-0 w-10">{s.step}</span>
                <div>
                  <h3 className="font-semibold text-lg mb-1">{s.title}</h3>
                  <p className="text-zinc-400 text-sm leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-8">
            <Link href="/search">
              <Button variant="outline" className="border-zinc-700 text-white hover:bg-zinc-800">
                Find a teacher near you
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
