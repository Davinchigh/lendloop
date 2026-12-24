import { v } from "convex/values";
import type { Doc, Id } from "./_generated/dataModel";
import { internal } from "./_generated/api";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import { internalQuery, mutation, query } from "./_generated/server";
import { requireCurrentUser, toActor } from "./auth";
import { assertValidDateRange, rangesOverlap } from "./lib/dates";
import { fail } from "./lib/errors";
import { assertTransition } from "./lib/loans";
import {
  assertCanCancelRequest,
  assertCanManageIncoming,
  assertCanRequestTool,
} from "./lib/rbac";
import { isToolAvailable } from "./tools";

const LIST_LIMIT = 200;

export const request = mutation({
  args: {
    toolId: v.id("tools"),
    startDate: v.string(),
    endDate: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const tool = await ctx.db.get("tools", args.toolId);
    if (!tool) {
      fail("Tool not found");
    }

    assertCanRequestTool(toActor(user), tool.ownerId);
    assertValidDateRange(args.startDate, args.endDate);

    if (!(await isToolAvailable(ctx, tool._id))) {
      fail("This tool is not available");
    }
    await assertNoApprovedOverlap(ctx, tool._id, args.startDate, args.endDate);

    const now = Date.now();
    const loanId = await ctx.db.insert("loans", {
      toolId: tool._id,
      borrowerId: user._id,
      lenderId: tool.ownerId,
      startDate: args.startDate,
      endDate: args.endDate,
      status: "pending",
      createdAt: now,
      updatedAt: now,
    });

    await scheduleLoanEvent(ctx, loanId, "pending");
    return loanId;
  },
});

export const cancel = mutation({
  args: { loanId: v.id("loans") },
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const loan = await requireLoan(ctx, args.loanId);
    assertCanCancelRequest(toActor(user), loan.borrowerId, loan.status);
    await transitionLoan(ctx, loan, "cancelled");
  },
});

export const approve = mutation({
  args: { loanId: v.id("loans") },
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const loan = await requireLoan(ctx, args.loanId);
    assertCanManageIncoming(toActor(user), loan.lenderId);
    assertTransition(loan.status, "approved");
    await assertNoApprovedOverlap(
      ctx,
      loan.toolId,
      loan.startDate,
      loan.endDate,
      loan._id,
    );
    await transitionLoan(ctx, loan, "approved");
  },
});

export const decline = mutation({
  args: { loanId: v.id("loans") },
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const loan = await requireLoan(ctx, args.loanId);
    assertCanManageIncoming(toActor(user), loan.lenderId);
    await transitionLoan(ctx, loan, "declined");
  },
});

export const markReturned = mutation({
  args: { loanId: v.id("loans") },
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const loan = await requireLoan(ctx, args.loanId);
    assertCanManageIncoming(toActor(user), loan.lenderId);
    await transitionLoan(ctx, loan, "returned");
  },
});

export const listMine = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireCurrentUser(ctx);
    const loans = await ctx.db
      .query("loans")
      .withIndex("by_borrowerId", (query) => query.eq("borrowerId", user._id))
      .take(LIST_LIMIT);
    return await Promise.all(loans.map((loan) => toLoanCard(ctx, loan)));
  },
});

export const listIncoming = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireCurrentUser(ctx);
    const loans = await ctx.db
      .query("loans")
      .withIndex("by_lenderId", (query) => query.eq("lenderId", user._id))
      .take(LIST_LIMIT);
    return await Promise.all(loans.map((loan) => toLoanCard(ctx, loan)));
  },
});

export const getNotificationContext = internalQuery({
  args: { loanId: v.id("loans") },
  handler: async (ctx, args) => {
    const loan = await ctx.db.get("loans", args.loanId);
    if (!loan) {
      return null;
    }

    const tool = await ctx.db.get("tools", loan.toolId);
    const borrower = await ctx.db.get("users", loan.borrowerId);
    const lender = await ctx.db.get("users", loan.lenderId);
    if (!tool || !borrower || !lender) {
      return null;
    }

    const recipientDisplayName =
      loan.status === "pending" ? lender.displayName : borrower.displayName;

    return {
      loanId: loan._id,
      toolName: tool.name,
      status: loan.status,
      startDate: loan.startDate,
      endDate: loan.endDate,
      recipientDisplayName,
    };
  },
});

export const listOverdueApproved = internalQuery({
  args: { today: v.string() },
  handler: async (ctx, args) => {
    const approved = await ctx.db
      .query("loans")
      .withIndex("by_status", (query) => query.eq("status", "approved"))
      .take(LIST_LIMIT);

    const overdue = [];
    for (const loan of approved) {
      if (loan.endDate >= args.today) {
        continue;
      }
      const tool = await ctx.db.get("tools", loan.toolId);
      const borrower = await ctx.db.get("users", loan.borrowerId);
      if (!tool || !borrower) {
        continue;
      }
      overdue.push({
        loanId: loan._id,
        toolName: tool.name,
        startDate: loan.startDate,
        endDate: loan.endDate,
        borrowerDisplayName: borrower.displayName,
      });
    }
    return overdue;
  },
});

async function transitionLoan(
  ctx: MutationCtx,
  loan: Doc<"loans">,
  nextStatus: Doc<"loans">["status"],
): Promise<void> {
  assertTransition(loan.status, nextStatus);
  await ctx.db.patch("loans", loan._id, {
    status: nextStatus,
    updatedAt: Date.now(),
  });
  await scheduleLoanEvent(ctx, loan._id, nextStatus);
}

async function scheduleLoanEvent(
  ctx: MutationCtx,
  loanId: Id<"loans">,
  status: Doc<"loans">["status"],
): Promise<void> {
  await ctx.scheduler.runAfter(0, internal.notifications.dispatchLoanEvent, {
    loanId,
    status,
  });
}

async function requireLoan(ctx: MutationCtx, loanId: Id<"loans">) {
  const loan = await ctx.db.get("loans", loanId);
  if (!loan) {
    fail("Loan not found");
  }
  return loan;
}

async function assertNoApprovedOverlap(
  ctx: QueryCtx | MutationCtx,
  toolId: Id<"tools">,
  startDate: string,
  endDate: string,
  ignoreLoanId?: Id<"loans">,
): Promise<void> {
  const loans = await ctx.db
    .query("loans")
    .withIndex("by_toolId", (query) => query.eq("toolId", toolId))
    .take(LIST_LIMIT);

  const conflict = loans.find(
    (loan) =>
      loan.status === "approved" &&
      loan._id !== ignoreLoanId &&
      rangesOverlap(startDate, endDate, loan.startDate, loan.endDate),
  );

  if (conflict) {
    fail("Those dates overlap an approved loan");
  }
}

async function toLoanCard(ctx: QueryCtx, loan: Doc<"loans">) {
  const tool = await ctx.db.get("tools", loan.toolId);
  const borrower = await ctx.db.get("users", loan.borrowerId);
  const lender = await ctx.db.get("users", loan.lenderId);
  const events = await ctx.db
    .query("automationEvents")
    .withIndex("by_loanId", (query) => query.eq("loanId", loan._id))
    .take(20);
  const latest = events.sort((left, right) => right.createdAt - left.createdAt)[0];

  return {
    _id: loan._id,
    toolName: tool?.name ?? "Removed tool",
    startDate: loan.startDate,
    endDate: loan.endDate,
    status: loan.status,
    borrowerDisplayName: borrower?.displayName ?? "Neighbor",
    lenderDisplayName: lender?.displayName ?? "Neighbor",
    latestActivity: latest
      ? { message: latest.message, createdAt: latest.createdAt }
      : null,
  };
}
