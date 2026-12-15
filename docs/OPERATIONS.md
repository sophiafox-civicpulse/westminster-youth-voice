# Production operations

This is the short launch and maintenance checklist for Civic Pulse website.

## Before launch

1. Turn on Lovable Cloud and apply every file in `supabase/migrations/` in filename order.
2. Add the server variables in **Vercel** (the live host; Settings → Environment Variables, then redeploy) and as Lovable Cloud secrets (the Lovable address): `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_PUBLISHABLE_KEY`, `ADMIN_PASSKEY` (a unique passphrase of at least 20 characters), `RESEND_API_KEY` (`RESEND_FROM` is optional; it defaults to noreply@civicpulse.org.uk). Then check `https://www.civicpulse.org.uk/healthz`: every `config` flag must be `true`.
3. Run `npm run check:env` in an environment containing the production variable names. It checks presence and minimum shape only; it never prints secret values.
4. Set the GitHub repository variable `PRODUCTION_URL` to the site's HTTPS origin, `https://www.civicpulse.org.uk`.
5. Run the **Production uptime and Lighthouse** workflow manually. It verifies every page, the 404 response, crawl files, security headers, health endpoint and performance budget.

## Backend acceptance test

Use test records and remove them when finished.

- Submit the contact form after waiting at least three seconds. Confirm the success message and that the message appears in `/admin`.
- Mark that message handled, export it, mark it new, then delete it.
- In the footer's **Get updates from Civic Pulse**, sign up a test address after waiting at least two seconds, with "I'm 18 or over" ticked. Confirm the success message and that the address appears in `/admin` → **Subscribers**. Sign up the same address again in capitals: the same message appears and it is still listed once. Try once without the tick: the form refuses. Copy all addresses, export the CSV, then remove the test address.
- Add an unpublished test partner. Upload a PNG, JPEG or WebP logo below 1MB, publish it and confirm it appears on `/partners`. Replace the logo, then delete the partner.
- Publish a test latest update and confirm it appears on Home. Unpublish it when finished.
- Try five incorrect admin passkeys from one connection and confirm the temporary lockout.
- Confirm the browser console has no errors and no secrets appear in page source or built client files.

## Monitoring

- `/healthz` is the public liveness endpoint. It returns HTTP 200 only when the application worker is serving requests and is excluded from indexing and caching.
- The scheduled GitHub workflow runs daily at 06:17 UTC when `PRODUCTION_URL` is configured. GitHub reports a failed run when a route, security header or Lighthouse budget regresses.
- Connect GitHub Actions failure notifications to the project owner's preferred email. Lovable/Cloudflare runtime logs contain structured request IDs for server failures; use the response `x-request-id` to find the matching entry.
- The Lighthouse budget is performance 85, accessibility 95, best practices 95, SEO 95, LCP 2.5 seconds and CLS 0.1.

## Database retention and backups

- Contact messages are retained for 12 months. Rate-limit records are retained for two days. The migration schedules both jobs with `pg_cron`; `/admin` also removes expired messages when the inbox loads.
- Email-update addresses are kept until the person unsubscribes; remove them in `/admin` → **Subscribers** as soon as someone asks.
- Once a month, verify the scheduled jobs ran and record the check date. If `pg_cron` is unavailable, run the fallback SQL in `docs/ADMIN.md`.
- Enable the backup or point-in-time recovery option offered by the production Supabase/Lovable plan. Record its retention window and the account owner in the private project register; do not commit account or recovery details here.
- Once per quarter, restore the latest backup into a temporary non-production project and confirm the application tables (`contact_messages`, `newsletter_subscribers`, `partners`, `site_updates`) can be read. A backup is not verified until a restore succeeds.
- Review the `partner-logos` bucket after any failed upload. New uploads are rolled back when the database update fails, and cleanup failures are logged, but an interrupted external storage operation may still require manual removal.

## Dependency and release safety

- Every push and pull request runs the frozen Bun install, dependency audit, lint, typecheck, local production smoke suite and Cloudflare build.
- Bun's 24-hour minimum release age remains enabled in `bunfig.toml` to reduce supply-chain risk.
- Review and merge dependency upgrades in small groups. Do not disable a failed audit without documenting the advisory and mitigation.
- Audit exception: CI runs `bun audit --ignore=GHSA-67mh-4wv8-2f99`. That moderate advisory affects only esbuild's development server, in versions up to 0.24.2. The affected copy, esbuild 0.18.20, is installed through `drizzle-kit` → `@esbuild-kit/esm-loader`, which drizzle-kit 0.31.11 still lists but never loads, and this site never runs esbuild's server. After any drizzle-kit upgrade, run plain `bun audit`; if it passes, remove the `--ignore` from `.github/workflows/ci.yml`.

## Incident basics

1. Confirm `/healthz`, then check the latest GitHub production-monitor run.
2. Find the failing request in hosting logs using `x-request-id`.
3. If contact/admin data is affected, disable the relevant UI or rotate `ADMIN_PASSKEY` while investigating.
4. Restore data only into a temporary project first. Promote it only after record counts and recent entries have been checked.
5. Record what happened, the time window, affected data, remediation and follow-up owner.
