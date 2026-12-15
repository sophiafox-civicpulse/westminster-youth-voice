# Civic Pulse website: audit and handover

_Prepared 30 September 2026. Plain-language summary for Sophia Fox._

---

## 1. Audit findings

### Fixed

- **Privacy page now matches what the site actually does** (/privacy,
  `src/content/privacy.ts`). It now covers:
  - the contact form: what it collects, why, where it's stored, who can read
    it, the 12-month deletion, and how to ask for earlier deletion;
  - the short-lived, scrambled IP record used to block spam;
  - session storage, which the browser uses to remember your scroll position
    (it isn't a cookie and isn't sent anywhere);
  - partner logos, which load from the project's storage on Lovable Cloud once
    partners are listed.

  In local testing the only outside services contacted were Google Fonts. No
  cookies were set, and there was no analytics or tracking. See section 9 for
  what still needs checking on the live site.

- **The contact form tells under-18s to use the survey instead** (/contact).
- **The non-affiliation statement is in all five required places:** the footer
  of every page, /about, the Home page description for search engines, the
  structured data, and `llms.txt`.
- **Nothing says or implies official status.** The words "official",
  "endorsed", "commissioned", "in partnership with", "on behalf of" and "the
  council's" appear only inside the statements saying Civic Pulse is _not_ those
  things. This covers titles, descriptions, social previews, image text,
  structured data and `llms.txt`.
- **Both turnout figures are hidden.** Their switches are off, and the
  sentence around them reads naturally without them.
- **The partner-benefit promise is hidden.** Its switch is off.
- **No survey answers can be stored on this site.** There is no survey form,
  no table for answers and no way to submit one. The survey is a link to your
  Google Form.
- **There are no photos of people anywhere on the site.**
- **No placeholder text is visible anywhere.** Every page was checked for
  brackets, "TODO", "Lorem", "placeholder" and "PASTE".
- **Dependency security warnings are fixed.** Twelve warnings were resolved
  with minor updates to development tools. The audit now reports none.

### Needs your decision

1. **Turnout figures (/about).** Do you have published sources for "45%
   turnout in the highest-turnout ward during the 2026 local council
   elections" and "53% turnout in the 2024 General Election"? For the General
   Election figure, which constituency is it? Westminster is split across more
   than one.

   Until both are sourced, the paragraph opens: _"Despite Westminster operating
   as the heart of political activity in Britain, election turnout in the
   borough likely masks even lower engagement amongst the borough's youngest
   eligible (and near-eligible) voters."_

   Are you happy with that wording in the meantime?

2. **"The first ward-by-ward measure" (Home, your subheading).** Can you stand
   behind "the first"? If you can't be sure no one has done this before,
   consider "a ward-by-ward measure".
3. **"the Westminster Council" (/about, last sentence).** The council's formal
   name is "Westminster City Council". Should it say that?
4. **"diagnose where and why democratic disengagement occurs" (/about).** This
   assumes disengagement exists before any data is in. Keep it, or soften it
   to "whether, where and why"?
5. **Partner benefit.** Do you want to promise partners "early access to the
   ward-level findings for their area"? It stays hidden until you say yes.
6. **The three "Work with us" lines on Home.** These were drafted for you
   because the brief asked for one line each:
   - Schools and teachers: "Help us share the survey with students aged 16-18."
   - Youth organisations: "Share the survey with the young people you work
     with."
   - Councillors and council officers: "Talk to us about the project and how
     its findings could inform local policy."

   Are these what you're asking of each group?

7. **The Westminster Youth Council** is named on /partners and in the footer
   as a group you'd like to work with. It is named only as an invitation,
   never as a partner. Are you comfortable naming it before you've
   approached it?
8. **Brand marks.** The site uses the navy and orange recolour of your logo.
   Do you approve it?

### Blockers for school outreach

A school will ask these questions before sharing the survey. They are still
marked "Coming soon" on /methodology, and only you can answer them:

- **How long survey responses are kept.**
- **Who can see survey responses.**
- **How results will be reported**, for example the minimum group size and
  whether schools are ever named.
