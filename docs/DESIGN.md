# LendLoop design

This document records the visual system for LendLoop and why each layer sits where it does. The product purpose stays the same: neighbors lend tools, visitors see only public name and category, and signed-in flows stay on the existing Convex contracts.

## Intent

The first board was readable and plain. The second pass added atmosphere, glass controls, and marketplace cards. The third pass raises the craft bar toward a photo-led neighborhood marketplace: real tool photography, a truly translucent floating nav, and editorial horizontal cards for listing and request work.

Apple Liquid Glass remains the constraint. Translucent glass belongs on navigation, filters, and floating photo pills. Long-form text, forms, and request details stay on frosted-solid surfaces so body copy remains high contrast.

## Tokens

Tokens live in `app/globals.css`.

| Token | Role |
| --- | --- |
| `--alabaster` | Warm page base under the mesh |
| `--ink` | Primary text |
| `--muted` | Secondary text |
| `--sage` | Eucalyptus accent and available state |
| `--sand` | Sunlit warm highlight |
| `--teal` | Soft mineral accent |
| `--forest` | Primary action fill |
| `--glass-fill` | Translucent control surface |
| `--frost` | Solid reading and form surface |
| `--radius-card` | 20px marketplace card radius |
| `--ease-spring` | Shared 200-350ms motion curve |

Status still uses a text label, not color alone. Trusted Lender stays a named badge. Availability on photo cards uses a frosted pill with the words Available or Borrowed.

## Photography

Every seed listing resolves to a local JPEG under `public/images/tools/`. Category fallbacks live under `public/images/categories/` and cover any newly created listing whose name is not in the curated set. Images are cropped to 4:3 and stored as full 1200x900 files plus 480x360 thumbnails so cards, host rows, and request rows load from disk with no remote image host.

`lib/tool-images.ts` maps a tool name to a local file, then falls back to the category photo. The public query still returns only `name` and `category`, so a visitor can see the photograph without seeing an owner.

## Layers

1. **Ambient canvas.** A fixed, non-interactive mesh sits behind every route. Soft sage, sand, and teal light fields drift slowly over alabaster, with a faint editorial grain. Glass controls need this color field in order to refract, and the floating nav is translucent enough for the mesh and scrolling cards to glow through.

2. **Liquid Glass chrome.** The top bar floats above the page on `rgba(255, 255, 255, 0.46)`, `backdrop-filter: blur(24px) saturate(180%)`, a 1px specular top rim, and a soft ambient shadow. Because the bar is fixed, the warm mesh and scrolling cards glow softly through it. Category filters and search stay on the slightly denser glass fill. A sliding lens marks the active nav item and the active category. A frosted hover pill follows the pointer across those links.

3. **Account chip.** The signed-in control is a muted sage glass circle with initials and a hairline ring, sized to sit inside the translucent bar without a saturated accent clash.

4. **Frosted-solid content.** Listing forms, request details, and card body text use opaque or near-opaque surfaces. That keeps dates, descriptions, and actions legible.

5. **Marketplace cards.** Home and catalog cards use a 20px radius, a 4:3 full-bleed photograph, a floating availability pill, and a gentle hover lift with `scale(1.04)` on the image. Public cards still show only name and category.

6. **Editorial work cards.** My Listings uses horizontal host cards: thumbnail, category eyebrow, condition, availability, and Edit or Delete actions. My Requests and Incoming Requests use the same thumbnail plus a date-range pill, a neighbor chip, a compact status track, and the existing loan actions. Admin loan and listing rows follow that thumbnail and status hierarchy.

## Motion

Cards, filters, the nav pill, hover highlight, and the borrow dialog use 200-350ms spring transitions. Tool grids and request lists enter with a short fade and 12px rise, staggered by about 70ms. Buttons lift on hover and compress on press. The dialog uses a short spring entrance.

`prefers-reduced-motion: reduce` turns off drift, stagger, hover lift, zoom, and press motion. `prefers-reduced-transparency: reduce` replaces glass blur with solid fills.

## Boundaries

- Visual components live in `components/`. They do not own RBAC, loan rules, or public projection.
- Search and home category chips filter already-fetched public or board data in the browser. They do not add new Convex queries.
- Photo lookup is a frontend mapping from name and category. It does not add a Convex field or change listing mutations.
- The public query still returns only `name` and `category`.
- Borrow, approve, decline, return, listing, and admin actions call the same mutations as before.

## Why this split

A single stylesheet of tokens keeps color and motion consistent. Small presentational components keep the glass bar, filter lens, local photography, and cards reusable without pulling page logic into CSS. Page modules still own fetching and mutations, so a visual change cannot silently alter a loan transition or leak owner data.
