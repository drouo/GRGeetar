'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { RADIUS_OPTIONS } from '@/lib/constants'

export default function SearchForm({ defaultZip = '', defaultRadius = '10' }: {
  defaultZip?: string
  defaultRadius?: string
}) {
  const router = useRouter()
  const [zip, setZip] = useState(defaultZip)
  const [radius, setRadius] = useState(defaultRadius)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!zip.match(/^\d{5}$/)) return
    router.push(`/search?zip=${zip}&radius=${radius}`)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 w-full max-w-lg">
      <Input
        type="text"
        inputMode="numeric"
        placeholder="Enter your ZIP code"
        value={zip}
        onChange={e => setZip(e.target.value.replace(/\D/g, '').slice(0, 5))}
        className="bg-zinc-900 border-zinc-700 text-white placeholder:text-zinc-500 h-12 text-base flex-1"
        maxLength={5}
        required
      />
      <Select value={radius} onValueChange={(val) => { if (val !== null) setRadius(val) }}>
        <SelectTrigger className="bg-zinc-900 border-zinc-700 text-white h-12 w-full sm:w-36">
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="bg-zinc-900 border-zinc-700">
          {RADIUS_OPTIONS.map(r => (
            <SelectItem key={r.value} value={r.value} className="text-white">{r.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button type="submit"
        className="bg-amber-400 hover:bg-amber-500 text-black font-bold h-12 px-8 text-base">
        Search
      </Button>
    </form>
  )
}
