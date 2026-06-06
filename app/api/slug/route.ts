import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { uniqueSlug } from '@/lib/slug'

export async function POST(req: NextRequest) {
  const { name, city } = await req.json()
  const supabase = await createClient()
  const slug = await uniqueSlug(supabase, name, city)
  return NextResponse.json({ slug })
}
