# LendLoop design

This document records the visual system for LendLoop and why each layer sits where it does. The product purpose stays the same: neighbors lend tools, visitors see only public name and category, and signed-in flows stay on the existing Convex contracts.

## Intent

The first board was readable and plain. The upgrade keeps the same routes, copy, privacy rules, and data shapes, then adds atmosphere, glass controls, and marketplace cards so the neighborhood board feels crafted rather than generic.

Apple's Liquid Glass guidance is the constraint: translucent glass belongs on navigation, filters, and controls. Long-form text, forms, and request details stay on frosted-solid surfaces so body copy remains high contrast.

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

Status still uses a text label, not color alone. Trusted Lender stays a named badge.

## Layers

1. **Ambient canvas.** A fixed, non-interactive mesh sits behind every route. Soft sage, sand, and teal light fields drift slowly over alabaster, with a faint editorial grain. The motion is calm so cards and type stay easy to read. Glass controls need this color field in order to refract.

2. **Liquid Glass chrome.** The top bar, category filters, and search field use `backdrop-filter: blur(20px) saturate(160%)`, a 1px specular top rim, and a light multi-layer shadow. A sliding lens pill marks the active nav item and the active category.

3. **Frosted-solid content.** Listing forms, request details, admin rows, and card body text use opaque or near-opaque surfaces. That keeps dates, descriptions, and actions legible.

4. **Marketplace cards.** Tool cards use a 20px radius, a hairline ring, ambient diffusion, and a gentle hover lift. Each category has a small editorial SVG scene. The artwork zooms slightly on hover. Public cards still show only name and category.

## Motion

Cards, filters, the nav pill, and the borrow dialog use 200-350ms ease-out transitions. Tool grids and request lists enter with a short fade and 12px rise, staggered by about 70ms.

`prefers-reduced-motion: reduce` turns off drift, stagger, hover lift, and zoom. `prefers-reduced-transparency: reduce` replaces glass blur with solid fills.

## Boundaries

- Visual components live in `components/`. They do not own RBAC, loan rules, or public projection.
- Search and home category chips filter already-fetched public or board data in the browser. They do not add new Convex queries.
- The public query still returns only `name` and `category`.
- Borrow, approve, decline, return, listing, and admin actions call the same mutations as before.

## Why this split

A single stylesheet of tokens keeps color and motion consistent. Small presentational components keep the glass bar, filter lens, category art, and cards reusable without pulling page logic into CSS. Page modules still own fetching and mutations, so a visual change cannot silently alter a loan transition or leak owner data.
