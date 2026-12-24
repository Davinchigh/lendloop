import { v } from "convex/values";
import { internalMutation, query } from "./_generated/server";
import { requireCurrentUser, toActor } from "./auth";
import { fail } from "./lib/errors";
import { assertCanViewLoan } from "./lib/rbac";
import {
  automationEventStatusValidator,
  automationEventTypeValidator,
} from "./validators";

const EVENT_LIMIT = 50;

export const listForLoan = query({
  args: { loanId: v.id("loans") },
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const loan = await ctx.db.get("loans", args.loanId);
    if (!loan) {
      fail("Loan not found");
    }

    assertCanViewLoan(toActor(user), loan.borrowerId, loan.lenderId);

    const events = await ctx.db
      .query("automationEvents")
      .withIndex("by_loanId", (query) => query.eq("loanId", args.loanId))
      .take(EVENT_LIMIT);

    return events
      .sort((left, right) => right.createdAt - left.createdAt)
      .map((event) => ({
        _id: event._id,
        type: event.type,
        status: event.status,
        message: event.message,
        createdAt: event.createdAt,
      }));
  },
});

export const recordEvent = internalMutation({
  args: {
    loanId: v.optional(v.id("loans")),
    type: automationEventTypeValidator,
    status: automationEventStatusValidator,
    message: v.string(),
    idempotencyKey: v.string(),
  },
  handler: async (ctx, args) => {
    const existingKey = await ctx.db
      .query("idempotencyKeys")
      .withIndex("by_key", (query) => query.eq("key", args.idempotencyKey))
      .unique();

    if (existingKey) {
      const existingEvent = await ctx.db
        .query("automationEvents")
        .withIndex("by_idempotencyKey", (query) =>
          query.eq("idempotencyKey", args.idempotencyKey),
        )
        .unique();
      return {
        duplicate: true,
        eventId: existingEvent?._id ?? null,
      };
    }

    await ctx.db.insert("idempotencyKeys", {
      key: args.idempotencyKey,
      createdAt: Date.now(),
    });

    const eventId = await ctx.db.insert("automationEvents", {
      loanId: args.loanId,
      type: args.type,
      status: args.status,
      message: args.message,
      idempotencyKey: args.idempotencyKey,
      createdAt: Date.now(),
    });

    return { duplicate: false, eventId };
  },
});
