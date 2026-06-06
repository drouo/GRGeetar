import type { MetadataRoute } from 'next'
import { createClient } from '@/lib/supabase/server'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://grgeetar.com'
  const supabase = await createClient()

  const { data: teachers } = await supabase
    .from('teacher_profiles')
    .select('slug, profile:profiles!inner(updated_at)')
    .not('slug', 'is', null)

  const teacherUrls: MetadataRoute.Sitemap = (teachers ?? []).map((t: { slug: string | null; profile: { updated_at: string } }) => ({
    url: `${baseUrl}/teachers/${t.slug}`,
    lastModified: new Date((t.profile as { updated_at: string }).updated_at),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }))

  return [
    { url: baseUrl, lastModified: new Date(), changeFrequency: 'daily', priority: 1 },
    { url: `${baseUrl}/search`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/how-it-works`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.5 },
    ...teacherUrls,
  ]
}
