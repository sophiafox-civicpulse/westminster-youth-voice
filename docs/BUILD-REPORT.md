# WCPI build report: Prompts A and B

_30 September 2026. Technical report for the developer. The client-facing
handover is `docs/HANDOVER.md`._

**Git state.** Two commits were pushed to `main` before you asked me to stop
committing:

- `9992788` — brand assets and moodboard
- `d19271b` — Prompt A Phase 1, content

Everything else is **uncommitted** in the working tree: Prompt A Phase 2, all
of Prompt B, all of Prompt C. Suggested commit split:

1. `design: WCPI design system from client moodboard`
2. `feat: contact form, admin, findings data layer`
3. `seo: meta, structured data, llms.txt`
4. `audit: claims, privacy and safeguarding fixes`
5. `chore: final hardening pass`

**Live preview.** No URL was provided, and the Lovable preview returns 401.
All live-site checks were skipped (listed at the end). Every check below ran
against a local production build: the Node preset, with the same client
bundle.

---

# Prompt A: content and design

## A1. Screenshots

The Home and /about screenshots at 375 and 1440 were taken with headless
Chrome, and were sent alongside this report.

Full-page screenshots of all 10 routes at 320, 375, 768, 1024 and 1440 were
also checked. Across all of them:

- no horizontal scroll;
- no clipped or overflowing display type;
- the hero headline fits at 320.

## A2. "Coming soon" states

All use the one `ComingSoon` component (a dashed navy rule, a "COMING SOON"
label and one line), or a disabled dashed pill.

| Where                   | What                                                                                                                                            |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Home, /about, /findings | Each of the 5 dimension tiles shows a "COMING SOON" label, plus the line "Descriptions of each dimension are coming soon."                      |
| /about                  | Bio: "A short biography is coming soon."                                                                                                        |
| /about, /partners       | Project brief: "A one-page project brief will be available to download here." (/about only), plus a disabled **Project brief coming soon** pill |
| /survey (twice)         | Disabled **Survey opening soon** pill, plus "The survey link will be published here."                                                           |
| /methodology            | How the index is built · Data retention · Access to responses · Reporting results · Limitations                                                 |
| /findings, Home hero    | 18 hatched ward tiles with "—" ("no data yet"), legend "18 wards · Awaiting data"                                                               |
| /partners               | "Partners will be listed here." (until a partner is published in /admin)                                                                        |
| Footer                  | Social block hidden (`socialLinks` is empty)                                                                                                    |
| Home                    | "Latest update" hidden until published in /admin                                                                                                |

## A3. Flags and the About fallback

| Item                                                                                            | Flag                | Control                                                | State |
| ----------------------------------------------------------------------------------------------- | ------------------- | ------------------------------------------------------ | ----- |
| 45% turnout, highest-turnout ward, 2026 local elections                                         | `needsSource`       | `src/content/about.ts` → `localTurnout.show`           | OFF   |
| 53% turnout, 2024 General Election (also needs `constituency`)                                  | `needsSource`       | `src/content/about.ts` → `generalElectionTurnout.show` | OFF   |
| "Partners receive early access to the ward-level findings for their area." (Home and /partners) | `needsConfirmation` | `src/content/shared.ts` → `partnerBenefit.show`        | OFF   |

A sourced figure renders only when **all** of these are true:

- `show` is true;
- `source.name` is filled in;
- `source.url` is filled in;
- for the General Election figure, `constituency` is filled in.

It then renders with "(Source: …)" linked beside it.

**Fallback text** (both figures off) replaces her first two sentences with one:

> Despite Westminster operating as the heart of political activity in Britain,
> election turnout in the borough likely masks even lower engagement amongst
> the borough's youngest eligible (and near-eligible) voters.

When only one figure is on, the text reads "…, the borough saw [figure]. This
figure likely masks…". When both are on, it is her original text, with "in
[constituency]" added after the General Election figure. All four
combinations were tested.

## A4. Spelling fixes to her copy

- /about: "effacacy" → "efficacy"
- /survey: "engagment" → "engagement"

## A5. Analytics and cookies on the live preview

**Not checked:** there is no URL, and the preview requires sign-in.

On the local build:

- The only third-party hosts are `fonts.googleapis.com` and
  `fonts.gstatic.com`.
