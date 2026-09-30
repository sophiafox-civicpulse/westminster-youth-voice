# Search, social previews and AI assistants

## What's been set up

**Every page has:**

- its own title, in the pattern "Page — Westminster Civic Participation
  Index". Home's title is "Westminster Civic Participation Index —
  independent youth research";
- a short description of what's on the page (titles and descriptions are in
  `src/content/seo.ts`);
- a canonical address, so search engines know the one true URL for the page;
- a social preview card (Open Graph and Twitter/X) using `public/og.png`, a
  1200×630 image with the WCPI mark and name. To regenerate it, run
  `node scripts/generate-og.mjs`;
- structured data (JSON-LD) that describes the project to search engines,
  using only facts already on the site:
  - Home: the project (as a `ResearchProject`) and the website;
  - About: Sophia Fox, as "Project lead" (name and role only);
  - every other page: a breadcrumb trail.

  There is deliberately no Dataset, FAQ, Event, Review or rating markup. Add
  Dataset markup only once findings are published, and FAQ markup only for
  real questions and answers you've written.

**The whole site:**

- `lang="en-GB"`, British spelling throughout.
- `robots.txt` lets every search engine and AI crawler in (Googlebot,
  Bingbot, GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended,
  CCBot), keeps them out of `/admin`, and points to the sitemap.
- `sitemap.xml` lists the eight public pages. `/admin` is not listed.
- Pages that don't exist return a real "404 Not Found".
- `/admin` is marked "noindex, nofollow". No other page is.

**Being quoted correctly by AI assistants:**

- `/methodology` has a plain section, "What this index measures, and what it
  doesn't". It says what WCPI measures, who, where, how, the current stage
  (data collection under way, no findings yet) and what it is not. It's
  written so an assistant can quote it directly.
- `llms.txt` is a short plain-text summary for AI tools. Its most important
  line is the current stage: it stops an assistant implying results exist.
  **Update it when findings are published.**
- The non-affiliation statement appears as plain text on /about, in the
  footer of every page, in the Home description, in the structured data and
  in `llms.txt`, so no one mistakes the site for an official council source.

### A note on the Home description

Search engines usually show about 155-160 characters. The Home description is
the full non-affiliation statement (205 characters), because that statement
must appear in full. Google may cut it short in results; the social preview
uses a shorter description that still says the project is independent and
not affiliated. If you'd rather keep every description under 160, shorten the
Home one in `src/content/seo.ts`.

## When westminster-cpi.org is connected

1. **Change the address in four places.** In `src/data/site.ts`, set:

   ```ts
   siteUrl: "https://westminster-cpi.org",
   ```

   Then replace the old address with the new one in these three files (a
   find-and-replace of `https://westminster-youth-voice.lovable.app`):
   - `public/robots.txt` (the Sitemap line)
   - `public/sitemap.xml`
   - `public/llms.txt`

   Canonicals, social cards and structured data all follow `siteUrl`
   automatically.

2. **Google Search Console** (<https://search.google.com/search-console>):
   add the property `westminster-cpi.org` using the **Domain** option and
   verify it with the DNS record Google gives you. If you use the "HTML file"
   method instead, the file (named like `google1234abcd.html`) goes in
   `public/` and must never be deleted or moved.
3. **Bing Webmaster Tools** (<https://www.bing.com/webmasters>): sign in and
   choose "Import from Google Search Console". That is the quickest route.
4. **Submit the sitemap** in both: `https://westminster-cpi.org/sitemap.xml`.
5. After a few days, check the Pages/Indexing reports for errors.

## Where early visitors will come from

A brand-new site ranks slowly. For the first months, most visitors will arrive
through **links**, not search:

- partner organisations linking to the site from their own websites;
- school newsletters and bulletins that mention the survey;
- the Westminster Youth Council linking to the project;
- your outreach emails and any social posts.

Every one of those links also helps search engines trust the site sooner. When
someone agrees to partner, ask them to link to `westminster-cpi.org` (or
`/survey` for schools).
