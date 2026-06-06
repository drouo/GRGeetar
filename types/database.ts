export type Profile = {
  id: string
  user_id: string
  role: 'teacher' | 'student' | null
  name: string | null
  avatar_url: string | null
  zip_code: string | null
  location_city: string | null
  location_state: string | null
  lat: number | null
  lng: number | null
  bio: string | null
  created_at: string
  updated_at: string
}

export type TeacherProfile = {
  id: string
  profile_id: string
  video_url: string | null
  years_experience: number
  teaching_styles: string[]
  skill_levels: string[]
  lesson_types: string[]
  rate_per_hour: number | null
  instruments: string[]
  availability_notes: string | null
  slug: string | null
}

export type StudentProfile = {
  id: string
  profile_id: string
  skill_level: 'beginner' | 'intermediate' | 'advanced' | null
  goals: string | null
  preferred_styles: string[]
  lesson_type_preference: 'in-person' | 'virtual' | 'either'
  age_range: 'child' | 'teen' | 'adult' | null
}

export type ContactRequest = {
  id: string
  student_profile_id: string
  teacher_profile_id: string
  message: string
  status: 'pending' | 'viewed' | 'responded'
  created_at: string
}

export type TeacherWithProfile = TeacherProfile & {
  profile: Profile
}

export type Database = {
  public: {
    Tables: {
      profiles: { Row: Profile; Insert: Partial<Profile>; Update: Partial<Profile> }
      teacher_profiles: { Row: TeacherProfile; Insert: Partial<TeacherProfile>; Update: Partial<TeacherProfile> }
      student_profiles: { Row: StudentProfile; Insert: Partial<StudentProfile>; Update: Partial<StudentProfile> }
      contact_requests: { Row: ContactRequest; Insert: Partial<ContactRequest>; Update: Partial<ContactRequest> }
    }
  }
}
