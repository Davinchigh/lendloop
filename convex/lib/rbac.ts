import type { LoanStatus, UserRole } from "./constants";
import { fail } from "./errors";

export type Actor = {
  id: string;
  role: UserRole;
};

export function assertCanCreateListing(
  actor: Actor | null,
): asserts actor is Actor {
  if (!actor) {
    fail("Unauthenticated");
  }
}

export function assertCanEditListing(actor: Actor, ownerId: string): void {
  if (actor.id !== ownerId) {
    fail("Forbidden: you can only edit your own listings");
  }
}

export function assertCanDeleteListing(actor: Actor, ownerId: string): void {
  if (actor.role === "admin") {
    return;
  }
  if (actor.id !== ownerId) {
    fail("Forbidden: you can only delete your own listings");
  }
}

export function assertCanRequestTool(actor: Actor, ownerId: string): void {
  if (actor.id === ownerId) {
    fail("You cannot borrow your own tool");
  }
}

export function assertCanCancelRequest(
  actor: Actor,
  borrowerId: string,
  status: LoanStatus,
): void {
  if (actor.id !== borrowerId) {
    fail("Forbidden: you can only cancel your own requests");
  }
  if (status !== "pending") {
    fail("Only pending requests can be cancelled");
  }
}

export function assertCanManageIncoming(actor: Actor, lenderId: string): void {
  if (actor.id !== lenderId) {
    fail("Forbidden: only the lender can act on this request");
  }
}

export function assertAdmin(actor: Actor): void {
  if (actor.role !== "admin") {
    fail("Forbidden: admin role required");
  }
}

export function assertCanViewLoan(
  actor: Actor,
  borrowerId: string,
  lenderId: string,
): void {
  if (actor.role === "admin") {
    return;
  }
  if (actor.id !== borrowerId && actor.id !== lenderId) {
    fail("Forbidden: you cannot view this loan");
  }
}
