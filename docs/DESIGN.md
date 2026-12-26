# LendLoop design

This document records the visual system for the matte-dark dashboard preview. The product purpose stays the same: neighbors lend tools, visitors see only public name and category, and signed-in flows stay on the existing Convex contracts.

## Intent

This preview restyles LendLoop as a matte charcoal SaaS dashboard. The shell uses a persistent left sidebar, a `⌘K` search palette, flat `#0B0B0C` and `#121214` surfaces, crisp 1px `#232326` borders, white typography, and emerald, amber, and coral status color.

The earlier Liquid Glass marketplace remains on `main`. This branch is a review preview only.

## Tokens

Tokens live in `app/globals.css`.

| Token | Role |
| --- | --- |
| `--obsidian` | Page and sidebar base, `#0B0B0C` |
| `--charcoal` | Card and panel fill, `#121214` |
| `--line` | Hairline border, `#232326` |
| `--ink` | Primary text |
| `--muted` | Secondary text |
| `--emerald` | Available, approved, and positive deltas |
| `--amber` | Pending, borrowed, and warning deltas |
| `--coral` | Declined, destructive, and error copy |
| `--radius-card` | 12px card radius |

Status still uses a text label, not color alone. Trusted Lender stays a named badge. Availability on photo cards uses a dark pill with the words Available or Borrowed and an emerald or amber dot.

## Photography

Every seed listing still resolves to a local JPEG under `public/images/tools/`. Category fallbacks live under `public/images/categories/`. The public query still returns only `name` and `category`.

## Layers

1. **Matte canvas.** The page sits on solid obsidian. There is no mesh, grain, or glass refraction.

2. **Sidebar shell.** A 248px left rail holds the LendLoop mark, `⌘K` search, and grouped navigation for Marketplace, Lending, Borrowing, and System. The signed-in account card sits at the bottom of the rail.

3. **Command palette.** `⌘K` or the sidebar search opens a dark dialog that jumps to pages and matching tools. Signed-out search uses the public catalog. Signed-in search uses the board query.

4. **Dashboard cards.** KPI cards, catalog cards, listing rows, request rows, and admin rows use charcoal fills and 1px hairline borders. Numbers use tabular figures.

5. **Work cards.** My Listings, My Requests, Incoming Requests, and Admin Console keep the three-zone row layout. The right well holds status, loan progress, and actions.

## Motion

Cards, filters, and dialogs use short 160-240ms transitions. `prefers-reduced-motion: reduce` turns those transitions off.

## Boundaries

- Visual components live in `components/`. They do not own RBAC, loan rules, or public projection.
- Search and home category chips filter already-fetched public or board data in the browser.
- Photo lookup is a frontend mapping from name and category.
- The public query still returns only `name` and `category`.
- Borrow, approve, decline, return, listing, and admin actions call the same mutations as before.
