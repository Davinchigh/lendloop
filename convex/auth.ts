import type { Doc } from "./_generated/dataModel";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import { env } from "./_generated/server";
import { fail } from "./lib/errors";
import { assertAdmin, type Actor } from "./lib/rbac";

type AuthCtx = QueryCtx | MutationCtx;

export async function requireIdentity(ctx: AuthCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) {
    fail("Unauthenticated");
  }
  return identity;
}

export async function getCurrentUser(
  ctx: AuthCtx,
): Promise<Doc<"users"> | null> {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) {
    return null;
  }

  return await ctx.db
    .query("users")
    .withIndex("by_tokenIdentifier", (query) =>
      query.eq("tokenIdentifier", identity.tokenIdentifier),
    )
    .unique();
}

export async function requireCurrentUser(ctx: AuthCtx): Promise<Doc<"users">> {
  await requireIdentity(ctx);
  const user = await getCurrentUser(ctx);
  if (!user) {
    fail("User profile not found");
  }
  return user;
}

export async function requireAdmin(ctx: AuthCtx): Promise<Doc<"users">> {
  const user = await requireCurrentUser(ctx);
  assertAdmin(toActor(user));
  return user;
}

export function toActor(user: Doc<"users">): Actor {
  return { id: user._id, role: user.role };
}

export function adminEmailsFromEnv(
  raw: string | undefined = env.LENDLOOP_ADMIN_EMAILS,
): string[] {
  if (!raw) {
    return [];
  }
  return raw
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function shouldPromoteToAdmin(
  email: string | undefined,
  currentRole: "admin" | "user",
  allowlist: string[] = adminEmailsFromEnv(),
): boolean {
  if (currentRole === "admin") {
    return true;
  }
  if (!email) {
    return false;
  }
  return allowlist.includes(email.toLowerCase());
}
