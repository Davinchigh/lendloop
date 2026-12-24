# LendLoop architecture

This document describes how LendLoop is put together and why the pieces sit where they do. A reviewer should be able to walk the repo from this file without opening every module first.

LendLoop is a neighborhood tool-lending board. Neighbors list tools they are willing to lend, request to borrow a tool for a date range, and track the loan until it is returned. Unauthenticated visitors can see that a tool exists. They cannot see who owns it.

## System context

```
Browser (Next.js App Router)
  |  Clerk session
  |  Convex React client
  v
Convex
  |  queries / mutations / actions
  |  HTTP actions on *.convex.site
  |  signed outbound webhook
  v
n8n (self-hosted via Docker Compose)
  |  request notification workflow
  |  daily overdue reminder workflow
  |  error workflow
  v
Convex HTTP write-back (signed, idempotent)
```

The browser never talks to n8n. Convex is the system of record. n8n is an automation worker that receives signed events, performs notification work, and writes status back through signed HTTP endpoints.

## Frontend

The Next.js App Router owns routing, layout, and presentation. Data fetching and mutations go through Convex React hooks. Clerk owns sign-in, sign-up, and session cookies.

### Route map

| Route | Audience | Purpose |
| --- | --- | --- |
| `/` | Public | Brand, tagline, available tools (name and category only), sign-in |
| `/tools` | Signed-in | All tools with availability, Trusted Lender badge, category filter |
| `/listings` | Signed-in | Create, edit, and delete the current user's tools |
| `/requests` | Signed-in | Outgoing borrow requests and loan status |
| `/incoming` | Signed-in | Approve, decline, or mark returned for requests on own tools |
| `/admin` | Admin | All loans, remove any listing, toggle Trusted Lender |
| `/sign-in`, `/sign-up` | Public | Clerk hosted forms |

Authenticated pages are client components wrapped in a shared app shell. The public page can render without a Convex session. If Clerk or Convex environment variables are missing, the app renders a setup screen instead of crashing. That keeps local review and `next build` usable before keys exist.

### UI boundaries

- `components/` holds presentational and page-level React components.
- `lib/` holds frontend-only helpers: environment detection, date display, and status labels.
- Domain rules such as "can this user approve this loan" do not live in the UI. The UI may hide a button, but Convex still rejects the call.

The visual system uses a warm paper background, slate ink, and a forest accent. Status is shown with text badges, not color alone. Copy avoids em-dashes.

## Backend and Convex functions

Convex is the application server. Each public function is a capability with its own auth check. Internal functions are reserved for HTTP actions, schedulers, and notification retries.

### Module map

| Module | Responsibility |
| --- | --- |
| `convex/schema.ts` | Tables, validators, indexes |
| `convex/auth.ts` | Identity lookup, current user, admin guard |
| `convex/users.ts` | Profile sync after Clerk sign-in |
| `convex/tools.ts` | Public projection, listing CRUD, availability |
| `convex/loans.ts` | Request, approve, decline, cancel, return |
| `convex/admin.ts` | Admin-only loan list, listing removal, Trusted Lender |
| `convex/automation.ts` | Automation event reads and idempotent writes |
| `convex/notifications.ts` | Outbound signed webhook with retries |
| `convex/http.ts` | Signed HTTP endpoints for n8n |
| `convex/security.ts` | HMAC-SHA256 sign and constant-time verify |
| `convex/lib/*` | Pure domain rules shared by functions and tests |

`convex/lib` has no Convex imports. Tests can import those files directly. Convex functions stay thin: load data, call a lib rule, write, schedule a notification.

### Request path for a borrow request

1. The signed-in borrower submits a tool id and a date range.
2. `loans.request` loads the current user, rejects self-borrow, validates dates, and checks that no approved loan overlaps.
3. The mutation inserts a `pending` loan and schedules `notifications.dispatchLoanEvent`.
4. The action signs a minimal payload and POSTs it to n8n.
5. n8n verifies the signature, logs a notification, and POSTs delivery status back to Convex.
6. Convex records an `automationEvents` row keyed by an idempotency key.

If n8n is down, the loan still exists. The notification action retries with exponential backoff and records a failure event if every attempt fails. Loan state does not depend on notification success.

## Database schema

Convex is a document database with relational indexes. The schema is small on purpose.

### `users`

Stores the Convex profile for a Clerk identity.

- `tokenIdentifier`: stable Clerk+issuer key used for lookup
- `clerkId`: Clerk subject
- `displayName`: shown to other signed-in neighbors
- `email`: used only to match `LENDLOOP_ADMIN_EMAILS`. Never returned by public or neighbor-facing queries
- `role`: `admin` or `user`
- `trustedLender`: admin-controlled badge

Email is stored because admin bootstrap needs a stable match. It is treated as private data. Queries that leave Convex project it out.

### `tools`

- `ownerId`
- `name`, `category`, `condition`, `description`
- `createdAt`

Categories are a closed set: Power Tools, Garden, Kitchen, Camping, Home, Outdoor. Conditions are Like New, Good, Fair.

### `loans`

A loan is both the borrow request and the resulting loan. One table keeps the state machine in one place.

