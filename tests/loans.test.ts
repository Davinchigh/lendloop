import { describe, expect, it } from "vitest";
import {
  assertValidDateRange,
  rangesOverlap,
} from "../convex/lib/dates";
import { assertTransition, canTransition } from "../convex/lib/loans";

describe("loan state machine", () => {
  it("allows the legal transitions", () => {
    expect(canTransition("pending", "approved")).toBe(true);
    expect(canTransition("pending", "declined")).toBe(true);
    expect(canTransition("pending", "cancelled")).toBe(true);
    expect(canTransition("approved", "returned")).toBe(true);
  });

  it("rejects illegal transitions", () => {
    expect(() => assertTransition("pending", "returned")).toThrow(
      "Invalid loan transition from pending to returned",
    );
    expect(() => assertTransition("declined", "approved")).toThrow(
      "Invalid loan transition from declined to approved",
    );
    expect(() => assertTransition("returned", "approved")).toThrow(
      "Invalid loan transition from returned to approved",
    );
  });
});

describe("date validation and overlap", () => {
  it("accepts a valid future range", () => {
    expect(() =>
      assertValidDateRange("2026-12-25", "2026-12-27", "2026-12-24"),
    ).not.toThrow();
  });

  it("rejects inverted, invalid, and past ranges", () => {
    expect(() =>
      assertValidDateRange("2026-12-27", "2026-12-25", "2026-12-24"),
    ).toThrow("Start date must be on or before end date");
    expect(() =>
      assertValidDateRange("2026-13-01", "2026-13-02", "2026-12-24"),
    ).toThrow("Dates must use YYYY-MM-DD");
    expect(() =>
      assertValidDateRange("2026-12-20", "2026-12-21", "2026-12-24"),
    ).toThrow("Start date cannot be in the past");
  });

  it("treats overlapping approved ranges as conflicts", () => {
    expect(rangesOverlap("2026-12-25", "2026-12-27", "2026-12-27", "2026-12-28")).toBe(
      true,
    );
    expect(rangesOverlap("2026-12-25", "2026-12-26", "2026-12-27", "2026-12-28")).toBe(
      false,
    );
  });
});
