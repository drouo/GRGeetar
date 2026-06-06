import Link from 'next/link'
import SearchForm from '@/components/search/SearchForm'
import { Button } from '@/components/ui/button'

const STYLE_TAGS = ['Rock', 'Blues', 'Classical', 'Country', 'Jazz', 'Fingerstyle', 'Pop', 'Metal']

export default function LandingPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-amber-400/5 to-transparent pointer-events-none" />
        <div className="mx-auto max-w-6xl px-4 pt-20 pb-24 text-center">
          <div className="inline-flex items-center gap-2 bg-zinc-900 border border-zinc-800 rounded-full px-4 py-1.5 text-sm text-zinc-400 mb-8">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Teachers available near you
          </div>

          <h1 className="text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight mb-6 leading-none">
            Find your{' '}
            <span className="text-amber-400">guitar teacher.</span>
            <br />Learn your way.
          </h1>

          <p className="text-xl text-zinc-400 max-w-2xl mx-auto mb-10">
            Connect with local guitar teachers who match your style, schedule, and goals.
            No subscriptions. No algorithms. Just real lessons.
          </p>

          <div className="flex justify-center mb-6">
            <SearchForm />
          </div>

          <div className="flex flex-wrap justify-center gap-2 mt-4">
            {STYLE_TAGS.map(tag => (
              <span key={tag} className="bg-zinc-900 border border-zinc-800 text-zinc-400 text-xs px-3 py-1 rounded-full">
                {tag}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* For Teachers CTA */}
      <section className="border-t border-zinc-900">
        <div className="mx-auto max-w-6xl px-4 py-20 grid md:grid-cols-2 gap-12 items-center">
          <div>
            <p className="text-amber-400 text-sm font-semibold uppercase tracking-widest mb-3">For Teachers</p>
            <h2 className="text-3xl font-bold mb-4">Your students are looking for you.</h2>
            <p className="text-zinc-400 mb-6">
              Create a free profile with a video intro, list your styles and rates,
              and start receiving lesson requests from local students.
            </p>
            <Link href="/sign-in">
              <Button className="bg-amber-400 hover:bg-amber-500 text-black font-bold">
                Create your teacher profile
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { icon: '🎬', title: 'Video intro', desc: 'Let students hear your playing before they reach out' },
              { icon: '📍', title: 'Local-first', desc: 'Appear in searches for students near you' },
              { icon: '⚡', title: 'Free to list', desc: 'No subscription needed to get started' },
              { icon: '📩', title: 'Direct requests', desc: 'Students contact you through the platform' },
            ].map(f => (
              <div key={f.title} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
                <div className="text-2xl mb-2">{f.icon}</div>
                <div className="font-semibold text-sm mb-1">{f.title}</div>
                <div className="text-zinc-500 text-xs">{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
