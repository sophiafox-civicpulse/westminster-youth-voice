-- WCPI: email updates (the "Project updates" sign-up at the foot of every page).
--
-- Access model (the same as contact_messages)
--   * The browser never talks to this table. Sign-ups go through the
--     subscribeToUpdates server function, and /admin lists, exports and
--     removes them through admin server functions. Both use the service role
--     key on the server only.
--   * anon and authenticated get NO access to newsletter_subscribers: no
--     SELECT, INSERT, UPDATE or DELETE.
--   * The list is for adults and organisations. Every row records that the
--     person confirmed they are 18 or over; under-18s are pointed to the
--     Findings page instead, so no minor's address is kept here.
--   * Addresses are kept until the person unsubscribes (removed in /admin).
--   * Signing up is not linked to the survey in any way.

-- ---------------------------------------------------------------------------
-- newsletter_subscribers
-- ---------------------------------------------------------------------------
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  email text not null check (char_length(email) between 3 and 254 and position('@' in email) > 1),
  confirmed_adult boolean not null check (confirmed_adult)
);

-- One row per address, whatever its capitals.
create unique index if not exists newsletter_subscribers_email_key
  on public.newsletter_subscribers (lower(email));

create index if not exists newsletter_subscribers_created_at_idx
  on public.newsletter_subscribers (created_at desc);

alter table public.newsletter_subscribers enable row level security;
revoke all on table public.newsletter_subscribers from anon, authenticated;
-- No policies are created for anon or authenticated, so RLS denies them
-- everything even if a grant is added back by mistake.

-- ---------------------------------------------------------------------------
-- The table's own brake, whatever path a row arrives by: at most 100 new
-- sign-ups an hour in all. The server function already limits each
-- connection; this only stops a flood from many connections at once. The
-- server reads the message 'newsletter_rate_limited' and asks the visitor to
-- try again later.
-- ---------------------------------------------------------------------------
create or replace function public.newsletter_subscribers_brake()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  -- Simultaneous sign-ups queue here, so a burst can't slip past the count.
  perform pg_advisory_xact_lock(hashtext('newsletter_subscribers_brake'));
  if (select count(*) from public.newsletter_subscribers
       where created_at > now() - interval '1 hour') >= 100 then
    raise exception 'newsletter_rate_limited';
  end if;
  return new;
end;
$$;

revoke all on function public.newsletter_subscribers_brake() from public, anon, authenticated;

drop trigger if exists newsletter_subscribers_brake on public.newsletter_subscribers;
create trigger newsletter_subscribers_brake
  before insert on public.newsletter_subscribers
  for each row execute function public.newsletter_subscribers_brake();

-- ---------------------------------------------------------------------------
-- rate_limits: allow the 'newsletter' bucket (sign-ups per connection).
-- The old check is found by its definition rather than by name.
-- ---------------------------------------------------------------------------
do $$
declare
  c record;
begin
  for c in
    select conname from pg_constraint
     where conrelid = 'public.rate_limits'::regclass
       and contype = 'c'
       and pg_get_constraintdef(oid) like '%bucket%'
  loop
    execute format('alter table public.rate_limits drop constraint %I', c.conname);
  end loop;
end
$$;

alter table public.rate_limits
  add constraint rate_limits_bucket_check
  check (bucket in ('contact', 'admin-fail', 'newsletter'));

-- Rate-limit entries for every bucket are already deleted after two days by
-- the 'wcpi-rate-limit-cleanup' job from the first migration.
