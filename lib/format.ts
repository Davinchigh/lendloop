export function formatRelativeTime(
  timestamp: number,
  now: number = Date.now(),
): string {
  const delta = Math.max(0, now - timestamp);
  const minutes = Math.floor(delta / 60_000);

  if (minutes < 1) {
    return "just now";
  }
  if (minutes < 60) {
    return `${minutes}m ago`;
  }

  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours}h ago`;
  }

  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function parseIsoDate(value: string): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    return null;
  }
  return {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
  };
}

export function formatDateRange(startDate: string, endDate: string): string {
  const start = parseIsoDate(startDate);
  const end = parseIsoDate(endDate);
  if (!start || !end) {
    return `${startDate} to ${endDate}`;
  }

  const startLabel = `${MONTHS[start.month - 1]} ${start.day}`;
  const endLabel = `${MONTHS[end.month - 1]} ${end.day}`;
  if (start.year === end.year) {
    return `${startLabel} to ${endLabel}, ${start.year}`;
  }
  return `${startLabel}, ${start.year} to ${endLabel}, ${end.year}`;
}

export function loanStatusNote(
  status: string,
  mode: "mine" | "incoming" | "admin" = "mine",
): string {
  if (status === "pending") {
    if (mode === "incoming") {
      return "A neighbor asked to borrow this tool.";
    }
    if (mode === "admin") {
      return "Waiting on the lender to approve these dates.";
    }
    return "Waiting for the lender to approve these dates.";
  }
  if (status === "approved") {
    if (mode === "incoming") {
      return "On loan. Mark it returned when it comes back.";
    }
    if (mode === "admin") {
      return "This loan is currently out.";
    }
    return "Approved. Pick it up and return it on time.";
  }
  if (status === "declined") {
    return "This request was declined.";
  }
  if (status === "cancelled") {
    return "This request was cancelled.";
  }
  if (status === "returned") {
    return "Returned and closed.";
  }
  return "Loan details are up to date.";
}

export function mutationErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return "Something went wrong. Try again.";
}
