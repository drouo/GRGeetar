import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'

export default async function Header() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-800 bg-[#0a0a0a]/90 backdrop-blur-sm">
      <div className="mx-auto max-w-6xl px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-amber-400 font-bold text-xl tracking-tight font-[family-name:var(--font-geist-sans)]">
            GR<span className="text-white">Geetar</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm text-zinc-400">
          <Link href="/search" className="hover:text-white transition-colors">Find a Teacher</Link>
          <Link href="/how-it-works" className="hover:text-white transition-colors">How It Works</Link>
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <Link href="/dashboard">
              <Button variant="outline" size="sm"
                className="border-zinc-700 bg-transparent text-white hover:bg-zinc-800">
                Dashboard
              </Button>
            </Link>
          ) : (
            <Link href="/sign-in">
              <Button size="sm"
                className="bg-amber-400 text-black hover:bg-amber-500 font-semibold">
                Get Started
              </Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}
