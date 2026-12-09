-- Run this in your Supabase SQL Editor to create the volunteers table
-- and allow anonymous public form submissions (INSERT only).

create table if not exists public.volunteers (
  id bigint generated always as identity primary key,
  name text not null,
  phone text not null,
  offer text not null,
  availability text not null,
  created_at timestamptz not null default now()
);

alter table public.volunteers enable row level security;

create policy "Allow public volunteer signups"
  on public.volunteers
  for insert
  to anon
  with check (true);
