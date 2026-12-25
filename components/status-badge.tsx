const STATUS_STYLES: Record<string, string> = {
  pending: "bg-[#f3e6c8] text-[#6d5420]",
  approved: "bg-[#dce8e1] text-[#1e4337]",
  declined: "bg-[#f0ddd6] text-[#7a3d2c]",
  returned: "bg-[#e4e7ea] text-[#3d474f]",
  cancelled: "bg-[#ece7e1] text-[#5c564e]",
  available: "bg-[#dce8e1] text-[#1e4337]",
  loaned: "bg-[#f3e6c8] text-[#6d5420]",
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
  const style = STATUS_STYLES[status] ?? "bg-[#ece7e1] text-[#5c564e]";
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold tracking-wide transition-colors duration-200 ${style}`}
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
