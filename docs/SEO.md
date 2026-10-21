# Search, social previews and AI assistants

The site's official address is currently its published Lovable address,
**https://westminster-civic.lovable.app**, because the planned domain
`westminster-cpi.org` isn't registered yet (checked 21 October 2026). Canonical
addresses, the sitemap, robots.txt, the llms files and social previews all
follow `siteUrl` in `src/data/site.ts`. Once the domain is registered and
connected in Lovable, switch `siteUrl` back to `https://westminster-cpi.org`
and update the files its comment lists (section 1 below). Then register with
Google Search Console and Bing (the last sections of this file).

## What's been set up

**Every page has:**

- its own title, in the pattern "Page — WCPI Westminster youth research",
  short enough to fit search results (60 characters). Home's title is
  "Westminster Civic Participation Index — independent youth research";
- a short description of the page. Titles and descriptions are in
  `src/content/seo.ts`;
- a canonical address on the official address (`siteUrl`), so search engines
  treat that as the one true URL. This holds even if the site is also
  reachable on a Lovable address;
- a social preview card (Open Graph and Twitter/X) using `public/og.png`, a
  1200×630 image with the WCPI mark and name. To regenerate it, run
  `node scripts/generate-og.mjs`;
- structured data (JSON-LD) using only facts already on the site:
  - every page: a `WebPage` (or `AboutPage` / `ContactPage`) linked to the
    website and the project, with its last-updated date;
  - Home: the project, as a `ResearchProject`, with its contact email, area
    (City of Westminster) and the five dimensions it covers; and the website;
  - About: no person markup for the project lead. Her name and role show on
    the page, but student leads who may be under 18 are never marked up as a
    Person;
  - every other page: a breadcrumb trail.

  There is deliberately no Dataset, FAQ, Event, Review or rating markup. Add
  Dataset markup only once findings are published, and FAQ markup only for
  real questions and answers you've written.

**The whole site:**

- `lang="en-GB"`, British spelling throughout.
- A robots tag letting search engines show full snippets and large image
  previews.
- The `www.` variant of the official address permanently redirects (301) to
  the bare address, so search engines see one address (this matters once
  `www.westminster-cpi.org` is connected).
- `robots.txt` lets every search engine and AI crawler in (Googlebot, Bingbot,
  GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended, CCBot),
  keeps them out of `/admin`, and points to the sitemap.
- `sitemap.xml` lists the eight public pages. `/admin` is not listed.
- `site.webmanifest` gives browsers and phones the site's name, colours and
  icons.
- Pages that don't exist return a real "404 Not Found" and are marked
  noindex.
- `/admin` is marked "noindex, nofollow". No other page is.

**Being quoted correctly by AI assistants:**

- `/methodology` has a plain section, "What this index measures, and what it
  doesn't". It covers what WCPI measures, who, where, how, the current stage
  (no findings yet; data collection begins when the survey opens) and what it is not. It's
  written so an assistant can quote it directly.
- `llms.txt` is a short summary for AI tools, following the llmstxt.org
  format.
- `llms-full.txt` holds the key facts from every page in one plain-text file,
  so an assistant can answer from a single source.
- The most important line in both files is the current stage: it stops an
  assistant implying results exist. **Update both files when findings are
  published.**
- The non-affiliation statement appears as plain text in several places, so
  no one mistakes the site for an official council source:
  - on /about;
  - in the footer of every page;
  - in the Home description;
  - in the structured data;
  - in both llms files.

### A note on the Home description

Search engines usually show about 155-160 characters. The Home description is
the full non-affiliation statement (205 characters), because that statement
must appear in full. Google may cut it short in results; the social preview
uses a shorter description that still says the project is independent. If
you'd rather keep every description under 160, shorten the Home one in
`src/content/seo.ts`.

## Keeping it up to date

- **After changing page content**, update `lastUpdated` in
  `src/data/site.ts`, and the `<lastmod>` dates in `public/sitemap.xml` for
  the pages that changed.
- **When findings are published**, update:
  - the "current stage" lines in `public/llms.txt` and
    `public/llms-full.txt`;
  - the stage sentence in `src/content/methodology.ts`;
  - the Findings description in `src/content/seo.ts`.
- **If the address ever changes**, update `siteUrl` in `src/data/site.ts`,
  then find-and-replace the old address in `public/robots.txt`,
  `public/sitemap.xml`, `public/llms.txt` and `public/llms-full.txt`.

---

## What's left for you

### 1. Connect the domain in Lovable

Register `westminster-cpi.org` first. Then Lovable → project → **Settings →
Domains → Connect domain**. Add `westminster-cpi.org`, and
`www.westminster-cpi.org` too, which the site redirects to the bare domain.
Add the DNS records Lovable shows at your domain registrar, and wait for
Lovable to mark the domain as verified. Then set `siteUrl` in
`src/data/site.ts` to `https://westminster-cpi.org`, update the files its
comment lists, and publish.

Until then, Search Console can still be set up for the Lovable address: use a
**URL-prefix property** for `https://westminster-civic.lovable.app/` with the
HTML tag method below.

### 2. Google Search Console

Go to <https://search.google.com/search-console> and add a property. Choose
**one** of these:

- **Domain property (recommended).** Enter `westminster-cpi.org`. Google shows
  a TXT record: add it at your registrar, then click Verify. This covers
  www and non-www together. No code change needed.
- **URL-prefix property.** Enter `https://westminster-cpi.org/`, choose
  **HTML tag**, and copy only the code inside `content="…"`. Paste it into
  `src/data/site.ts`:

  ```ts
  verification: {
    google: "paste-the-code-here",
    bing: "",
  },
  ```

  Publish the site, then click Verify. The tag is added to every page
  automatically.

Then:

1. **Sitemaps** → submit `sitemap.xml`. The full address is
   `https://westminster-cpi.org/sitemap.xml`.
2. **URL inspection** → paste `https://westminster-cpi.org/` → **Request
   indexing**. Do the same for `/about` and `/survey`.
3. After a few days, check **Pages** (indexing) for errors.

### 3. Bing Webmaster Tools (optional, 2 minutes)

Go to <https://www.bing.com/webmasters> and sign in, then choose **Import
from Google Search Console**. This also feeds DuckDuckGo and ChatGPT search.
If you use Bing's HTML tag instead, paste its code into `verification.bing`.

---

## Where early visitors will come from

A brand-new site ranks slowly. For the first months, most visitors will arrive
through **links**, not search:

- partner organisations linking to the site from their own websites;
- school newsletters and bulletins that mention the survey;
- the Westminster Youth Council linking to the project;
- your outreach emails and any social posts.

Every one of those links also helps search engines trust the site sooner. When
someone agrees to partner, ask them to link to `westminster-cpi.org`, or to
`/survey` for schools.
