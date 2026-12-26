# LendLoop design

This document records the visual system for LendLoop and why each layer sits where it does. The product purpose stays the same: neighbors lend tools, visitors see only public name and category, and signed-in flows stay on the existing Convex contracts.

## Intent

Light mode keeps the Liquid Glass neighborhood marketplace: translucent navigation, ambient mesh, Fraunces headlines, and frosted work cards. Dark mode switches to the approved matte charcoal dashboard: a persistent left sidebar, `⌘K` search, `#0B0B0C` and `#121214` surfaces, 1px `#232326` hairline borders, crisp white typography, and emerald, amber, and coral status color.

The default is the light UI. Dark mode follows `prefers-color-scheme` until someone chooses Light or Dark. That choice is stored in `localStorage` under `lendloop-theme`. An inline script in the root layout sets `data-theme` before paint so a reload does not flash the other mode.

Apple Liquid Glass remains the light-mode constraint. Translucent glass belongs on navigation, filters, hero preview cards, and floating photo pills. Long-form text, forms, and request details stay on frosted-solid surfaces so body copy remains high contrast. Dark mode drops the mesh and glass refraction and uses flat charcoal panels instead.

## Tokens

Tokens live in `app/globals.css`. Light values sit on `:root`. Dark values override them under `[data-theme="dark"]`. Tailwind `dark:` maps to the same attribute.

| Token | Light role | Dark role |
| --- | --- | --- |
| `--alabaster` / `--paper` | Warm page base under the mesh | Obsidian page base, `#0B0B0C` |
| `--surface` / `--frost` | Frosted reading surface | Charcoal panel, `#121214` |
| `--ink` | Primary text | Crisp white text |
| `--muted` | Secondary text | Cool gray secondary text |
| `--line` | Warm hairline | `#232326` hairline |
| `--forest` | Primary action fill | White action fill |
| `--sage` / `--emerald` | Available state | Emerald status |
| `--sand` / `--amber` | Warm highlight | Amber pending and borrowed |
| `--coral` | Declined and error copy | Coral declined and error copy |
| `--radius-card` | 20px marketplace card radius | 12px dashboard card radius |
| `--ease-spring` | Shared 200-350ms motion curve | Same curve, shorter dashboard motion |

Status still uses a text label, not color alone. Trusted Lender stays a named badge. Availability on photo cards uses a pill with the words Available or Borrowed and an emerald or amber dot.

## Photography

Every seed listing resolves to a local JPEG under `public/images/tools/`. Category fallbacks live under `public/images/categories/` and cover any newly created listing whose name is not in the curated set. Images are cropped to 4:3 and stored as full 1200x900 files plus 480x360 thumbnails so cards, host rows, and request rows load from disk with no remote image host.

The catalog uses one studio language: warm daylight, oak or cream surfaces, uncluttered framing, and matching tonal warmth across camp stove, camping chairs, circular saw, cordless drill, stand mixer, pressure washer, hedge trimmer, ladder, and the rest of the seed set. Each photograph matches the listing: a portable two-burner camping stove, four canvas chairs with cup holders, a 7-1/4 inch circular saw with a spare blade and rip guide, a plastic folding table, and a corded hedge trimmer with its cord.

`lib/tool-images.ts` maps a tool name to a local file, then falls back to the category photo. The public query still returns only `name` and `category`, so a visitor can see the photograph without seeing an owner.

Photo frames use `object-cover` and a soft inner ring. The availability pill sits on dark frosted glass in light mode and on a charcoal pill in dark mode so it stays readable over both pale and busy photographs.

## Layers

1. **Ambient canvas.** Light mode keeps a fixed, non-interactive mesh behind every route. Deeper sage, sand, and teal light fields drift slowly over alabaster, with a faint editorial grain. Dark mode replaces that mesh with solid obsidian.

2. **Light chrome.** The top bar floats above the page on `rgba(255, 255, 255, 0.28)`, `backdrop-filter: blur(28px) saturate(190%)`, a 1px specular top rim, and a soft layered shadow. Category filters and search stay on the slightly denser glass fill. A sliding lens marks the active nav item and the active category. A Light / Dark toggle sits in the bar.

3. **Dark chrome.** A 248px left rail holds the LendLoop mark, `⌘K` search, grouped navigation, the theme toggle, and the signed-in account card. `⌘K` or the sidebar search opens a command palette for pages and matching tools.

4. **Account chip.** The signed-in control is a muted sage glass circle in light mode and a charcoal circle in dark mode.

5. **Editorial home hero.** Light mode opens as a two-column layout with the serif headline and a layered Liquid Glass bento. Dark mode uses a compact marketplace header, KPI cards, the same catalog, and a how-borrowing-works row.

6. **Frosted-solid content.** Listing forms, request details, and card body text use opaque or near-opaque surfaces in light mode and charcoal panels in dark mode.

7. **Marketplace cards.** Home and catalog cards keep a 4:3 photograph, an availability pill, and a footer action. Light mode uses a 20px radius and hover lift. Dark mode uses a 12px radius and a hairline border.

8. **Editorial work cards.** My Listings, My Requests, Incoming Requests, and Admin Console keep the three-zone row layout. Dark mode adds KPI cards above those boards. Dates read as Dec 25 to Dec 27, 2026. Activity copy reads as understated metadata such as Updated 1h ago.

## Motion

Cards, filters, the nav pill, hover highlight, and the borrow dialog use 200-350ms spring transitions in light mode. Tool grids and request lists enter with a short fade and 12px rise, staggered by about 70ms. Buttons lift on hover and compress on press. The dialog uses a short spring entrance. Dark mode keeps the same structure with quieter hover and no photo zoom.

`prefers-reduced-motion: reduce` turns off drift, stagger, hover lift, zoom, and press motion. `prefers-reduced-transparency: reduce` replaces glass blur with solid fills.

## Boundaries

- Visual components live in `components/`. They do not own RBAC, loan rules, or public projection.
- Search and home category chips filter already-fetched public or board data in the browser. They do not add new Convex queries.
- Photo lookup is a frontend mapping from name and category. It does not add a Convex field or change listing mutations.
- The public query still returns only `name` and `category`.
- Borrow, approve, decline, return, listing, and admin actions call the same mutations as before.
- Activity messages stay unchanged in Convex. The request boards only restyle how those messages appear.
- Page modules render once. Light and dark chrome swap with CSS so queries, forms, and dialogs are not duplicated.

## Why this split

A single stylesheet of tokens keeps color and motion consistent across both modes. Small presentational components keep the glass bar, dark sidebar, filter lens, local photography, and cards reusable without pulling page logic into CSS. Page modules still own fetching and mutations, so a visual change cannot silently alter a loan transition or leak owner data.
