# LendLoop design

This document records the visual system for LendLoop and why each layer sits where it does. The product purpose stays the same: neighbors lend tools, visitors see only public name and category, and signed-in flows stay on the existing Convex contracts.

## Intent

The first board was readable and plain. Later passes added atmosphere, glass controls, marketplace cards, and local photography. This pass raises the craft bar to a portfolio-grade neighborhood marketplace: cohesive studio photography, a luminous Liquid Glass nav, a balanced editorial home hero, and full-width work cards that leave no dead space on the right.

Apple Liquid Glass remains the constraint. Translucent glass belongs on navigation, filters, hero preview cards, and floating photo pills. Long-form text, forms, and request details stay on frosted-solid surfaces so body copy remains high contrast.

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

Status still uses a text label, not color alone. Trusted Lender stays a named badge. Availability on photo cards uses a dark frosted pill with the words Available or Borrowed and a crisp emerald or amber dot.

## Photography

Every seed listing resolves to a local JPEG under `public/images/tools/`. Category fallbacks live under `public/images/categories/` and cover any newly created listing whose name is not in the curated set. Images are cropped to 4:3 and stored as full 1200x900 files plus 480x360 thumbnails so cards, host rows, and request rows load from disk with no remote image host.

The catalog uses one studio language: warm daylight, oak or cream surfaces, uncluttered framing, and matching tonal warmth across camp stove, camping chairs, circular saw, cordless drill, stand mixer, pressure washer, hedge trimmer, ladder, and the rest of the seed set. Each photograph matches the listing: a portable two-burner camping stove, four canvas chairs with cup holders, a 7-1/4 inch circular saw with a spare blade and rip guide, a plastic folding table, and a corded hedge trimmer with its cord.

`lib/tool-images.ts` maps a tool name to a local file, then falls back to the category photo. The public query still returns only `name` and `category`, so a visitor can see the photograph without seeing an owner.

Photo frames use `object-cover` and a soft inner ring. The availability pill sits on dark frosted glass so it stays readable over both pale and busy photographs.

## Layers

1. **Ambient canvas.** A fixed, non-interactive mesh sits behind every route. Deeper sage, sand, and teal light fields drift slowly over alabaster, with a faint editorial grain. Glass controls need this color field in order to refract, and the floating nav is translucent enough for the mesh and scrolling cards to glow through.

2. **Liquid Glass chrome.** The top bar floats above the page on `rgba(255, 255, 255, 0.28)`, `backdrop-filter: blur(28px) saturate(190%)`, a 1px specular top rim, and a soft layered shadow. Because the bar is fixed, the warm mesh and scrolling cards glow softly through it. Category filters and search stay on the slightly denser glass fill. A sliding lens marks the active nav item and the active category. A frosted hover pill follows the pointer across those links.

3. **Account chip.** The signed-in control is a muted sage glass circle with initials and a hairline ring, sized to sit inside the translucent bar without a saturated accent clash.

4. **Editorial home hero.** The public home opens as a two-column layout. The left column holds the serif headline, subtitle, primary action, and a live pill strip for tools available, categories, and privacy. The right column holds a layered Liquid Glass bento that shows the borrow path: pick a tool, request dates, neighbor approves. The lead card fills its height with the photograph so the cluster has weight without an empty glass panel.

5. **Frosted-solid content.** Listing forms, request details, and card body text use opaque or near-opaque surfaces. That keeps dates, descriptions, and actions legible.

6. **Marketplace cards.** Home and catalog cards use a 20px radius, a 4:3 full-bleed photograph, a floating availability pill, and a gentle hover lift with `scale(1.04)` on the image. Cards are `flex flex-col h-full`. Descriptions use `line-clamp-2`. The action row uses `mt-auto pt-4` so every Request to borrow button shares one baseline. Own listings and borrowed tools keep the same footer height with a muted Your listing or Currently borrowed pill. Public cards still show only name and category.

7. **Editorial work cards.** My Listings uses three-zone host cards: thumbnail, a middle column with a compact category pill and condition on one line, then title, description, and a bottom status line, then a right-aligned frosted well holding the availability pill with Edit and Delete. My Requests and Incoming Requests use a thumbnail, a middle column with the title and Updated metadata on one line, neighbor chip, date pill, and a short status note, then a right-aligned frosted well with a three-step loan track, status badge, and actions. A hairline divider and the wells keep each row filled from left edge to right edge. Dates read as Dec 25 to Dec 27, 2026. Activity copy reads as understated metadata such as Updated 1h ago. Admin Console opens with a Liquid Glass summary bar for Total Tools, Active Loans, and Trusted Lenders above full-width rows with the same right-aligned wells. Admin listing rows keep the owner chip and category together on the middle column and a Manage listing well with Remove listing on the right. Trusted lender rows pair the neighbor chip with a short role line so the action well does not sit across an empty middle.

## Motion

Cards, filters, the nav pill, hover highlight, and the borrow dialog use 200-350ms spring transitions. Tool grids and request lists enter with a short fade and 12px rise, staggered by about 70ms. Buttons lift on hover and compress on press. The dialog uses a short spring entrance.

`prefers-reduced-motion: reduce` turns off drift, stagger, hover lift, zoom, and press motion. `prefers-reduced-transparency: reduce` replaces glass blur with solid fills.

## Boundaries

- Visual components live in `components/`. They do not own RBAC, loan rules, or public projection.
- Search and home category chips filter already-fetched public or board data in the browser. They do not add new Convex queries.
- Photo lookup is a frontend mapping from name and category. It does not add a Convex field or change listing mutations.
- The public query still returns only `name` and `category`.
- Borrow, approve, decline, return, listing, and admin actions call the same mutations as before.
- Activity messages stay unchanged in Convex. The request boards only restyle how those messages appear.

## Why this split

A single stylesheet of tokens keeps color and motion consistent. Small presentational components keep the glass bar, filter lens, local photography, and cards reusable without pulling page logic into CSS. Page modules still own fetching and mutations, so a visual change cannot silently alter a loan transition or leak owner data.
