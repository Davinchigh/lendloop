"use client";

import { CategoryArt } from "./category-art";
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
    <div className="dialog-backdrop fixed inset-0 z-20 flex items-center justify-center bg-[rgba(36,48,40,0.28)] px-4">
      <div className="dialog-panel frost-panel w-full max-w-md overflow-hidden rounded-[20px]">
        <CategoryArt category={category} title={name} />
        <div className="p-6">
          <p className="eyebrow-pill">{category}</p>
          <h2 className="mt-3 font-serif text-2xl">Borrow {name}</h2>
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
          {error ? <p className="mt-3 text-sm text-[#7a3d2c]">{error}</p> : null}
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
