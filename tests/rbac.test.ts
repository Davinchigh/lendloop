import { describe, expect, it } from "vitest";
import {
  assertAdmin,
  assertCanCancelRequest,
  assertCanDeleteListing,
  assertCanEditListing,
  assertCanManageIncoming,
  assertCanRequestTool,
  assertCanViewLoan,
} from "../convex/lib/rbac";

const owner = { id: "owner", role: "user" as const };
const borrower = { id: "borrower", role: "user" as const };
const stranger = { id: "stranger", role: "user" as const };
const admin = { id: "admin", role: "admin" as const };

describe("RBAC helpers", () => {
  it("lets owners edit their listings and blocks everyone else", () => {
    expect(() => assertCanEditListing(owner, "owner")).not.toThrow();
    expect(() => assertCanEditListing(stranger, "owner")).toThrow(
      "Forbidden: you can only edit your own listings",
    );
    expect(() => assertCanEditListing(admin, "owner")).toThrow(
      "Forbidden: you can only edit your own listings",
    );
  });

  it("lets owners and admins delete listings", () => {
    expect(() => assertCanDeleteListing(owner, "owner")).not.toThrow();
    expect(() => assertCanDeleteListing(admin, "owner")).not.toThrow();
    expect(() => assertCanDeleteListing(stranger, "owner")).toThrow(
      "Forbidden: you can only delete your own listings",
    );
  });

  it("blocks borrowing your own tool", () => {
    expect(() => assertCanRequestTool(owner, "owner")).toThrow(
      "You cannot borrow your own tool",
    );
    expect(() => assertCanRequestTool(borrower, "owner")).not.toThrow();
  });

  it("lets only the borrower cancel a pending request", () => {
    expect(() =>
      assertCanCancelRequest(borrower, "borrower", "pending"),
    ).not.toThrow();
    expect(() =>
      assertCanCancelRequest(stranger, "borrower", "pending"),
    ).toThrow("Forbidden: you can only cancel your own requests");
    expect(() =>
      assertCanCancelRequest(borrower, "borrower", "approved"),
    ).toThrow("Only pending requests can be cancelled");
  });

  it("lets only the lender manage incoming requests", () => {
    expect(() => assertCanManageIncoming(owner, "owner")).not.toThrow();
    expect(() => assertCanManageIncoming(admin, "owner")).toThrow(
      "Forbidden: only the lender can act on this request",
    );
  });

  it("restricts admin-only actions and loan visibility", () => {
    expect(() => assertAdmin(admin)).not.toThrow();
    expect(() => assertAdmin(owner)).toThrow("Forbidden: admin role required");
    expect(() => assertCanViewLoan(admin, "borrower", "owner")).not.toThrow();
    expect(() => assertCanViewLoan(stranger, "borrower", "owner")).toThrow(
      "Forbidden: you cannot view this loan",
    );
  });
});
