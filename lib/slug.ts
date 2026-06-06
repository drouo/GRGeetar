export function generateSlug(name: string, city: string): string {
  const base = `${name}-${city}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return base
}

export async function uniqueSlug(
  supabase: any,
  name: string,
  city: string
): Promise<string> {
  const base = generateSlug(name, city)
  let slug = base
  let counter = 2
  while (counter <= 100) {
    const { data } = await supabase
      .from('teacher_profiles')
      .select('slug')
      .eq('slug', slug)
      .maybeSingle()
    if (!data) return slug
    slug = `${base}-${counter}`
    counter++
  }
  throw new Error(`Could not generate unique slug for "${base}" after 100 attempts`)
}
