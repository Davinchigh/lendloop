import type { LoanStatus } from "./constants";
import { fail } from "./errors";

const ALLOWED_TRANSITIONS: Record<LoanStatus, readonly LoanStatus[]> = {
  pending: ["approved", "declined", "cancelled"],
  approved: ["returned"],
  declined: [],
  returned: [],
  cancelled: [],
};

export function canTransition(from: LoanStatus, to: LoanStatus): boolean {
  return ALLOWED_TRANSITIONS[from].includes(to);
}

export function assertTransition(from: LoanStatus, to: LoanStatus): void {
  if (!canTransition(from, to)) {
    fail(`Invalid loan transition from ${from} to ${to}`);
  }
}

export function isTerminalStatus(status: LoanStatus): boolean {
  return ALLOWED_TRANSITIONS[status].length === 0;
}

export function isOpenLoan(status: LoanStatus): boolean {
  return status === "pending" || status === "approved";
}
