import type { LoanStatus } from "./constants";

export function notificationIdempotencyKey(
  loanId: string,
  status: LoanStatus,
): string {
  return `notify:${loanId}:${status}`;
}

export function reminderIdempotencyKey(loanId: string, utcDate: string): string {
  return `overdue:${loanId}:${utcDate}`;
}

export function errorIdempotencyKey(
  workflow: string,
  executionId: string,
): string {
  return `error:${workflow}:${executionId}`;
}
