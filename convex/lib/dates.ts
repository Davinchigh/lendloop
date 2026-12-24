import { fail } from "./errors";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function isIsoDate(value: string): boolean {
  if (!ISO_DATE.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day));

  return (
    utc.getUTCFullYear() === year &&
    utc.getUTCMonth() === month - 1 &&
    utc.getUTCDate() === day
  );
}

export function todayUtc(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function assertValidDateRange(
  startDate: string,
  endDate: string,
  today: string = todayUtc(),
): void {
  if (!isIsoDate(startDate) || !isIsoDate(endDate)) {
    fail("Dates must use YYYY-MM-DD");
  }
  if (startDate > endDate) {
    fail("Start date must be on or before end date");
  }
  if (startDate < today) {
    fail("Start date cannot be in the past");
  }
}

export function rangesOverlap(
  startA: string,
  endA: string,
  startB: string,
  endB: string,
): boolean {
  return startA <= endB && startB <= endA;
}

export function isOverdue(endDate: string, today: string = todayUtc()): boolean {
  return endDate < today;
}