- `toolId`, `borrowerId`, `lenderId`
- `startDate`, `endDate` as `YYYY-MM-DD`
- `status`: `pending`, `approved`, `declined`, `returned`, `cancelled`
- `createdAt`, `updatedAt`

`lenderId` is copied from the tool owner at request time so later ownership checks do not depend on a join that could change if a listing is removed.

### `automationEvents`

Activity shown on loan cards.

- `loanId`
- `type`: `notification`, `reminder`, `error`
- `status`: `sent`, `failed`, `logged`, `skipped`
- `message`: short human text such as "Notification sent"
- `idempotencyKey`
- `createdAt`

### `idempotencyKeys`

A dedicated uniqueness table. Convex does not have unique constraints, so write-backs insert a key row in the same mutation that writes the event. A retry that sees the key returns the original result and does not insert a second event.

### Indexes

- users by `tokenIdentifier`
- tools by `ownerId` and `category`
- loans by `toolId`, `borrowerId`, `lenderId`, and `status`
- automation events by `loanId` and `idempotencyKey`
- idempotency keys by `key`

## Auth and RBAC

Clerk authenticates the person. Convex authorizes the action.

1. Clerk issues a session JWT with the Convex audience.
2. Convex validates the JWT using `CLERK_JWT_ISSUER_DOMAIN`.
3. `convex/auth.ts` loads the `users` row for `identity.tokenIdentifier`.
4. The function checks role and resource ownership before any write.

Roles:

- `user`: manage own listings; create or cancel own pending requests; approve, decline, or mark returned only for loans on own tools
- `admin`: everything a user can do on their own resources, plus view all loans, remove any listing, and toggle Trusted Lender on any lender

Admin cannot approve someone else's incoming request unless they are also the lender. The assignment grants admins listing removal, loan visibility, and Trusted Lender control. Loan decisions stay with the tool owner.

UI gating is convenience only. Every mutation repeats the check. Tests cover the pure RBAC helpers and the Convex functions that call them.

Admin bootstrap uses `LENDLOOP_ADMIN_EMAILS` on the Convex deployment. On profile sync, a matching email is promoted to `admin`. The sync does not auto-demote, so a temporary env mistake cannot lock the only admin out.

## n8n automation

n8n runs locally through `docker-compose.yml`. Workflow JSON lives in `n8n/workflows/` and contains no secrets. Secrets come from environment variables.

### `request-notification.json`

Triggered by a Convex action when a loan is created or changes status.

1. Webhook receives the POST.
2. A Code node verifies `X-LendLoop-Signature` and `X-LendLoop-Timestamp` with `LENDLOOP_WEBHOOK_SECRET`.
3. The workflow keeps only tool name, status, date range, and recipient display name.
4. It logs the notification. Email or SMS providers can be added later without changing Convex.
5. It POSTs a signed delivery receipt to Convex with an idempotency key.
6. HTTP nodes retry on failure.

### `overdue-reminders.json`

A daily schedule:

1. Signs and calls `GET /api/n8n/overdue-loans`.
2. For each overdue approved loan, logs a reminder to the borrower.
3. POSTs `POST /api/n8n/reminder-status` with HMAC headers and `idempotencyKey` `overdue:<loanId>:<YYYY-MM-DD>`.

A retry on the same calendar day cannot create a second reminder event.

### `error-workflow.json`

Uses n8n's Error Trigger. Both production workflows point their error workflow setting at this handler so a failed execution is logged instead of disappearing.

After import, open each workflow's settings and select the error workflow. n8n stores that link by workflow id, which is assigned at import time.

### Signing contract

Both directions use the same canonical string:

```
<timestamp>.<METHOD>.<path>.<body>
```

The signature is hex-encoded HMAC-SHA256. Verifiers reject timestamps outside a five-minute window and compare signatures in constant time. GET requests sign an empty body.

## Availability and overlap

A tool is available when it has no `approved` loan. Pending requests do not hide a tool, because the lender may decline them.

When a lender approves a request, Convex rejects the approval if another approved loan on the same tool overlaps the requested dates. Overlap is inclusive: a loan ending on the 10th and another starting on the 10th conflict.

Date rules:

- both dates must be real calendar dates in `YYYY-MM-DD`
- start must be on or before end
- start must not be before today (UTC date)

## Public data minimization

`tools.listPublicAvailable` returns `{ name, category }` only. The projection happens in the Convex query, not in React. Owner ids, display names, emails, descriptions, and condition never leave that query. Tests assert the projection helper cannot pass extra fields through.

## Failure and local setup

- Missing Clerk or Convex keys: setup screen, no crash
- Missing n8n URL: loan writes succeed, notification event recorded as skipped
- Invalid HMAC: HTTP 401, no write
- Duplicate idempotency key: HTTP 200 with the original result
- n8n execution failure: error workflow records the failure

Convex cloud actions cannot reach `localhost`. For a full local loop, expose n8n with a tunnel and set `N8N_WEBHOOK_URL` to that public URL. n8n reaches Convex through `CONVEX_SITE_URL`.

## What this design deliberately leaves out

- Payments, deposits, and identity verification beyond Clerk
- In-app chat
- Email delivery inside n8n (the workflow logs a minimal notification so the take-home can run without a mail provider)
- Multi-neighborhood tenancy

Those can be added later without changing the loan state machine or the signing contract.
