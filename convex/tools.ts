import { v } from "convex/values";
import type { Doc, Id } from "./_generated/dataModel";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import { mutation, query } from "./_generated/server";
import { requireCurrentUser, toActor } from "./auth";
import { fail } from "./lib/errors";
import { toPublicTool } from "./lib/projection";
import {
  assertCanCreateListing,
  assertCanDeleteListing,
  assertCanEditListing,
} from "./lib/rbac";
import { categoryValidator, conditionValidator } from "./validators";

const LIST_LIMIT = 200;

const listingFields = {
  name: v.string(),
  category: categoryValidator,
  condition: conditionValidator,
  description: v.string(),
};

export const listPublicAvailable = query({
  args: {},
  handler: async (ctx) => {
    const tools = await ctx.db.query("tools").take(LIST_LIMIT);
    const available: Array<{ name: string; category: Doc<"tools">["category"] }> =
      [];

    for (const tool of tools) {
      if (await isToolAvailable(ctx, tool._id)) {
        available.push(toPublicTool(tool));
      }
    }

    return available.sort((left, right) => left.name.localeCompare(right.name));
  },
});

export const listBoard = query({
  args: {
    category: v.optional(categoryValidator),
  },
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const tools = args.category
      ? await ctx.db
          .query("tools")
          .withIndex("by_category", (query) =>
            query.eq("category", args.category!),
          )
          .take(LIST_LIMIT)
      : await ctx.db.query("tools").take(LIST_LIMIT);

    const rows = [];
    for (const tool of tools) {
      const owner = await ctx.db.get("users", tool.ownerId);
      rows.push({
        _id: tool._id,
        name: tool.name,
        category: tool.category,
        condition: tool.condition,
        description: tool.description,
        available: await isToolAvailable(ctx, tool._id),
        isOwn: tool.ownerId === user._id,
        lenderDisplayName: owner?.displayName ?? "Neighbor",
        trustedLender: owner?.trustedLender ?? false,
      });
    }

    return rows.sort((left, right) => left.name.localeCompare(right.name));
  },
});

export const listMine = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireCurrentUser(ctx);
    const tools = await ctx.db
      .query("tools")
      .withIndex("by_ownerId", (query) => query.eq("ownerId", user._id))
      .take(LIST_LIMIT);

    const rows = [];
    for (const tool of tools) {
      rows.push({
        _id: tool._id,
        name: tool.name,
        category: tool.category,
        condition: tool.condition,
        description: tool.description,
        available: await isToolAvailable(ctx, tool._id),
      });
    }
    return rows;
  },
});

export const create = mutation({
  args: listingFields,
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    assertCanCreateListing(toActor(user));
    assertListingText(args.name, args.description);

    return await ctx.db.insert("tools", {
      ownerId: user._id,
      name: args.name.trim(),
      category: args.category,
      condition: args.condition,
      description: args.description.trim(),
      createdAt: Date.now(),
    });
  },
});

export const update = mutation({
  args: {
    toolId: v.id("tools"),
    ...listingFields,
  },
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const tool = await requireTool(ctx, args.toolId);
    assertCanEditListing(toActor(user), tool.ownerId);
    assertListingText(args.name, args.description);

    await ctx.db.patch("tools", tool._id, {
      name: args.name.trim(),
      category: args.category,
      condition: args.condition,
      description: args.description.trim(),
    });
  },
});

export const remove = mutation({
  args: { toolId: v.id("tools") },
  handler: async (ctx, args) => {
    const user = await requireCurrentUser(ctx);
    const tool = await requireTool(ctx, args.toolId);
    assertCanDeleteListing(toActor(user), tool.ownerId);
    await deleteToolAndPendingLoans(ctx, tool._id);
  },
});

export async function isToolAvailable(
  ctx: QueryCtx | MutationCtx,
  toolId: Id<"tools">,
): Promise<boolean> {
  const loans = await ctx.db
    .query("loans")
    .withIndex("by_toolId", (query) => query.eq("toolId", toolId))
    .take(LIST_LIMIT);
  return !loans.some((loan) => loan.status === "approved");
}

async function requireTool(ctx: MutationCtx, toolId: Id<"tools">) {
  const tool = await ctx.db.get("tools", toolId);
  if (!tool) {
    fail("Tool not found");
  }
  return tool;
}

function assertListingText(name: string, description: string): void {
  if (name.trim().length < 2) {
    fail("Tool name must be at least 2 characters");
  }
  if (description.trim().length < 8) {
    fail("Description must be at least 8 characters");
  }
}

export async function deleteToolAndPendingLoans(
  ctx: MutationCtx,
  toolId: Id<"tools">,
): Promise<void> {
  const loans = await ctx.db
    .query("loans")
    .withIndex("by_toolId", (query) => query.eq("toolId", toolId))
    .take(LIST_LIMIT);

  if (loans.some((loan) => loan.status === "approved")) {
    fail("Cannot remove a tool with an approved loan");
  }

  for (const loan of loans) {
    if (loan.status === "pending") {
      await ctx.db.patch("loans", loan._id, {
        status: "cancelled",
        updatedAt: Date.now(),
      });
    }
  }

  await ctx.db.delete("tools", toolId);
}
