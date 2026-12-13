# Civic Pulse assets — where each file goes

Commit these into the repo BEFORE sending Agent Prompt A.

## Civic Pulse logo (Sophia, 12 Dec 2026) — in use

| File                                                                    | Use                                                                                                                                                      |
| ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `brand/civic-pulse-logo.png`                                            | Her primary logo (icon \| CP \| Civic Pulse) on paper. Header (44px tall) and footer (48px). Her artwork, cropped; background #F7F5F1 matches the paper. |
| `brand/civic-pulse-logo-reversed.png`                                   | Her reversed logo on her navy #23395A. Used by `scripts/generate-og.mjs` for `og.png`.                                                                   |
| `brand/civic-pulse-icon.svg`                                            | Her icon only. About page ("Who's behind it") and `favicon.svg`.                                                                                         |
| `brand/civic-pulse-icon-512.png`                                        | Icon as PNG: the logo in search results (JSON-LD).                                                                                                       |
| `favicon.ico`, `favicon-32.png`, `apple-touch-icon.png`, `icon-512.png` | Made from her icon.                                                                                                                                      |

The `civic-pulse-mark*` files below are the previous mark and are no longer used on the site.

## Logo → `public/brand/`

| File                            | Use                                                                                                                              |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `civic-pulse-mark.svg`          | Header and anywhere under ~120px on light backgrounds. Same geometry as her logo, heavier strokes so it survives at small sizes. |
| `civic-pulse-mark-reversed.svg` | On navy or orange fields (footer band, page headers).                                                                            |
| `civic-pulse-mark-detailed.svg` | Her fine-line drawing recoloured to the site palette. Use at 120px and up only (About page, OG image).                           |
| `civic-pulse-mark-original.svg` | Her logo traced in its original colours. Reference only — not used on the site.                                                  |
| `civic-pulse-mark-512.png`      | Raster of the compact mark, for anywhere that needs PNG.                                                                         |

## Icons → `public/` (root)

| File                   | Use                                              |
| ---------------------- | ------------------------------------------------ |
| `favicon.svg`          | Primary favicon (solid disc so it reads at 16px) |
| `favicon-32.png`       | PNG fallback                                     |
| `apple-touch-icon.png` | 180×180 iOS home screen                          |
| `icon-512.png`         | Web manifest / large icon                        |

## Moodboard → `docs/moodboard/`

Reference only. Keep these in `docs/`, NOT `public/`, so they are never served on the live site.

| File                                      | What she's pointing at                                                                                      |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `01-wac-hero-desktop.jpg`                 | Giant condensed uppercase headline on a flat colour block, modular grid, monoline icon, pill CTA with arrow |
| `02-ywf-slide-in-menu-mobile.jpg`         | Full-height coloured slide-in menu, large tracked type                                                      |
| `03-ywf-home-hero-mobile.jpg`             | Tracked uppercase labels, solid full-width buttons                                                          |
| `04-ywf-diagonal-page-header-mobile.jpg`  | Inner-page header: diagonal colour wedge over an image, title in the wedge                                  |
| `05-ywf-contact-follow-bands-mobile.jpg`  | Footer as stacked full-width colour bands with large line icons                                             |
| `06-ywf-form-mobile.jpg`                  | Simple centred single-column form, square bordered fields                                                   |
| `07-fullscreen-condensed-menu-mobile.jpg` | Full-screen vermilion menu, black bold condensed uppercase                                                  |

Colour note: her site palette is navy `#1B3A5C`, orange `#D9633B`, paper `#F7F5F0`, ink `#1A1A1A`. The recoloured marks use these, and she should approve the recolour.
