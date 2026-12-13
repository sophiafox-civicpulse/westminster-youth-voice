# Search, social previews and AI assistants

The site's official address is **https://www.civicpulse.org.uk**, and
`civicpulse.org.uk` redirects to it. Canonical addresses, the sitemap,
robots.txt, the llms files and social previews all follow `siteUrl` in
`src/data/site.ts`. Keep www as the primary address wherever the domain is
connected: with a bare `siteUrl`, the site's own www redirect would loop with
the host's. Register the site with Google Search Console and Bing (the last
sections of this file).

## What's been set up

**Every page has:**

- its own title, in the pattern "Page — Civic Pulse",
  short enough to fit search results (60 characters). Home's title is
  "Civic Pulse — independent youth platform for Westminster";
- a short description of the page. Titles and descriptions are in
  `src/content/seo.ts`;
- a canonical address on the official address (`siteUrl`), so search engines
  treat that as the one true URL. This holds even if the site is also
  reachable on a Lovable address;
- a social preview card (Open Graph and Twitter/X) using `public/og.png`, a
  1200×630 image with Civic Pulse mark and name. To regenerate it, run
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
- `civicpulse.org.uk` redirects to `https://www.civicpulse.org.uk`, so search
  engines see one address. The host does this redirect; the site's own code
  only redirects www when `siteUrl` is a bare domain.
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

- `/methodology` has a plain section, "What Civic Pulse focuses on, and what it
  doesn't". It covers what Civic Pulse focuses on, who, where, how, the current stage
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

### 1. The domain

`civicpulse.org.uk` is registered with GoDaddy, which holds its DNS. The site
is served at `https://www.civicpulse.org.uk`. If the domain ever moves to
another host (for example Lovable → Settings → Domains → Connect domain), add
both `civicpulse.org.uk` and `www.civicpulse.org.uk`, make www the primary,
copy the DNS records that host shows, and keep the email records (MX and the
Microsoft TXT record) as they are.

### 2. Google Search Console

Go to <https://search.google.com/search-console> and add a property. Choose
**one** of these:

- **Domain property (recommended).** Enter `civicpulse.org.uk`. Google shows
  a TXT record: add it in GoDaddy's DNS, then click Verify. This covers
  www and non-www together. No code change needed.
- **URL-prefix property.** Enter `https://www.civicpulse.org.uk/`, choose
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
   `https://www.civicpulse.org.uk/sitemap.xml`.
2. **URL inspection** → paste `https://www.civicpulse.org.uk/` → **Request
   indexing**. Do the same for `/about` and `/get-involved`.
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
someone agrees to partner, ask them to link to `www.civicpulse.org.uk`, or
to `/get-involved` for schools.
