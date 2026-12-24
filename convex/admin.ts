import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireAdmin } from "./auth";
import { fail } from "./lib/errors";
import { deleteToolAndPendingLoans } from "./tools";

const LIST_LIMIT = 200;

export const listLoans = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const loans = await ctx.db.query("loans").take(LIST_LIMIT);
    const rows = [];

    for (const loan of loans) {
      const tool = await ctx.db.get("tools", loan.toolId);
      const borrower = await ctx.db.get("users", loan.borrowerId);
      const lender = await ctx.db.get("users", loan.lenderId);
      rows.push({
        _id: loan._id,
        toolId: loan.toolId,
        toolName: tool?.name ?? "Removed tool",
        status: loan.status,
        startDate: loan.startDate,
        endDate: loan.endDate,
        borrowerDisplayName: borrower?.displayName ?? "Neighbor",
        lenderDisplayName: lender?.displayName ?? "Neighbor",
      });
    }

    return rows.sort((left, right) =>
      right.startDate.localeCompare(left.startDate),
    );
  },
});

export const listTools = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const tools = await ctx.db.query("tools").take(LIST_LIMIT);
    const rows = [];

    for (const tool of tools) {
      const owner = await ctx.db.get("users", tool.ownerId);
      rows.push({
        _id: tool._id,
        name: tool.name,
        category: tool.category,
        ownerId: tool.ownerId,
        ownerDisplayName: owner?.displayName ?? "Neighbor",
        trustedLender: owner?.trustedLender ?? false,
      });
    }

    return rows;
  },
});

export const removeListing = mutation({
  args: { toolId: v.id("tools") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const tool = await ctx.db.get("tools", args.toolId);
    if (!tool) {
      fail("Tool not found");
    }
    await deleteToolAndPendingLoans(ctx, tool._id);
  },
});

export const setTrustedLender = mutation({
  args: {
    userId: v.id("users"),
    trustedLender: v.boolean(),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const user = await ctx.db.get("users", args.userId);
    if (!user) {
      fail("User not found");
    }
    await ctx.db.patch("users", user._id, { trustedLender: args.trustedLender });
  },
});
