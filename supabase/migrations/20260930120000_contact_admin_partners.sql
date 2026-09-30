-- WCPI: contact messages, partners, latest update, rate limits, logo storage.
--
-- Access model
--   * The browser never talks to these tables directly. Every read and write
--     goes through a TanStack Start server function, which uses the service
--     role key on the server only.
--   * anon and authenticated get NO access to contact_messages or
--     rate_limits: no SELECT, INSERT, UPDATE or DELETE.
--   * anon and authenticated may SELECT partners and site_updates rows where
--     published = true, and nothing else.
--   * Survey responses are NOT stored here, by design.

-- ---------------------------------------------------------------------------
-- contact_messages
-- ---------------------------------------------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 100),
  organisation text check (organisation is null or char_length(organisation) <= 150),
  role text check (role is null or char_length(role) <= 100),
  email text not null check (char_length(email) between 3 and 254 and position('@' in email) > 1),
  sender_type text not null check (
    sender_type in ('school', 'council', 'youth-organisation', 'press', 'other')
  ),
  message text not null check (char_length(message) between 20 and 2000),
  status text not null default 'new' check (status in ('new', 'handled')),
  handled_at timestamptz
);

create index if not exists contact_messages_created_at_idx
  on public.contact_messages (created_at desc);

alter table public.contact_messages enable row level security;
revoke all on table public.contact_messages from anon, authenticated;
-- No policies are created for anon or authenticated, so RLS denies them
-- everything even if a grant is added back by mistake.

-- ---------------------------------------------------------------------------
-- partners
-- ---------------------------------------------------------------------------
create table if not exists public.partners (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 120),
  logo_path text check (logo_path is null or char_length(logo_path) <= 300),
  website_url text check (
    website_url is null or (website_url ~ '^https?://' and char_length(website_url) <= 500)
  ),
  description text check (description is null or char_length(description) <= 200),
  published boolean not null default false,
  sort_order integer not null default 0
);

create index if not exists partners_published_sort_idx
  on public.partners (published, sort_order, name);

alter table public.partners enable row level security;
revoke all on table public.partners from anon, authenticated;
grant select on table public.partners to anon, authenticated;

drop policy if exists "Published partners are public" on public.partners;
create policy "Published partners are public"
  on public.partners for select
  to anon, authenticated
  using (published = true);

-- ---------------------------------------------------------------------------
-- site_updates: the single "Latest update" shown on Home
-- ---------------------------------------------------------------------------
create table if not exists public.site_updates (
  id smallint primary key default 1 check (id = 1),
  body text not null check (char_length(body) between 1 and 280),
  update_date date not null,
  published boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.site_updates enable row level security;
revoke all on table public.site_updates from anon, authenticated;
grant select on table public.site_updates to anon, authenticated;

drop policy if exists "Published update is public" on public.site_updates;
create policy "Published update is public"
  on public.site_updates for select
  to anon, authenticated
  using (published = true);

-- ---------------------------------------------------------------------------
-- rate_limits: hashed client keys for the contact form and admin sign-in.
-- IP addresses are never stored in the clear.
-- ---------------------------------------------------------------------------
create table if not exists public.rate_limits (
  id bigint generated always as identity primary key,
  bucket text not null check (bucket in ('contact', 'admin-fail')),
  key_hash text not null check (char_length(key_hash) = 64),
  created_at timestamptz not null default now()
);

create index if not exists rate_limits_lookup_idx
  on public.rate_limits (bucket, key_hash, created_at desc);

alter table public.rate_limits enable row level security;
revoke all on table public.rate_limits from anon, authenticated;

-- ---------------------------------------------------------------------------
-- Partner logos: public read, images only, 1MB. No storage policies are
-- granted to anon or authenticated, so only the service role (used inside
-- the server function) can upload, replace or delete.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('partner-logos', 'partner-logos', true, 1048576, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- ---------------------------------------------------------------------------
-- Retention: delete contact messages older than 12 months, and rate-limit
-- entries older than 2 days, every night at 03:15 UTC. Uses pg_cron when the
-- platform allows it. If it doesn't, the migration still succeeds and the
-- same statements can be run by hand (see docs/ADMIN.md).
-- ---------------------------------------------------------------------------
do $$
begin
  create extension if not exists pg_cron;
  perform cron.unschedule(jobid) from cron.job where jobname in ('wcpi-contact-retention', 'wcpi-rate-limit-cleanup');
  perform cron.schedule(
    'wcpi-contact-retention',
    '15 3 * * *',
    $job$delete from public.contact_messages where created_at < now() - interval '12 months'$job$
  );
  perform cron.schedule(
    'wcpi-rate-limit-cleanup',
    '20 3 * * *',
    $job$delete from public.rate_limits where created_at < now() - interval '2 days'$job$
  );
exception when others then
  raise notice 'pg_cron is not available (%). Run the retention SQL manually; see docs/ADMIN.md.', sqlerrm;
end
$$;
