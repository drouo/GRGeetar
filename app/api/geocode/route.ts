import { NextRequest, NextResponse } from 'next/server'
import { geocodeZip } from '@/lib/geo'

export async function GET(req: NextRequest) {
  const zip = req.nextUrl.searchParams.get('zip') ?? ''
  if (!zip.match(/^\d{5}$/)) return NextResponse.json(null, { status: 400 })
  const result = await geocodeZip(zip)
  return NextResponse.json(result)
}
