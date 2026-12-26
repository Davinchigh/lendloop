const STATUS_TONES: Record<string, string> = {
  pending: "status-pending",
  approved: "status-approved",
  declined: "status-declined",
  returned: "status-returned",
  cancelled: "status-cancelled",
  available: "status-available",
  loaned: "status-loaned",
};

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  approved: "Approved",
  declined: "Declined",
  returned: "Returned",
  cancelled: "Cancelled",
  available: "Available",
  loaned: "Borrowed",
};

const TRACK = [
  { key: "pending", label: "Requested" },
  { key: "approved", label: "Approved" },
  { key: "returned", label: "Returned" },
] as const;

export function statusLabel(status: string): string {
  return STATUS_LABELS[status] ?? status;
}

export function StatusBadge({ status }: { status: string }) {
  const tone = STATUS_TONES[status] ?? "status-fallback";
  return <span className={`status-badge ${tone}`}>{statusLabel(status)}</span>;
}

export function StatusTrack({ status }: { status: string }) {
  const activeIndex = TRACK.findIndex((step) => step.key === status);

  return (
    <div className="status-track">
      <StatusBadge status={status} />
      {activeIndex >= 0 ? (
        <ol className="status-steps" aria-label="Loan progress">
          {TRACK.map((step, index) => {
            const state =
              index < activeIndex
                ? "is-complete"
                : index === activeIndex
                  ? "is-current"
                  : "";
            return (
              <li key={step.key} className={`status-step ${state}`.trim()}>
                <span className="status-step-bar" aria-hidden="true" />
                <span className="status-step-label">{step.label}</span>
              </li>
            );
          })}
        </ol>
      ) : (
        <ol className="status-steps" aria-label="Loan progress">
          {TRACK.map((step) => (
            <li key={step.key} className="status-step">
              <span className="status-step-bar" aria-hidden="true" />
              <span className="status-step-label">{step.label}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
