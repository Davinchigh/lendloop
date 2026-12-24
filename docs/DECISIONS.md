# LendLoop design decisions

This file records the choices that are easy to reverse in code and expensive to reverse in a review. Each entry states the decision, the reason, and the tradeoff.

## 1. Convex as the application server

**Decision.** All reads and writes go through Convex queries, mutations, actions, and HTTP actions. Next.js does not own a second API layer.

**Why.** The assignment requires Convex for data and backend functions. Putting authorization next to the data avoids a split brain where a Next.js route checks a role and a Convex mutation forgets to.

**Tradeoff.** Reviewers need a Convex deployment (or Convex's local backend) to exercise live data. The UI still builds and renders a setup screen without keys.

## 2. Clerk for authentication, Convex for authorization

**Decision.** Clerk handles sign-in. Convex stores `role` and `trustedLender` and enforces every permission.

**Why.** Clerk is the required identity provider. Roles that live only in Clerk metadata are harder to query for an admin console and easier to drift from the data model. A Convex `users` table gives RBAC a single lookup.

**Tradeoff.** Profiles must be synced after sign-in. The app calls `users.ensureCurrentUser` once the Convex session is ready.

## 3. One `loans` table for requests and loans

**Decision.** A borrow request is a loan in `pending` status. Approval, decline, cancel, and return are status transitions on the same document.

**Why.** The product language treats a request as the start of a loan. Two tables would duplicate dates, parties, and status, then need a join on every card.

**Tradeoff.** Queries that want "open requests" filter by status. That is cheaper than keeping two collections consistent.

## 4. Copy `lenderId` onto the loan

**Decision.** When a request is created, the loan stores the tool owner's user id.

**Why.** Incoming-request authorization should not fail open if a listing is later removed. The lender on the loan is the person who must approve or decline.

**Tradeoff.** If listing ownership ever became transferable, existing loans would keep the original lender. That is the safer default for an in-flight loan.

## 5. Public projection in the query

**Decision.** The unauthenticated tools query returns only `name` and `category`.

**Why.** UI filtering is not a security boundary. A curious visitor can call the Convex query directly. Data minimization has to happen before the response leaves the server.

**Tradeoff.** The public page cannot show condition or description. Signed-in neighbors see those fields on `/tools`.

## 6. Inclusive date overlap

**Decision.** Two approved loans overlap if each starts on or before the other ends.

**Why.** A tool cannot be with two borrowers on the same calendar day. Exclusive end dates are easy to get wrong in a neighborhood product.

**Tradeoff.** Back-to-back loans need a one-day gap. The UI date inputs make that visible.

## 7. Pending requests do not reserve the tool

**Decision.** Availability means "no approved loan". Several pending requests may exist for the same tool.

**Why.** A lender should be able to choose among requests. Hiding the tool at first request would let one neighbor block everyone else.

**Tradeoff.** A lender can approve only one overlapping request. Later approvals fail the overlap check.

## 8. HMAC-SHA256 with timestamp and path

**Decision.** Both Convex and n8n sign `<timestamp>.<METHOD>.<path>.<body>` and send `X-LendLoop-Signature` plus `X-LendLoop-Timestamp`.

**Why.** A shared secret in a header is not enough. Binding method and path stops a captured signature from being replayed against a different endpoint. The timestamp window limits replay of the same request.

**Tradeoff.** Both sides must agree on the exact path and raw body. Workflows enable raw body capture on the webhook for that reason.

## 9. Constant-time signature comparison

**Decision.** Signature checks compare every character and do not return early on the first mismatch.

**Why.** Early-exit string compare can leak how much of a signature was correct. The cost is negligible for hex digests.

**Tradeoff.** Length mismatches still return false immediately. That leaks length, which is already fixed for SHA-256 hex.

## 10. Idempotency keys on write-back

**Decision.** Notification and reminder receipts carry a deterministic key. Convex stores the key and ignores duplicates.

**Why.** n8n retries HTTP nodes. Without idempotency, a timeout after a successful write would create duplicate activity rows and duplicate "reminder sent" labels.

**Tradeoff.** Keys must be stable. Reminder keys include the loan id and the UTC date so a new day can send a new reminder.

## 11. Notifications are asynchronous

**Decision.** Loan mutations schedule a notification action. They do not wait for n8n.

**Why.** A neighbor approving a request should not fail because a webhook is slow. The loan is the source of truth. Automation activity is a side effect.

**Tradeoff.** The UI may show a loan before "Notification sent" appears. That is preferable to rolling back a real-world approval.

## 12. Log notifications instead of sending email

**Decision.** The exported workflows log a minimal notification payload. They do not call a mail API.

**Why.** The assignment asks for notification workflows and minimal fields. A mail provider would add secrets and a third-party account that a reviewer may not have.

**Tradeoff.** A production deployment should replace the log node with email or SMS and keep the same field filter.

## 13. Admin bootstrap by email allowlist

**Decision.** `LENDLOOP_ADMIN_EMAILS` on the Convex deployment promotes matching users to `admin` during profile sync.

**Why.** The take-home needs a way to become admin without a seed script that writes roles from the client.

**Tradeoff.** Email must be present on the Clerk identity. The allowlist is a deployment secret, not a frontend env var.

## 14. Admin powers stay narrow

**Decision.** Admins can view all loans, remove any listing, and toggle Trusted Lender. They cannot approve another lender's request.

**Why.** The assignment lists those three admin capabilities. Expanding admin into loan decisions would blur ownership.

**Tradeoff.** Support staff cannot unblock a stuck request unless they own the tool. A later role could add that with an audit log.

## 15. Pure domain modules under `convex/lib`

**Decision.** Date rules, overlap, the loan state machine, RBAC predicates, public projection, and idempotency key format live in files with no Convex imports.

**Why.** Those rules are the assignment's test targets. Pure functions are easy to unit test and easy to walk through in an interview.

**Tradeoff.** Convex functions must remember to call the helpers. Tests also read the function source to confirm the guards are used.

## 16. Graceful unconfigured environment

**Decision.** If Clerk or Convex public keys are missing, the app renders setup instructions.

**Why.** A reviewer may clone the repo before creating accounts. A hard crash on missing env vars looks like a broken app.

**Tradeoff.** The setup screen is extra UI. It is isolated in one component and one layout branch.

## 17. Self-hosted n8n with SQLite for local use

**Decision.** `docker-compose.yml` runs a single n8n container with a named volume. Postgres is documented as a production change, not the local default.

**Why.** The assignment asks for local self-hosted n8n. SQLite keeps `docker compose up` to one service.

**Tradeoff.** SQLite is not the production database. The README production section covers Postgres, backups, and secret rotation.

## 18. No unique constraint reliance

**Decision.** Idempotency uses an explicit `idempotencyKeys` table written in the same mutation as the event.

**Why.** Convex mutations are transactional, but uniqueness is an application concern. Checking then inserting in one mutation prevents duplicate events under retry.

**Tradeoff.** The table grows with automation traffic. A production job can archive keys older than the retry window plus a safety margin.