- No `Set-Cookie` headers, no cookies, no localStorage.
- One sessionStorage key, `tsr-scroll-restoration-v1_3`, which is TanStack
  Router's scroll restoration.

/privacy discloses all of this.

## A6. Tokens, fonts and contrast

**Tokens** (in `src/styles.css` as CSS variables, mapped into the Tailwind v4
`@theme`):

| Token       | Value     |
| ----------- | --------- |
| navy        | `#1B3A5C` |
| orange      | `#D9633B` |
| orange-deep | `#B24A26` |
| paper       | `#F7F5F0` |
| ink         | `#1A1A1A` |
| white       | `#FFFFFF` |
| navy-tint   | `#E8ECF0` |

Other design values:

- **Ward scale:** `#E8ECF0`, `#B5C0CB`, `#8293A6`, `#4E6681`, `#1B3A5C`. These
  are linear steps from navy-tint to navy.
- **Radius:** 0. Pills are the only rounded elements.
- **shadcn tokens:** remapped onto the brand tokens.

**Fonts** (Google Fonts, with preconnect and `display=swap`):

- Barlow Condensed 600 and 700
- Inter 400 and 600

No other weights are used; this was checked by grepping for font-weight
utilities.

**Colour pairs in use.** Text pairs are ≥ 4.5:1 unless marked as graphics.

| Pair                   | Ratio               | Where                                                                                                 |
| ---------------------- | ------------------- | ----------------------------------------------------------------------------------------------------- |
| ink on paper           | 15.97               | body text                                                                                             |
| navy on paper          | 10.67               | headings, labels, links, disabled pill, ward-grid legend                                              |
| orange-deep on paper   | 4.94                | section labels, "Coming soon" label, errors, 2px focus ring                                           |
| ink on white           | 17.40               | card text, form inputs                                                                                |
| navy on white          | 11.63               | card headings, admin, switcher                                                                        |
| orange-deep on white   | 5.38                | "Coming soon" in tiles, error box                                                                     |
| paper on navy          | 10.67               | hero, footer band 1, About question band, selected switcher option                                    |
| paper on ink           | 15.97               | primary pill, skip link                                                                               |
| ink on orange          | 4.81                | page-header titles and subtitles, the question band, footer band 2, mobile menu, focus ring on orange |
| navy on navy-tint      | 9.79                | empty ward tiles                                                                                      |
| ink on scale 0 / 1 / 2 | 14.66 / 9.42 / 5.53 | ward tiles with data                                                                                  |
| paper on scale 3 / 4   | 5.44 / 10.67        | ward tiles with data (the two darkest steps)                                                          |
| orange on paper        | 3.32                | **graphics only:** section rules, active-nav underline, tile hover border, form intro rule            |
| orange on navy         | 3.21                | **graphics only:** hero rule, focus ring on navy fields                                               |

Two pairs are never used: `#D9633B` as text, and white text on `#D9633B`.

## A7. Moodboard: followed and departed

**Followed:**

- **01 (hero):**
  - condensed uppercase headline on a flat colour block (navy, not yellow);
  - a modular hero grid, with the 18 ward tiles in the tile positions;
  - a thin monoline icon standing where a tile would be (a hand-drawn
    location pin instead of the globe);
  - an ink pill with a ↗ arrow;
  - a slim header: mark, 1px divider, WCPI, full name in small tracked type;
  - plain tracked nav, and an ink pill on the right.
- **02/07 (menus):** a full-screen orange panel sliding in from the right, big
  ink Barlow Condensed items with thin arrows, and a thin X.
- **04 (page header):** a flat orange wedge with a strong diagonal over a
  field, with the title and subtitle inside the wedge.
- **05 (footer):** stacked full-width bands (navy "Get in touch" with a large
  line envelope, then orange "Work with us"), with tracked labels.
- **06 (forms):** a single column of square, 1px-bordered fields with one
  solid submit.
- **03 (labels):** tracked uppercase labels.

**Departed, and why:**

- **No photography anywhere.** The page header's non-wedge area is a faint
  ward-grid hatch. `PageHeader` accepts an `image` prop for a consented photo
  later.
- **Palette:** navy, orange and paper instead of protest yellow and red, or
  YWF's amber and slate. Titles are ink condensed uppercase, not light
  white-on-amber sentence case. Nothing reuses YWF's logo style, taglines or
  layout wholesale.
