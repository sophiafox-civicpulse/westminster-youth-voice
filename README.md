# Westminster Youth Voice

CONTEXT

You are working in a clone of the GitHub repo behind a Lovable project:

Civic Pulse, an independent youth platform built for Westminster,

on how 16–18 year olds across Westminster's 18 wards

engage with local democracy. Lovable syncs from main; Vercel builds main

for the live site, https://www.civicpulse.org.uk.

REPO RULES

- Keep the existing stack (React, TypeScript, Vite, Tailwind, shadcn/ui,

  React Router, Lovable Cloud). No new frameworks. Add a dependency only

  if it is needed, and say why in your report.

- Small, descriptive commits to main. Push when done. Never force-push or

  rewrite history.

- You cannot set Lovable Cloud secrets or run migrations against the live

  database. Write SQL to supabase/migrations/ AND paste it in full in your

  report so I can apply it in Lovable. Refer to secrets by name only.

- Edge functions go in supabase/functions/<name>/.

- Stay inside the files this prompt owns. If you must touch anything else,

  say which file and why.

- Never invent copy, figures, sources, partners, endorsements or dates.

- Never delete or move a /google*.html verification file.

- Build, type check and lint must pass before you push.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/543c3e4f-f21a-40b4-8ddc-468d0f13d782).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

Useful production checks:

```sh
npm run preview       # builds and runs the production Node preview
npm run test:smoke    # checks routes, headers, crawl files and redirects
npm run check:env     # validates required environment variable names
```

See `docs/OPERATIONS.md` for the launch, live-backend, monitoring and backup checklist.

Live site: https://www.civicpulse.org.uk

Hosting: Vercel builds main for www.civicpulse.org.uk; Lovable publishes westminster-civic.lovable.app.

Settings check: https://www.civicpulse.org.uk/healthz shows true/false for database, admin passkey and email.

Accessibility: text on orange uses full ink for at least 4.5:1 contrast.

Positioning: Civic Pulse is an independent youth platform built for Westminster (also in llms.txt, the manifest and structured data).
