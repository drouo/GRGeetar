import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="border-t border-zinc-800 mt-24">
      <div className="mx-auto max-w-6xl px-4 py-10 flex flex-col md:flex-row items-center justify-between gap-4">
        <span className="text-amber-400 font-bold tracking-tight">
          GR<span className="text-white">Geetar</span>
        </span>
        <nav className="flex gap-6 text-sm text-zinc-500">
          <Link href="/search" className="hover:text-white transition-colors">Find a Teacher</Link>
          <Link href="/how-it-works" className="hover:text-white transition-colors">How It Works</Link>
          <Link href="/sign-in" className="hover:text-white transition-colors">Sign In</Link>
        </nav>
        <p className="text-xs text-zinc-600">© {new Date().getFullYear()} GRGeetar. All rights reserved.</p>
      </div>
    </footer>
  )
}
