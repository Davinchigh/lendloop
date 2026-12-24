import { describe, expect, it } from "vitest";
import {
  notificationIdempotencyKey,
  reminderIdempotencyKey,
} from "../convex/lib/idempotency";
import { toPublicTool } from "../convex/lib/projection";

describe("idempotency keys", () => {
  it("builds a stable reminder key for a loan and UTC date", () => {
    expect(reminderIdempotencyKey("loan_123", "2026-12-24")).toBe(
      "overdue:loan_123:2026-12-24",
    );
    expect(reminderIdempotencyKey("loan_123", "2026-12-24")).toBe(
      reminderIdempotencyKey("loan_123", "2026-12-24"),
    );
  });

  it("builds a stable notification key for a loan status", () => {
    expect(notificationIdempotencyKey("loan_123", "approved")).toBe(
      "notify:loan_123:approved",
    );
  });
});

describe("public projection", () => {
  it("returns only name and category", () => {
    const projected = toPublicTool({
      name: "Drill",
      category: "Power Tools",
      ownerId: "user_1",
      description: "Cordless drill",
      condition: "Good",
      email: "owner@example.com",
    });

    expect(projected).toEqual({ name: "Drill", category: "Power Tools" });
    expect(Object.keys(projected).sort()).toEqual(["category", "name"]);
  });
});
