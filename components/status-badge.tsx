const STATUS_STYLES: Record<string, string> = {
  pending: "bg-[rgba(245,185,66,0.12)] text-[#f5b942]",
  approved: "bg-[rgba(52,211,153,0.12)] text-[#34d399]",
  declined: "bg-[rgba(240,113,103,0.12)] text-[#f07167]",
  returned: "bg-[rgba(139,139,147,0.14)] text-[#c4c4cc]",
  cancelled: "bg-[rgba(139,139,147,0.14)] text-[#8b8b93]",
  available: "bg-[rgba(52,211,153,0.12)] text-[#34d399]",
  loaned: "bg-[rgba(245,185,66,0.12)] text-[#f5b942]",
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
  const style = STATUS_STYLES[status] ?? "bg-[rgba(139,139,147,0.14)] text-[#8b8b93]";
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold tracking-wide ${style}`}
    >
      {statusLabel(status)}
    </span>
  );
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
