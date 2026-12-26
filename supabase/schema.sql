-- Run in the SQL editor of your own private Supabase project.
create table if not exists public.reservations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  full_name text not null check (char_length(full_name) between 2 and 100),
  phone text not null check (char_length(phone) between 7 and 16),
  email text not null check (char_length(email) <= 254),
  consent boolean not null check (consent),
  consent_version text not null,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  utm_term text,
  status text not null default 'new' check (status in ('new','contacted','converted','closed')),
  unique (email, phone)
);
alter table public.reservations enable row level security;
revoke all on table public.reservations from anon, authenticated;
grant select, insert, update, delete on table public.reservations to service_role;
-- No anonymous read/write policies. All public submissions pass through the server endpoint.
