-- Enable extensions
create extension if not exists "uuid-ossp";
create extension if not exists "earthdistance" cascade;
create extension if not exists "cube" cascade;

-- Profiles (one per auth user)
create table profiles (
  id            uuid primary key default uuid_generate_v4(),
  user_id       uuid references auth.users not null unique,
  role          text check (role in ('teacher', 'student')),
  name          text,
  avatar_url    text,
  zip_code      text,
  location_city text,
  location_state text,
  lat           float,
  lng           float,
  bio           text,
  created_at    timestamptz default now(),
  updated_at    timestamptz default now()
);

-- Teacher profiles
create table teacher_profiles (
  id                 uuid primary key default uuid_generate_v4(),
  profile_id         uuid references profiles not null unique,
  video_url          text,
  years_experience   int default 0,
  teaching_styles    text[] default '{}',
  skill_levels       text[] default '{}',
  lesson_types       text[] default '{in-person}',
  rate_per_hour      numeric(6,2),
  instruments        text[] default '{guitar}',
  availability_notes text,
  slug               text unique
);

-- Student profiles
create table student_profiles (
  id                     uuid primary key default uuid_generate_v4(),
  profile_id             uuid references profiles not null unique,
  skill_level            text check (skill_level in ('beginner','intermediate','advanced')),
  goals                  text,
  preferred_styles       text[] default '{}',
  lesson_type_preference text check (lesson_type_preference in ('in-person','virtual','either')) default 'in-person',
  age_range              text check (age_range in ('child','teen','adult'))
);

-- Contact requests
create table contact_requests (
  id                  uuid primary key default uuid_generate_v4(),
  student_profile_id  uuid references profiles not null,
  teacher_profile_id  uuid references profiles not null,
  message             text not null,
  status              text check (status in ('pending','viewed','responded')) default 'pending',
  created_at          timestamptz default now(),
  unique(student_profile_id, teacher_profile_id)
);

-- Row Level Security
alter table profiles enable row level security;
alter table teacher_profiles enable row level security;
alter table student_profiles enable row level security;
alter table contact_requests enable row level security;

-- Profiles: anyone can read, owner can write
create policy "profiles_select" on profiles for select using (true);
create policy "profiles_insert" on profiles for insert with check (auth.uid() = user_id);
create policy "profiles_update" on profiles for update using (auth.uid() = user_id);

-- Teacher profiles: anyone can read, owner can write
create policy "teacher_profiles_select" on teacher_profiles for select using (true);
create policy "teacher_profiles_insert" on teacher_profiles for insert
  with check (profile_id in (select id from profiles where user_id = auth.uid()));
create policy "teacher_profiles_update" on teacher_profiles for update
  using (profile_id in (select id from profiles where user_id = auth.uid()));

-- Student profiles: owner only
create policy "student_profiles_select" on student_profiles for select
  using (profile_id in (select id from profiles where user_id = auth.uid()));
create policy "student_profiles_insert" on student_profiles for insert
  with check (profile_id in (select id from profiles where user_id = auth.uid()));
create policy "student_profiles_update" on student_profiles for update
  using (profile_id in (select id from profiles where user_id = auth.uid()));

-- Contact requests: parties involved can read; students can insert
create policy "contact_requests_select" on contact_requests for select
  using (
    student_profile_id in (select id from profiles where user_id = auth.uid())
    or teacher_profile_id in (select id from profiles where user_id = auth.uid())
  );
create policy "contact_requests_insert" on contact_requests for insert
  with check (student_profile_id in (select id from profiles where user_id = auth.uid()));
create policy "contact_requests_update" on contact_requests for update
  using (teacher_profile_id in (select id from profiles where user_id = auth.uid()));

-- Updated_at trigger
create or replace function update_updated_at()
returns trigger as $$
begin new.updated_at = now(); return new; end;
$$ language plpgsql;

create trigger profiles_updated_at before update on profiles
  for each row execute function update_updated_at();
