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

export function formatDateRange(startDate: string, endDate: string): string {
  return `${startDate} to ${endDate}`;
}

export function mutationErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return "Something went wrong. Try again.";
}