- **Forms:** labels are always visible, not the placeholder-only labels in 06. The form is left-aligned on desktop and the submit button is a pill, not
  a square full-width button (spec).
- **Footer:** left-aligned on desktop (centred in 05). No phone number, and no
  social band until links exist.
- **Ward names use Barlow Condensed 600,** tracked and uppercase, not Inter.
  "KNIGHTSBRIDGE AND BELGRAVIA" must fit 3 columns at 320px.
- **Hero headline is about 113px at 1440,** not ~120. The navy block is 7/12
  wide, and the spec also asks for 2-3 words per line. It sets as
  MAPPING YOUTH / ENGAGEMENT / ACROSS 18 WARDS.
- **Page-header wedge is 78% wide under 640px** (spec 70%). This lets titles
  such as METHODOLOGY fit at 320px. It is 70% from 640px and 55% from 768px.
- **About's "The question" band is navy, not orange.** This keeps to one
  orange block per screen height, because the page-header wedge is already
  orange.
- **Hero animation:** the label and headline animate only on client-side
  navigation to Home. On first load they are painted by the server and must
  not blink out at hydration. The ward-tile "fill" cascade does play on first
  load, but only the fill animates; names stay visible.
- **Empty ward tiles aren't keyboard-focusable,** which avoids 18 empty tab
  stops. Tiles become focusable, with the 2px orange border, once they carry
  a score.
- **Focus ring on dark fields:** on navy it uses orange (3.21:1), and on
  orange it uses ink. orange-deep on navy is only 2.16:1.

## A8. Other notes

