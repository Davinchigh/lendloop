import { formatRelativeTime } from "@/lib/format";

type ActivityLineProps = {
  activity: { message: string; createdAt: number } | null;
};

export function ActivityLine({ activity }: ActivityLineProps) {
  if (!activity) {
    return (
      <p className="work-card-kicker text-sm text-[var(--muted)]">No recent updates</p>
    );
  }

  return (
    <p className="work-card-kicker text-sm text-[var(--muted)]">
      {humanizeActivity(activity.message)} {formatRelativeTime(activity.createdAt)}
    </p>
  );
}

function humanizeActivity(message: string): string {
  const normalized = message.trim().toLowerCase();
  if (normalized.startsWith("notification")) {
    return "Updated";
  }
  if (normalized.startsWith("reminder")) {
    return "Reminder noted";
  }
  return message;
}
