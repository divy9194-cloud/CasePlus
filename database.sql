-- =========================================
-- CASEPULSE DATABASE
-- =========================================

create extension if not exists pgcrypto;

create table if not exists public.cases (
  id uuid primary key default gen_random_uuid(),

  user_id uuid not null
    references auth.users(id)
    on delete cascade,

  title text not null,
  case_number text not null,
  court text not null,

  client_name text default '',
  next_hearing date,

  status text not null default 'Pending'
    check (
      status in (
        'Pending',
        'In Progress',
        'Disposed',
        'On Hold'
      )
    ),

  notes text default '',

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- =========================================
-- DATABASE INDEX
-- =========================================

create index if not exists cases_user_id_idx
on public.cases(user_id);

create index if not exists cases_hearing_idx
on public.cases(next_hearing);

-- =========================================
-- ENABLE SECURITY
-- =========================================

alter table public.cases
enable row level security;

-- =========================================
-- USER READ PERMISSION
-- =========================================

create policy "Users can view their own cases"
on public.cases
for select
to authenticated
using (auth.uid() = user_id);

-- =========================================
-- USER INSERT PERMISSION
-- =========================================

create policy "Users can add their own cases"
on public.cases
for insert
to authenticated
with check (auth.uid() = user_id);

-- =========================================
-- USER UPDATE PERMISSION
-- =========================================

create policy "Users can update their own cases"
on public.cases
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- =========================================
-- USER DELETE PERMISSION
-- =========================================

create policy "Users can delete their own cases"
on public.cases
for delete
to authenticated
using (auth.uid() = user_id);
