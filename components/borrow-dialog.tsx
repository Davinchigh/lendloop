"use client";

import { ToolPhoto } from "./tool-photo";
import { UiButton } from "./ui-button";

type BorrowDialogProps = {
  name: string;
  category: string;
  startDate: string;
  endDate: string;
  error: string | null;
  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
  onCancel: () => void;
  onSubmit: () => void;
};

export function BorrowDialog({
  name,
  category,
  startDate,
  endDate,
  error,
  onStartDateChange,
  onEndDateChange,
  onCancel,
  onSubmit,
}: BorrowDialogProps) {
  return (
    <div className="dialog-backdrop fixed inset-0 z-20 flex items-center justify-center px-4">
      <div className="dialog-panel frost-panel grid w-full max-w-3xl overflow-hidden md:grid-cols-[1.05fr_0.95fr]">
        <ToolPhoto name={name} category={category} />
        <div className="flex flex-col justify-center p-6">
          <p className="eyebrow-pill">{category}</p>
          <h2 className="page-title mt-3 text-[1.35rem]">Borrow {name}</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
            Choose the dates you need. The lender will approve or decline this
            request.
          </p>
          <div className="mt-4 grid gap-3">
            <label className="text-sm">
              Start date
              <input
                type="date"
                className="field mt-1"
                value={startDate}
                onChange={(event) => onStartDateChange(event.target.value)}
              />
            </label>
            <label className="text-sm">
              End date
              <input
                type="date"
                className="field mt-1"
                value={endDate}
                onChange={(event) => onEndDateChange(event.target.value)}
              />
            </label>
          </div>
          {error ? <p className="error-copy mt-3 text-sm">{error}</p> : null}
          <div className="mt-5 flex justify-end gap-2">
            <UiButton variant="secondary" onClick={onCancel}>
              Cancel
            </UiButton>
            <UiButton onClick={onSubmit}>Send request</UiButton>
          </div>
        </div>
      </div>
    </div>
  );
}