- **Limitations of Civic Pulse.**
- **How Civic Pulse works** (how answers become ward scores).
- **Your short bio** on /about, so schools know who is running this.
- **The survey itself**, set up as described in `docs/SURVEY-SETUP.md`: first
  half of the postcode only; no names, emails, schools or dates of birth;
  email collection off; "limit to one response" off.

A named contact already exists: you (as project lead) and
contact@civicpulse.org.uk.

---

## 2. What the site does

The menu (changed 9 December 2026, from Sophia's "Website changes Dec 2"):
About us · Programme (Engagement platform, Methodology, Impact) · Partners ·
Contact, plus a "Get involved" button. The old addresses /survey and /findings
redirect permanently to /get-involved and /impact (`src/server.ts`).

- **Home:** the hero ("Connecting young people with the people who make
  policy"), What we do (Listen, Connect, Act), What we focus on, and the
  "Work with us" cards.
- **About us:** your explanation, the core question, the five dimensions,
  who's behind it and the independence statement.
- **Engagement platform (/get-involved):** who it's for, what we want to hear
  about, how contributions are handled, and the link to the Google Form.
- **Methodology:** how Civic Pulse works, the four areas of the engagement
  platform, ethics and safeguarding, and what Civic Pulse focuses on.
- **Impact (/impact):** the 18 wards greyed out, with "Ward-level data is
  available to partners and decision-makers on request" and a link to Contact.
- **Partners:** who you want to work with; published partners appear here.
- **Contact:** your email address and a contact form for adults and
  organisations. Each message is saved to /admin and emailed to the inbox.
- **Privacy:** how the website handles data, including Resend.
- **Get updates from Civic Pulse (foot of every page):** an email sign-up for
  adults and organisations. People confirm they're 18 or over; under-18s are
  pointed to the engagement platform. New addresses are saved to /admin and
  added to the Resend mailing list.
- **/admin (private):** your inbox of contact messages, the email-updates
  list, the partner list and the Home "Latest update".

---

## 3. What you edit, and where

- **Words on any page:** one file per page in `src/content/` (`home.ts`,
  `about.ts`, `survey.ts`, `methodology.ts`, `findings.ts`, `partners.ts`,
  `contact.ts`, `privacy.ts`). Shared text such as the independence statement
  and your core question is in `shared.ts`, and the email-updates sign-up's
  wording is in `newsletter.ts`. Search titles and descriptions are in
  `seo.ts`. You can also ask Lovable to change them.
- **Survey link, email, project brief PDF, social links:** `src/data/site.ts`.
  Anything left empty shows as "Coming soon", or is hidden, until filled in.
- **Turning on the turnout figures,** once sourced: in
  `src/content/about.ts`, fill in `source.name` and `source.url`. For the
  General Election figure, also fill in `constituency`. Then set `show: true`.
  A figure never appears without its source.
- **Turning on the partner-benefit line,** once agreed: in
  `src/content/shared.ts`, set `partnerBenefit.show` to `true`. It then
  appears on Home and /partners.
- **Partners and the latest update:** at /admin (see `docs/ADMIN.md`).
- **Contact messages:** /admin → **Inbox**. Use **Mark as handled** after you
  reply, and **Export CSV** to download them.
- **Sending an update:** write it in Resend → **Broadcasts** and keep the
  unsubscribe link in the footer. People who unsubscribe are removed from
  /admin → **Subscribers** when you next open it. If someone asks you instead,
  click **Remove** there. Details in `docs/ADMIN.md`.

---

## 4. Publishing findings when data arrives

Full guide: `docs/FINDINGS-UPDATE.md`.

- **Where:** `src/data/findings.csv`.
- **Format:** one row per ward per dimension, with these columns in this
  order: `ward_id, dimension_id, score, n, period`. For example:
  `marylebone,efficacy,62.5,24,Spring 2027`. The score runs from 0 to 100, and
  `n` is how many people answered.
- **The 10-respondent minimum:** a ward with fewer than 10 respondents on a
  dimension shows "Not enough responses yet" instead of a score. Small numbers
  can mislead and can identify people.
- **Rows that are wrong are left out:** for example an unknown ward, or a
  score above 100. They are never shown as blanks.
- **What visitors then see:** the ward tiles fill with shades from pale to
  navy, with the score in each tile. On /impact, a row of five buttons lets
  visitors switch between dimensions.

---

## 5. The admin passkey

- To change it: edit **ADMIN_PASSKEY** in **Vercel → Settings → Environment
  Variables** (the live site), then **redeploy**. Change it in **Lovable →
  Cloud → Secrets** too, so the Lovable address matches. Use at least 20
  characters and keep it in a password manager.
- The old passkey stops working once the new deploy is live.
- **Never send the /admin address and the passkey in the same message.**

---

## 6. Hosting and the domain: civicpulse.org.uk

**Vercel hosts the live site.** Vercel builds every commit on `main` and
serves it at `https://www.civicpulse.org.uk`; `civicpulse.org.uk` redirects
to it. Lovable is where the site is edited, and its database (Lovable Cloud)
stores form entries. Lovable's own address,
`https://westminster-civic.lovable.app`, is a second copy that only changes
when someone presses Publish in Lovable.

Vercel needs these environment variables (**Settings → Environment
Variables**, Production), then a redeploy. Never paste a value into chat, a
prompt or a file in the repo.

| Variable                                                                       | What it is                                                    |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------- |
| `SUPABASE_URL`                                                                 | The Lovable Cloud database address                            |
| `SUPABASE_SECRET_KEY`                                                          | The database's secret key (`sb_secret_…`): forms save with it |
| `SUPABASE_PUBLISHABLE_KEY`                                                     | The database's public key                                     |
| `ADMIN_PASSKEY`                                                                | The /admin passkey (section 5)                                |
| `RESEND_API_KEY`, optional `RESEND_FROM`, `CONTACT_INBOX`, `RESEND_SEGMENT_ID` | Email (see "Email (Resend)")                                  |

To check them after a deploy, open `https://www.civicpulse.org.uk/healthz`:
`config` shows `true` or `false` for `database`, `adminPasskey` and `email`
(never the values). All three should be `true`.

The domain is registered with GoDaddy, which holds its DNS: an A record for
`@` and a CNAME for `www`, both pointing to Vercel. Leave those as they are. If you change DNS, keep the email records (MX and the
Microsoft TXT record) as they are, or contact@civicpulse.org.uk stops
receiving mail. The Lovable address's canonical tags point search engines to
www.civicpulse.org.uk. Keep www as the primary address: with a bare `siteUrl`,
the site's own www redirect would loop with the host's. Follow `docs/SEO.md` →
"What's left for you" to register with Google Search Console and Bing, and
submit the sitemap.

---

## 7. Accounts you own, and removing developer access

- **Lovable:** Project → **Settings → Collaborators** (or the workspace's
  **People** page). Remove the developer, and check you are the owner.
- **Vercel:** the project → **Settings → Members** (or the team's
  **Members** page). Remove the developer, and check you are the owner.
- **GitHub** (`sophiafox-civicpulse/westminster-youth-voice`): repository →
  **Settings → Collaborators and teams** → Remove. If the repo is in an
  organisation, also check **Organisation → People**.
- **Domain registrar:** in the registrar's account or user settings, remove
  any delegated users. Make sure the account email and payment method are
  yours.
- **Google (Form and Search Console):**
  - Form: open it → three dots → **Add collaborators**, and remove anyone who
    shouldn't edit.
  - Search Console: **Settings → Users and permissions** → remove.

  Keep the Google account's recovery details as your own.

- **Secrets:** after removing access, change `ADMIN_PASSKEY` in Vercel and
  Lovable Cloud (section 5).

---

## Email (Resend)

Contact messages are emailed to the inbox, and new sign-ups are added to the
Resend mailing list (`src/lib/email.server.ts`). Both happen after the entry is
saved, so if Resend is down or not set up, nothing is lost: it's all in /admin.

Set these in Vercel (the live site, then redeploy) and as secrets in
Lovable Cloud (the Lovable address). Never paste the key into chat, a prompt
or a file in the repo. The key needs full access: the site adds and reads
contacts as well as sending emails.

| Secret              | What it is                                                                                                             |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `RESEND_API_KEY`    | The API key from resend.com → API Keys (full access)                                                                   |
| `RESEND_FROM`       | Optional. The sender; defaults to `Civic Pulse <noreply@civicpulse.org.uk>`                                            |
| `CONTACT_INBOX`     | Optional. Where contact messages go: one address, or several separated by commas; defaults to the site's contact email |
| `RESEND_SEGMENT_ID` | Optional. The Resend segment new sign-ups are added to                                                                 |

The domain must be verified in Resend before any email can send:
Domains → add civicpulse.org.uk (region Ireland), then add the records it
shows at GoDaddy (a TXT for `resend._domainkey`, an MX and a TXT for `send`).
They don't touch the website or Microsoft 365 email records. Updates are sent
from Resend's Broadcasts page; keep the unsubscribe link in the footer.

---

## 8. Still outstanding

| Item                                                                                 | Who owes it           |
| ------------------------------------------------------------------------------------ | --------------------- |
| Survey link (Google Form, set up per `docs/SURVEY-SETUP.md`)                         | Sophia                |
| Five dimension descriptions                                                          | Sophia                |
| Short bio for /about                                                                 | Sophia                |
| Methodology: how Civic Pulse works                                                   | Sophia                |
| Methodology: data retention, who can access responses, how results are reported      | Sophia                |
| Methodology: limitations                                                             | Sophia                |
| Sources for both turnout figures (+ General Election constituency)                   | Sophia                |
| One-page project brief PDF (`briefUrl`)                                              | Sophia                |
| Written permission from any organisation before listing it as a partner              | Sophia / each partner |
| Decision on the partner-benefit line                                                 | Sophia                |
| Approval of the drafted "Work with us" lines and the logo recolour                   | Sophia                |
| Approval of the drafted email-updates wording (`src/content/newsletter.ts`)          | Sophia                |
| Add the Vercel variables (section 6), redeploy, then test both forms and /admin live | Sophia / Developer    |
| Resend account, domain verification (DNS), secrets in Vercel and Lovable Cloud       | Sophia / Developer    |
| Social links, if any                                                                 | Sophia                |
| Turn on Lovable Cloud, apply the migration, set `ADMIN_PASSKEY`                      | Sophia / developer    |
| Google Search Console for civicpulse.org.uk (Domain property, TXT record in GoDaddy) | Sophia / developer    |
| Live-site privacy check (see 9)                                                      | Developer             |

**Flagged items, all currently OFF:** the local-election turnout figure, the
General Election turnout figure, and the partner-benefit line.

---

## 9. What could not be verified

- **The live site (checked 13 Dec 2026).** On www.civicpulse.org.uk (Vercel)
  the site sets no cookies and loads no scripts other than its own and Google
  Fonts; the privacy page says so. The Lovable address adds Lovable's visit
  statistics and Cloudflare's bot check, which the privacy page also lists.

- **The database in real use.** On 13 Dec 2026 a test contact message and a
  test sign-up saved through the Lovable address. Still to check:
  - both forms on www.civicpulse.org.uk, once Vercel has its variables;
  - a contact message arriving in the inbox, once Resend is set up;
  - publishing a partner or update and seeing it appear;
  - logo uploads.

  The security rules were tested on a local copy of the database. Visitors
  can't read, change or delete messages, and only published partners and
  updates are visible.

- **The domain.** The site's address is now `https://www.civicpulse.org.uk`.
  Search engines list the Lovable address until they recrawl; the canonical
  tags and the sitemap move them over.
- **The nightly clean-up job.** Whether Lovable Cloud allows it (`pg_cron`) is
  unknown. If it doesn't, the inbox still deletes messages over 12 months old
  every time it opens, and `docs/ADMIN.md` has the SQL to run by hand.
