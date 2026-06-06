import Link from 'next/link'
import Image from 'next/image'
import { Badge } from '@/components/ui/badge'
import type { Profile, TeacherProfile } from '@/types/database'

type Props = {
  teacher: TeacherProfile & { profile: Profile }
}

export default function TeacherCard({ teacher }: Props) {
  const { profile } = teacher
  const initials = (profile.name ?? 'T').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)

  return (
    <Link href={`/teachers/${teacher.slug}`}
      className="group block bg-zinc-900 border border-zinc-800 rounded-2xl p-5
        hover:border-zinc-600 hover:shadow-lg hover:shadow-black/40
        transition-all duration-200 hover:-translate-y-0.5">

      <div className="flex items-start gap-4 mb-4">
        {profile.avatar_url ? (
          <Image src={profile.avatar_url} alt={profile.name ?? ''} width={48} height={48}
            className="rounded-full ring-2 ring-amber-400/60 flex-shrink-0" unoptimized />
        ) : (
          <div className="w-12 h-12 rounded-full ring-2 ring-amber-400/60 bg-zinc-700
            flex items-center justify-center text-sm font-bold flex-shrink-0">
            {initials}
          </div>
        )}
        <div className="min-w-0">
          <h3 className="font-semibold text-white truncate group-hover:text-amber-400 transition-colors">
            {profile.name}
          </h3>
          <p className="text-sm text-zinc-500">
            {profile.location_city}{profile.location_state ? `, ${profile.location_state}` : ''}
          </p>
        </div>
        {teacher.rate_per_hour && (
          <span className="ml-auto text-sm font-semibold text-amber-400 whitespace-nowrap">
            ${teacher.rate_per_hour}/hr
          </span>
        )}
      </div>

      {profile.bio && (
        <p className="text-sm text-zinc-400 line-clamp-2 mb-4">{profile.bio}</p>
      )}

      <div className="flex flex-wrap gap-1.5">
        {teacher.teaching_styles.slice(0, 3).map(style => (
          <Badge key={style} variant="outline"
            className="border-zinc-700 text-zinc-400 text-xs capitalize">
            {style}
          </Badge>
        ))}
        {teacher.skill_levels.map(lvl => (
          <Badge key={lvl} variant="outline"
            className="border-zinc-700 text-emerald-500 text-xs capitalize">
            {lvl}
          </Badge>
        ))}
        {teacher.years_experience > 0 && (
          <Badge variant="outline" className="border-zinc-700 text-zinc-500 text-xs">
            {teacher.years_experience}yr exp
          </Badge>
        )}
      </div>
    </Link>
  )
}
