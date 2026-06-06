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

export type ProfileInsert = Omit<Profile, 'id' | 'created_at' | 'updated_at'> & {
  id?: string
  created_at?: string
  updated_at?: string
}
export type ProfileUpdate = Partial<Omit<Profile, 'id' | 'user_id' | 'created_at' | 'updated_at'>>

export type TeacherProfileInsert = Omit<TeacherProfile, 'id'> & { id?: string }
export type TeacherProfileUpdate = Partial<Omit<TeacherProfile, 'id' | 'profile_id'>>

export type StudentProfileInsert = Omit<StudentProfile, 'id'> & { id?: string }
export type StudentProfileUpdate = Partial<Omit<StudentProfile, 'id' | 'profile_id'>>

export type ContactRequestInsert = Omit<ContactRequest, 'id' | 'status' | 'created_at'> & {
  id?: string
  status?: 'pending' | 'viewed' | 'responded'
  created_at?: string
}
export type ContactRequestUpdate = Partial<Pick<ContactRequest, 'status'>>

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile
        Insert: ProfileInsert
        Update: ProfileUpdate
        Relationships: []
      }
      teacher_profiles: {
        Row: TeacherProfile
        Insert: TeacherProfileInsert
        Update: TeacherProfileUpdate
        Relationships: []
      }
      student_profiles: {
        Row: StudentProfile
        Insert: StudentProfileInsert
        Update: StudentProfileUpdate
        Relationships: []
      }
      contact_requests: {
        Row: ContactRequest
        Insert: ContactRequestInsert
        Update: ContactRequestUpdate
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
  }
}
