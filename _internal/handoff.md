# Handoff: 9 Dec 2026 call with Sophia (changes 1-2)

Nothing is committed: the commit gate blocks agent sessions. Two commits are ready.
Patches are kept as backup: `overhaul-2026-12-09-1-home.patch`, `overhaul-2026-12-09-2-rename.patch`.

## Commit 1: already staged (src/routes/index.tsx, part of src/content/home.ts)
    git commit -m "Home: remove ward grid from hero, full-width question"

## Commit 2: everything else
    git add src public scripts
    git commit -m "Rename Westminster Civic Pulse to Civic Pulse everywhere"

Checks run: typecheck, eslint (whole repo) and build all pass. Home, Methodology and the header
were checked at 1440 and 360 wide; og.png was regenerated with scripts/generate-og.mjs.

## Still waiting on Sophia's document
- Rewording, including the hero headline, which still says "mapping youth engagement across 18 wards".
- New one-pager PDF: it replaces public/wcpi-brief.pdf (keep the file name, or update briefUrl in src/data/site.ts).
- Confirm the name is "Civic Pulse" (transcript: "just Civic Pulse everywhere") and that "That's green" meant "that's fine", not a green box.
- docs/*.md still say WCP/Westminster Civic Pulse (internal only, not changed).
