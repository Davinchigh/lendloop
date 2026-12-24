import { formatRelativeTime } from "@/lib/format";

type ActivityLineProps = {
  activity: { message: string; createdAt: number } | null;
};

export function ActivityLine({ activity }: ActivityLineProps) {
  if (!activity) {
    return (
      <p className="text-sm text-[var(--muted)]">No automation activity yet</p>
    );
  }

  return (
    <p className="text-sm text-[var(--muted)]">
      {activity.message} {formatRelativeTime(activity.createdAt)}
    </p>
  );
}
