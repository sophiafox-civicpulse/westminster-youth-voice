# /admin: contact messages, subscribers, partners and the latest update

`/admin` is a private page for the project lead. It is not linked anywhere,
search engines are told not to index it, and it is blocked in robots.txt.

Never send the `/admin` address and the passkey in the same message.

## One-time setup in Lovable

1. **Turn on Lovable Cloud** for the project if it isn't already on. This
   creates the database and provides `SUPABASE_URL`,
   `SUPABASE_PUBLISHABLE_KEY` and `SUPABASE_SERVICE_ROLE_KEY` to the server
   automatically.
2. **Apply the database migrations** in `supabase/migrations/`, in filename
   order:
   - `20260930120000_contact_admin_partners.sql` creates the contact, partner
     and latest-update tables, the security rules and the logo storage bucket,
     and schedules the retention clean-up;
   - `20261020120000_newsletter_subscribers.sql` creates the email-updates
     list and its security rules.
3. **Add the secret `ADMIN_PASSKEY`** in Lovable Cloud → Secrets. Use a long
   random passphrase (at least 20 characters), and store it in a password
   manager.

Until all three are done, the contact form and the email-updates sign-up show
an error with the email address, and /admin won't sign in.

The complete production acceptance, monitoring and backup checklist is in
`docs/OPERATIONS.md`.

## Changing the passkey

In Lovable → Cloud → Secrets, edit `ADMIN_PASSKEY` and save a new value. The
old passkey stops working as soon as the new one is live. Anyone signed in with
the old one is signed out on their next action.

## Signing in and out

- Enter the passkey on /admin. It is kept only in that browser tab (session
  storage). It is never put in the address bar, a cookie or long-term storage.
- It is forgotten when you click **Sign out**, close the tab, or after two
  hours without any admin activity.
- Five wrong passkeys from the same connection in 15 minutes lock sign-in for
  that connection for 15 minutes.

## Inbox

- Messages are listed newest first. Use **New / Handled / All** to filter.
- **Mark as handled** once you've replied; **Mark as new** undoes it.
- **Export CSV** downloads the messages in the current filter as a
  spreadsheet.
- **Delete** removes a message permanently, for example when someone asks for
  their data to be deleted.

Messages older than 12 months are deleted automatically.

## Subscribers (email updates)

The "Get updates from Civic Pulse" sign-up at the foot of every page adds people
to this list. It is for adults and organisations: everyone on it confirmed they
are 18 or over, and under-18s are pointed to the engagement platform instead.
Signing up is not linked to any survey answers.

Each sign-up is also added to Resend, which sends the updates:

- **Send an update** in Resend → **Broadcasts**, never from your own inbox.
  Keep the unsubscribe link in the footer: the privacy page promises it.
- **When someone uses that link,** Resend stops emailing them at once. They are
  deleted from this list the next time you open it or export it.
- **When someone asks you to unsubscribe them,** click **Remove**. It deletes
  them here and in Resend. If Resend couldn't be reached, the page says so:
  delete them in Resend → **Contacts** too.
- **"Not in Resend yet"** means those people signed up before Resend was
  connected. Export the CSV and import it in Resend → **Contacts** once.
- **"Resend couldn't be checked"** usually means the key is "Sending access"
  only. It needs **Full access**.
- **Find an address** filters the list as you type.

If Resend isn't connected (no `RESEND_API_KEY`), the page shows **Copy all
addresses** instead: paste them into **BCC**, never To or Cc, and remove anyone
who replies asking to stop.

- **Export CSV** downloads the list as a spreadsheet. Keep that file private and delete it when
  you're done with it.

Addresses are kept until the person unsubscribes. An address that signs up
twice is listed once, and the form answers the same either way, so it never
reveals who is on the list. Each connection can sign up 10 addresses an hour
and the whole site 100 an hour; anyone over the limit is asked to try again
later.

## Partners

Only add an organisation after it has agreed **in writing** to be listed.

- Fill in the name, website, one-line description and sort order, tick
  **Published**, and click **Add partner**.
- After saving, upload a logo (PNG, JPEG or WebP, up to 1MB).
- Unticking **Published** hides a partner from /partners straight away. While
  no partner is published, /partners shows "Partners will be listed here."

## Latest update

One short update of up to 280 characters, with a date. It appears on Home, just
under the opening section, only while **Published** is ticked.

## Retention: if the scheduled job isn't available

The migration schedules two nightly clean-up jobs using `pg_cron`. If the
platform doesn't allow `pg_cron`, the migration still succeeds and logs a
notice. The inbox also deletes messages older than 12 months every time it
loads. To run the clean-up by hand, run this SQL in Lovable Cloud's SQL editor:

```sql
delete from public.contact_messages where created_at < now() - interval '12 months';
delete from public.rate_limits where created_at < now() - interval '2 days';
```