- **Content additions I wrote** as functional labels or empty-state lines:
  - section headings "Five dimensions", "Four sections", "Ward by ward",
    "Schools, youth organisations and councillors";
  - the "Independence" label;
  - the four survey-section summaries (taken from her intro's wording);
  - the three "Work with us" lines (flagged for her approval in
    `HANDOVER.md`);
  - page subtitles for /about, /survey and /findings (all from existing
    copy).
- **Her core question** is rendered as "Does living at the heart of political
  activity in the UK actually translate into a voice for young residents?"
  This is her framing, turned into a question.
- **Favicon:** `public/favicon.ico` was regenerated from `favicon-32.png`,
  because the template's .ico was the Lovable icon.
- **OG generator:** `scripts/generate-og.mjs` uses local Chrome and needs no
  new dependency.
- **Local line endings:** `core.autocrlf` was set to `input` for this clone,
  because Windows CRLF checkouts made Prettier/ESLint fail on the untouched
  template.
- **Lint:** 0 errors. 6 warnings remain, all
  `react-refresh/only-export-components` in the stock shadcn files under
  `src/components/ui/`.

## A9. Could not verify

- The live preview (analytics and cookies it may inject).
- Real devices. Checks used headless Chrome only: emulated widths, keyboard,
  reduced motion and JS off.

---

# Prompt B: functionality and SEO

## B1. Server mechanism

**TanStack Start server functions** (`createServerFn`), because the repo has
no `supabase/functions/` and no Lovable Cloud client yet.

- **Database:** accessed via `@supabase/supabase-js`. This is the one new
  dependency, added because there was no DB client and Lovable Cloud is
  Supabase.
- **Server-only files:** the clients live in `src/lib/supabase.server.ts` and
  `src/lib/security.server.ts`. Both are marked
  `@tanstack/react-start/server-only`.
- **Environment variables:**
  - `SUPABASE_URL`
  - `SUPABASE_SERVICE_ROLE_KEY`, used only inside admin and contact server
    functions
  - `SUPABASE_PUBLISHABLE_KEY` (or `SUPABASE_ANON_KEY`), used for public reads
    so RLS applies
- **Browser access:** the browser never talks to Supabase directly, and the
  Supabase client isn't in the client bundle at all.
- **Without the database:** until Lovable Cloud is on, public pages work,
  /partners shows its empty state, the contact form returns a 503 with the
  email fallback, and /admin can't sign in.
- **Naming conflict risk:** if Lovable generates its own
  `src/integrations/supabase/*` when Cloud is enabled, there's no clash.

## B2. Migration SQL (apply in Lovable Cloud)

File: `supabase/migrations/20260930120000_contact_admin_partners.sql`

```sql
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
```

**Retention.** This is implemented as a `pg_cron` job, scheduled nightly by
the migration if the platform allows it. If `pg_cron` isn't allowed, the
migration still succeeds and logs a notice. The inbox also purges messages
over 12 months old each time it loads, and `docs/ADMIN.md` documents the
manual SQL.

## B3. Secret to set

**`ADMIN_PASSKEY`** goes in Lovable → Cloud → Secrets. Use a long random
passphrase; no value is included here.

To change it later, edit the secret. The old value stops working immediately,
and any open admin session is signed out on its next action.

## B4. Security checks: results

**RLS as anonymous and authenticated clients.** The migration was applied to
PGlite (in-memory Postgres), with Supabase's `anon`, `authenticated` and
`service_role` roles and default table grants recreated:

```
FAIL  anon SELECT contact_messages: permission denied for table contact_messages
FAIL  anon UPDATE contact_messages: permission denied for table contact_messages
FAIL  anon DELETE contact_messages: permission denied for table contact_messages
FAIL  anon INSERT contact_messages: permission denied for table contact_messages
OK    anon SELECT partners: [{"name":"Published Org"}]      <- "Hidden Org" not returned
FAIL  anon UPDATE / INSERT / DELETE partners: permission denied for table partners
OK    anon SELECT site_updates (unpublished): []
FAIL  anon UPDATE site_updates: permission denied for table site_updates
FAIL  anon SELECT / INSERT rate_limits: permission denied for table rate_limits
      (authenticated: identical results for every statement)
OK    service_role SELECT contact_messages: [{"count":1}]
OK    anon SELECT site_updates after publishing: [{"body":"Hidden update"}]
FAIL  9-character message: violates check constraint "contact_messages_message_check"
OK    bucket: {"id":"partner-logos","public":true,"file_size_limit":1048576,
               "allowed_mime_types":["image/png","image/jpeg","image/webp"]}
```

**Contact form** (headless Chrome against the production build):

```
TOO FAST (<3 s)  -> HTTP 400 | "That was quicker than we expected. Please wait a few seconds and send it again." | name + email kept
HONEYPOT filled  -> rejected | "Something went wrong on our side." + info@westminster-cpi.org
INVALID fields   -> first invalid field focused; error linked via aria-describedby; role=alert summary
VALID, no DB     -> HTTP 503 | error + info@westminster-cpi.org shown | message text kept
```

The contact form also has a per-IP limit of 5 submissions an hour, stored in
`rate_limits` as an HMAC-salted hash. That limit wasn't exercised end to end,
because it needs the DB. It shares its code with the admin limiter below,
which was tested.

**/admin with a wrong passkey** (`ADMIN_PASSKEY` set to a local test value):

```
#1 401 after 1102 ms   #2 401 after 1039 ms   #3 401 after 1044 ms
#4 401 after 1045 ms   #5 401 after 1040 ms   #6 429 after 1040 ms
   ("Too many wrong attempts. Please wait 15 minutes and try again.")
After failures: localStorage 0 keys, cookies none, sessionStorage = router scroll key only
<meta name="robots" content="noindex, nofollow">
```

**Secrets in the client bundle:**

```
$ grep -rIl -E "ADMIN_PASSKEY|SERVICE_ROLE|service_role|SUPABASE_URL|supabase\.co|createClient" .output/public
(no output, exit 1)
$ grep -rIl "<local test passkey value>" .output/public .output/server
(no output, exit 1)
```

The names `ADMIN_PASSKEY` and `SUPABASE_*` appear only in `.output/server/`.

**Other checks:**

- **Publishing a partner and an update in /admin:** not verifiable without
  Lovable Cloud. RLS shows an anonymous client sees only published rows.
- **Findings loader** (temporary CSV, since removed; `src/data/findings.csv`
  is back to its header):
  - tiles shaded 12 → step 0, 35 → 1, 55 → 2, 72 → 3 (paper text), 95 → 4
    (paper text);
  - Marylebone with n=4 showed "Not enough responses yet";
  - `not-a-ward` and a score of 150 were dropped and logged;
  - no "NaN" anywhere;
  - the switcher appeared, with dimensions that have no data disabled; Arrow
    keys changed the selection and the URL (`?dimension=efficacy`); deep
    links worked.
- **Keyboard and accessibility:**
  - every field has a visible `<label>`;
  - errors are announced (`role=alert`) and linked;
  - mobile menu: open → focus on Close → Tab cycles inside → Escape →
    focus returns to Menu;
  - the skip link moves focus to `<main>`.

## B5. Titles and meta descriptions

| Route        | Title                                                              | Description (chars)                                                                                                                                                                                                                                  |
| ------------ | ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| /            | Westminster Civic Participation Index — independent youth research | The full non-affiliation statement (205, over 160 on purpose; see below). Social card: "Independent research on how 16-18 year olds across Westminster's 18 wards engage with local democracy. Not affiliated with the council or Parliament." (150) |
| /about       | About the project — Westminster Civic Participation Index          | An independent research project measuring how 16-18 year olds across Westminster's 18 wards engage with local democracy, and who is behind it. (142)                                                                                                 |
| /survey      | Take the survey — Westminster Civic Participation Index            | A five-minute anonymous survey for 16-18 year olds who live in Westminster, about local politics, taking action, your voice and getting involved. (145)                                                                                              |
| /methodology | Methodology — Westminster Civic Participation Index                | How the index is built, the four survey sections, ethics and safeguarding, and what the index does and doesn't measure. (119)                                                                                                                        |
| /findings    | Findings — Westminster Civic Participation Index                   | Ward-level findings for Westminster's 18 wards will be published here once enough survey responses have been collected. Data collection is under way. (149)                                                                                          |
| /partners    | Partners — Westminster Civic Participation Index                   | How schools, youth organisations, councillors, council officers and the Westminster Youth Council can work with the index. (122)                                                                                                                     |
| /contact     | Contact — Westminster Civic Participation Index                    | Contact the Westminster Civic Participation Index: for councillors, council officers, schools, youth organisations and the press. (129)                                                                                                              |
| /privacy     | Privacy — Westminster Civic Participation Index                    | How this website handles data: survey responses, the contact form, cookies, and the services the site relies on. (112)                                                                                                                               |
| /admin       | Admin — Westminster Civic Participation Index                      | (none), `noindex, nofollow`                                                                                                                                                                                                                          |

**Conflict to resolve:** Prompt B asks for every description under 160
characters, and also for the non-affiliation sentence in the Home
description. Prompt C asks for that statement "in full" there, and it is 205
characters on its own. I kept it in full and gave the social card a shorter
description. To change this, edit `src/content/seo.ts`.

**Other head details:**

- Each route has a canonical built from `siteUrl`, plus og and twitter tags
  using `/og.png` (1200×630, with alt text).
- `<html lang="en-GB">`.
- Each page has exactly one H1, with no skipped heading levels in `<main>`.

## B6. JSON-LD per route

- **/**: `ResearchProject` and `WebSite`:

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ResearchProject",
      "@id": "https://westminster-cpi.org/#project",
      "name": "Westminster Civic Participation Index",
      "alternateName": "WCPI",
      "url": "https://westminster-cpi.org/",
      "logo": "https://westminster-cpi.org/brand/wcpi-mark-512.png",
      "email": "info@westminster-cpi.org",
      "areaServed": "City of Westminster, London",
      "description": "Independent research measuring how 16-18 year olds across Westminster's 18 wards engage with local democracy. The Westminster Civic Participation Index is an independent research project. It is not affiliated with, endorsed by, or commissioned by Westminster City Council, the UK Parliament, or any government body."
    },
    {
      "@type": "WebSite",
      "@id": "https://westminster-cpi.org/#website",
      "name": "Westminster Civic Participation Index",
      "alternateName": "WCPI",
      "url": "https://westminster-cpi.org/",
      "inLanguage": "en-GB",
      "publisher": {
        "@id": "https://westminster-cpi.org/#project"
      }
    }
  ]
}
```

- **/about**: `BreadcrumbList` (Home → About the project), plus
  `{"@type": "Person", "name": "Sophia Fox", "jobTitle": "Project lead"}`.
- **/survey, /methodology, /findings, /partners, /contact, /privacy**:
  `BreadcrumbList` (Home → page).
- There is no Dataset, FAQPage, Event, Review or rating markup.

**Validation:** all blocks parse, and I checked types and properties by hand
against schema.org. `ResearchProject` is an Organization subtype, so `logo`,
`email` and `areaServed` are valid on it.

I did **not** run validator.schema.org or Google's Rich Results Test, because
that means submitting to an external site. Please paste the Home JSON there
once the site is live. If a validator objects to `ResearchProject`, change
`"@type"` to `"Organization"` in `src/lib/seo.ts`.

## B7. No-JavaScript fetch (raw server HTML)

**/**

- TITLE: Westminster Civic Participation Index — independent youth research
- H1: Westminster Civic Participation Index: mapping youth engagement across 18
  wards.
- FIRST PARAGRAPH: "The Westminster Civic Participation Index (WCPI) is
  building the first ward-by-ward measure of how young people aged 16-18
  experience local democracy. Across the borough, we aim to help schools,
  youth organisations, and the council understand where youth engagement is
  operating effectively, and where more support is needed." The 18-ward list
  precedes it in the source order.
- NON-AFFILIATION: in the meta description ✔ and the footer ✔

**/about**

- TITLE: About the project — Westminster Civic Participation Index
- H1: About the project
- FIRST PARAGRAPH: "Despite Westminster operating as the heart of political
  activity in Britain, election turnout in the borough likely masks even lower
  engagement amongst the borough's youngest eligible (and near-eligible)
  voters. The WCPI is an independent research project measuring political
  knowledge, participation, efficacy, institutional trust, and access to
  opportunity amongst 16-18 year olds across Westminster's 18 wards. The
  project aims to diagnose where and why democratic disengagement occurs, and
  to turn those findings into concrete policy recommendations for the
  Westminster Council."
- NON-AFFILIATION: in the page body (Independence section) ✔ and the footer ✔

**/methodology**

- TITLE: Methodology — Westminster Civic Participation Index
- H1: Methodology
- FIRST PARAGRAPH: "Details of how survey answers become ward scores are coming
  soon." The "What this index measures, and what it doesn't" block is present
  in full.
- NON-AFFILIATION: in the scope block ✔ and the footer ✔

**/survey**

- TITLE: Take the survey — Westminster Civic Participation Index
- H1: Take the survey
- FIRST PARAGRAPH: "This survey takes around 5 minutes and is aimed at helping
  us understand what youth engagement looks like, practically, in Westminster.
  It will ask about your knowledge of local politics, your past engagement in
  civic activity, how much influence you feel you have, and whether you have
  had the chance to get involved. The answers are anonymous and you will be
  able to stop at any time."
- NON-AFFILIATION: in the footer ✔

**With JS disabled in Chrome:** 0 text elements hidden (opacity 0 or
visibility hidden) inside `<main>` on all 8 public routes.

**Crawl files and status codes:**

- `/robots.txt` and `/llms.txt` → 200 `text/plain; charset=utf-8`
- `/sitemap.xml` → 200 `application/xml`, and all 8 URLs in it return 200
- `/nope` → **404**

## B8. docs/ files created

- `docs/SURVEY-SETUP.md`
- `docs/FINDINGS-UPDATE.md`
- `docs/ADMIN.md`
- `docs/SEO.md`
- `docs/HANDOVER.md` (the Prompt C report)
- this file
- `docs/ASSETS.md` (the asset README, committed with the assets)

## B9. Not verified, or left undone

- **Live preview checks (all skipped):**
  - analytics and cookies injected by the platform;
  - live content types and headers;
  - live 404 status;
  - live sitemap URLs.
- **End-to-end with a real database:**
  - a contact row landing;
  - publish and unpublish of a partner or update;
  - logo upload to Storage;
  - the DB-backed contact rate limit;
  - `pg_cron` availability.
- **`siteUrl`** is now the final domain, `https://westminster-cpi.org`. The
  domain isn't connected yet, so live canonical, sitemap and redirect checks
  wait on DNS.
- **JSON-LD:** not run through an external validator.
- **Lighthouse (mobile, local production build):**

  | Page   | Performance | Accessibility | Best Practices | SEO |
  | ------ | ----------- | ------------- | -------------- | --- |
  | Home   | 76          | 100           | 100            | 100 |
  | /about | 77          | 100           | 100            | 100 |

  Performance is held back locally by no gzip/brotli on the local Node server
  and the render-blocking Google Fonts CSS. The host will compress; consider
  self-hosting the two fonts if performance matters.

- **Out of scope, not built:**
  - payments;
  - visitor accounts;
  - survey storage;
  - sending email;
  - newsletter;
  - cookie banner (none needed: no cookies are set).

---

# Prompt C: hardening results (summary)

The audit itself is in `docs/HANDOVER.md`.

- **Build, type check and lint:**
  - `vite build` ✔
  - `tsc --noEmit` ✔
  - `eslint .`: 0 errors, and the 6 pre-existing shadcn warnings
- **Console:** no errors or warnings on any route in dev or the production
  build. The only console line is the expected 404 on `/nope`.
- **Layout:** at 320, 375, 768, 1024 and 1440 on all routes, there is no
  horizontal scroll, no overflowing display type, and every interactive
  element is at least 44px. The exceptions are the off-screen honeypot input
  and inline text links.
- **Keyboard:** checked for the mobile menu, the dimension switcher, the
  contact form, /admin sign-in and the skip link. There are no focus traps
  outside the open menu.
- **Screen readers:**
  - landmarks: header, nav, main, footer;
  - one H1 per page, with no skipped levels;
  - WardGrid reads as a list, for example "Marylebone: no data yet".
- **Reduced motion:** `motion-ready` is never added and no animations run.
- **JS off:** all content is visible.
- **Images:** width and height set; decorative images have `alt=""`; below
  the fold they use `loading="lazy"`; marks are SVG.
- **Secrets:**
  - none in the working tree, the git history (`git log -p --all`) or the
    client bundle;
  - no `.env` files exist.
- **Dependencies:** `bun audit` found 10 high and 2 moderate issues, all in
  build-time tools (`brace-expansion`, `js-yaml`, `nanoid`, via eslint, vite,
  postcss and `@tanstack/start-plugin-core`), and 0 critical. They were fixed
  with in-range patch upgrades (lockfile only). Now: "No vulnerabilities
  found".
- **Config:** these values in `src/data/site.ts` are still empty:
  - `surveyUrl`
  - `briefUrl`
  - `socialLinks`

  All render deliberate empty states. `siteUrl` is the real domain,
  `https://westminster-cpi.org`. Search engine verification codes
  (`verification.google` and `verification.bing`) are empty until Search
  Console is set up.

---

# Later additions

## Final domain and SEO/GEO

- **Domain:** `siteUrl` is `https://westminster-cpi.org`. `robots.txt`,
  `sitemap.xml` and `llms.txt` use it.
- **New files:**
  - `public/llms-full.txt`: every page's key facts in one plain-text file;
  - `public/site.webmanifest`, linked in the head.
- **Redirect:** `www.westminster-cpi.org` redirects to the apex with a 301
  (in `src/server.ts`). Tested locally: `Host: www.westminster-cpi.org` on
  `/about` returns 301 to `https://westminster-cpi.org/about`.
- **Structured data:** every page now has a `WebPage` node (`AboutPage` on
  /about, `ContactPage` on /contact). Each has `isPartOf` → WebSite,
  `about` → project, `dateModified` and `primaryImageOfPage`.
  `ResearchProject` gained `contactPoint`, `knowsAbout` (the five dimensions)
  and an `ImageObject` logo.
- **Robots meta:**
  - site-wide default: `index, follow, max-snippet:-1, max-image-preview:large`;
  - `/admin` is still only `noindex, nofollow`;
  - the 404 page adds `noindex`.
- **Verification slots:** `site.verification.google` and
  `site.verification.bing` emit the Search Console and Bing meta tags when
  filled in.

## Motion pass

- **Easing:** one soft curve (`--ease-out-soft`) for entrances and a quick one
  for exits.
- **Menu:** now a side sheet from 640px, with a dimmed scrim. The panel slides
  in, links stagger in 45ms apart, the top rule draws in, the close icon
  rotates into place, and the arrows nudge on hover. Closing is faster.
- **Header:**
  - nav underlines draw in from the left;
  - the current page keeps an orange rule;
  - the menu button's lines stagger on hover.
- **Cards:** interactive cards (Work with us, dimension tiles on Home, linked
  partners) draw an orange top rule and lift their icon on hover and focus.
- **Pills:** a small press effect (scale 0.98). Text-link arrows nudge on
  hover.
- **Page changes (client-side only):** the header wedge sweeps in, then the
  title and subtitle rise.
- **Other transitions:**
  - ward tiles fade between colours when the dimension changes;
  - form errors and the success message slide in;
  - admin sections cross-fade;
  - "Coming soon" blocks and footer bands rise in on scroll.
- **Re-checked:**
  - keyboard: menu focus lands on Close, Tab is trapped, and Escape returns
    focus to the menu button;
  - with JS off, nothing is hidden;
  - with reduced motion, no animations run.
