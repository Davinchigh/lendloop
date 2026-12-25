# LendLoop

Borrow what you need. Lend what you don't.

LendLoop is a neighborhood tool-lending board. Neighbors list tools, request to borrow them for a date range, and track each loan until it comes back. Visitors can see which tools are available. They cannot see who owns them.

The design notes live in `docs/ARCHITECTURE.md`, `docs/DECISIONS.md`, and `docs/DESIGN.md`.

## Stack

- Next.js App Router and TypeScript
- Clerk for authentication
- Convex for data, server functions, and HTTP endpoints
- n8n, self-hosted with Docker Compose
- Vitest for RBAC, HMAC, idempotency, and loan state tests

## Local setup

### 1. Install dependencies

```bash
npm install
```

### 2. Create Clerk and Convex projects

1. Create a Clerk application and enable the Convex integration.
2. Copy the Clerk publishable key, secret key, and Frontend API URL.
3. Create a Convex project, or run `npx convex dev` and use the local backend if you do not have a Convex account yet.

### 3. Configure environment variables

```bash
cp .env.example .env.local
```

Fill in the Next.js values in `.env.local`. Then set the Convex deployment variables:

```bash
npx convex env set CLERK_JWT_ISSUER_DOMAIN https://your-app.clerk.accounts.dev
npx convex env set LENDLOOP_WEBHOOK_SECRET "$(openssl rand -hex 32)"
npx convex env set LENDLOOP_ADMIN_EMAILS "you@example.com"
npx convex env set N8N_WEBHOOK_URL "http://localhost:5678/webhook/lendloop-request"
```

Use the same `LENDLOOP_WEBHOOK_SECRET` in `.env.local` for Docker Compose.

### 4. Start Convex and Next.js

```bash
npx convex dev
```

In a second terminal:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). If Clerk or Convex keys are missing, LendLoop shows a setup screen instead of crashing.

### 5. Start n8n

```bash
docker compose up
```

Open [http://localhost:5678](http://localhost:5678), import the three files in `n8n/workflows/`, and activate them. After import, open each workflow's settings and set the error workflow to **LendLoop Error Handler**. n8n stores that link by workflow id, which is assigned at import time.

Convex cloud actions cannot reach `localhost`. For a full notification loop against a cloud Convex deployment, expose n8n with a tunnel and set `N8N_WEBHOOK_URL` to the public webhook URL. Point n8n at Convex with `CONVEX_SITE_URL`.

## Environment variables

| Name | Where it lives | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Next.js | Clerk browser key |
| `CLERK_SECRET_KEY` | Next.js | Clerk server key |
| `NEXT_PUBLIC_CONVEX_URL` | Next.js | Convex client URL |
| `NEXT_PUBLIC_CONVEX_SITE_URL` | Next.js | Convex HTTP actions URL |
| `CLERK_JWT_ISSUER_DOMAIN` | Convex | Clerk issuer used to validate sessions |
| `LENDLOOP_ADMIN_EMAILS` | Convex | Comma-separated emails promoted to admin |
| `LENDLOOP_WEBHOOK_SECRET` | Convex and n8n | Shared HMAC secret |
| `N8N_WEBHOOK_URL` | Convex | Signed webhook Convex calls on loan changes |
| `CONVEX_SITE_URL` | n8n | Base URL for Convex HTTP write-backs |
| `N8N_ENCRYPTION_KEY` | n8n | Encrypts n8n credentials at rest |
| `N8N_WEBHOOK_PATH` | n8n | Path used when verifying inbound signatures |
| `GENERIC_TIMEZONE` | n8n | Timezone for the daily reminder schedule |

Never commit `.env.local` or real secrets. `.env.example` lists every name the app expects.

## Architecture and data flow

1. The public page calls `tools.listPublicAvailable`, which returns only `name` and `category`.
2. After Clerk sign-in, the client calls `users.ensureCurrentUser` to create or update the Convex profile.
3. Signed-in neighbors list tools, request loans, and manage requests through Convex mutations.
4. Each loan write schedules `notifications.dispatchLoanEvent`.
5. That action signs a minimal payload and POSTs it to n8n.
6. n8n verifies the HMAC, logs the notification, and writes delivery status back to Convex.
7. A daily n8n schedule fetches overdue approved loans, logs a reminder, and records it with `overdue:<loanId>:<YYYY-MM-DD>`.

Loan status is the source of truth. Notification failure does not roll back a loan.

## Security and data minimization

**Public projection.** The unauthenticated tools query strips owner ids, emails, descriptions, and condition before the response leaves Convex. Hiding those fields in React would not be enough, because a visitor can call the query directly.

**Server-side RBAC.** Every mutation loads the Clerk identity, then the Convex user, then checks role and ownership. The UI may hide a button. Convex still rejects the call. Users can change only their own listings and the requests that involve them. Admins can view all loans, remove any listing, and toggle Trusted Lender. Admins cannot approve another lender's request.

**Bidirectional HMAC.** Convex and n8n sign `<timestamp>.<METHOD>.<path>.<body>` with HMAC-SHA256. Requests carry `X-LendLoop-Signature` and `X-LendLoop-Timestamp`. Verifiers reject timestamps outside a five-minute window and compare signatures in constant time.

**Idempotent write-backs.** Notification and reminder receipts include a deterministic key. Convex stores the key in the same mutation that writes the activity event. A retry returns the original result and does not create a second event.

**Secrets.** Workflow JSON references `$env` values only. The shared secret lives in Convex env and the n8n container environment.

**Error workflow.** Failed n8n executions trigger **LendLoop Error Handler**, which logs the failure and records an automation error in Convex.

## Tests and checks

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

`npm test` runs the Vitest suite and validates the exported n8n workflow files.

## Production changes

Before running LendLoop for a real neighborhood, change the following:

- Store Clerk, Convex, and n8n secrets in a managed secret store and rotate `LENDLOOP_WEBHOOK_SECRET` on a schedule.
- Put n8n behind HTTPS, bind it to localhost or a private network, and switch n8n from SQLite to Postgres.
- Add rate limiting on public Convex queries and n8n HTTP endpoints.
- Send application errors to Sentry or Datadog, and ship Convex and n8n logs to the same place.
- Add a dead-letter queue or failed-execution table for webhook deliveries that exhaust retries.
- Set a Content Security Policy and the usual security headers on the Next.js app.
- Back up Convex data and keep an audit trail for admin listing removals and Trusted Lender changes.
- Replace the n8n log nodes with email or SMS, and keep the same minimal field filter.
