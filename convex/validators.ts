import { v } from "convex/values";

export const categoryValidator = v.union(
  v.literal("Power Tools"),
  v.literal("Garden"),
  v.literal("Kitchen"),
  v.literal("Camping"),
  v.literal("Home"),
  v.literal("Outdoor"),
);

export const conditionValidator = v.union(
  v.literal("Like New"),
  v.literal("Good"),
  v.literal("Fair"),
);

export const loanStatusValidator = v.union(
  v.literal("pending"),
  v.literal("approved"),
  v.literal("declined"),
  v.literal("returned"),
  v.literal("cancelled"),
);

export const roleValidator = v.union(v.literal("admin"), v.literal("user"));

export const automationEventTypeValidator = v.union(
  v.literal("notification"),
  v.literal("reminder"),
  v.literal("error"),
);

export const automationEventStatusValidator = v.union(
  v.literal("sent"),
  v.literal("failed"),
  v.literal("logged"),
  v.literal("skipped"),
);
