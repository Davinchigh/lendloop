import { mutation, query } from "./_generated/server";
import { fail } from "./lib/errors";
import {
  getCurrentUser,
  requireIdentity,
  shouldPromoteToAdmin,
} from "./auth";

const LIST_LIMIT = 200;

export const current = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);
    if (!user) {
      return null;
    }

    return {
      _id: user._id,
      displayName: user.displayName,
      role: user.role,
      trustedLender: user.trustedLender,
    };
  },
});

export const ensureCurrentUser = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await requireIdentity(ctx);
    const existing = await ctx.db
      .query("users")
      .withIndex("by_tokenIdentifier", (query) =>
        query.eq("tokenIdentifier", identity.tokenIdentifier),
      )
      .unique();

    const displayName =
      identity.name?.trim() || identity.nickname?.trim() || "Neighbor";
    const email = identity.email?.toLowerCase();
    const promote = shouldPromoteToAdmin(email, existing?.role ?? "user");

    if (existing) {
      await ctx.db.patch("users", existing._id, {
        displayName,
        email,
        role: promote ? "admin" : existing.role,
      });
      return existing._id;
    }

    return await ctx.db.insert("users", {
      tokenIdentifier: identity.tokenIdentifier,
      clerkId: identity.subject,
      displayName,
      email,
      role: promote ? "admin" : "user",
      trustedLender: false,
    });
  },
});

export const listLenders = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);
    if (!user || user.role !== "admin") {
      fail("Forbidden: admin role required");
    }

    const users = await ctx.db.query("users").take(LIST_LIMIT);
    return users.map((lender) => ({
      _id: lender._id,
      displayName: lender.displayName,
      role: lender.role,
      trustedLender: lender.trustedLender,
    }));
  },
});
