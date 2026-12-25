"use client";

import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { formatDateRange, mutationErrorMessage } from "@/lib/format";
import { ActivityLine } from "./activity-line";
import { AppShell } from "./app-shell";
import { AuthGate, useSignedIn } from "./auth-gate";
import { StatusBadge } from "./status-badge";
import { useState } from "react";

type LoanBoardProps = {
  mode: "mine" | "incoming";
};

export function LoanBoard({ mode }: LoanBoardProps) {
  const signedIn = useSignedIn();
  const loans = useQuery(
    mode === "mine" ? api.loans.listMine : api.loans.listIncoming,
    signedIn ? {} : "skip",
  );
  const cancel = useMutation(api.loans.cancel);
  const approve = useMutation(api.loans.approve);
  const decline = useMutation(api.loans.decline);
  const markReturned = useMutation(api.loans.markReturned);
  const [error, setError] = useState<string | null>(null);

  async function run(action: () => Promise<unknown>) {
    setError(null);
    try {
      await action();
    } catch (caught) {
      setError(mutationErrorMessage(caught));
    }
  }

  return (
    <AppShell>
      <AuthGate>
      <h1 className="font-serif text-4xl">
        {mode === "mine" ? "My Requests" : "Incoming Requests"}
      </h1>
      <p className="mt-2 text-[var(--muted)]">
        {mode === "mine"
          ? "Track the tools you asked to borrow."
          : "Approve, decline, or mark returned for tools you lend."}
      </p>
      {error ? <p className="mt-4 text-sm text-[#7a3d2c]">{error}</p> : null}

      <ul className="mt-8 grid gap-4">
        {loans?.map((loan) => (
          <li
            key={loan._id}
            className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5"
          >
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-medium">{loan.toolName}</h2>
                  <StatusBadge status={loan.status} />
                </div>
                <p className="mt-2 text-sm text-[var(--muted)]">
                  {formatDateRange(loan.startDate, loan.endDate)} ·{" "}
                  {mode === "mine"
                    ? loan.lenderDisplayName
                    : loan.borrowerDisplayName}
                </p>
                <div className="mt-3">
                  <ActivityLine activity={loan.latestActivity} />
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {mode === "mine" && loan.status === "pending" ? (
                  <button
                    className="rounded-full border border-[var(--line)] px-4 py-2 text-sm"
                    onClick={() => void run(() => cancel({ loanId: loan._id }))}
                  >
                    Cancel request
                  </button>
                ) : null}
                {mode === "incoming" && loan.status === "pending" ? (
                  <>
                    <button
                      className="rounded-full bg-[var(--forest)] px-4 py-2 text-sm text-white"
                      onClick={() =>
                        void run(() => approve({ loanId: loan._id }))
                      }
                    >
                      Approve
                    </button>
                    <button
                      className="rounded-full border border-[var(--line)] px-4 py-2 text-sm"
                      onClick={() =>
                        void run(() => decline({ loanId: loan._id }))
                      }
                    >
                      Decline
                    </button>
                  </>
                ) : null}
                {mode === "incoming" && loan.status === "approved" ? (
                  <button
                    className="rounded-full bg-[var(--forest)] px-4 py-2 text-sm text-white"
                    onClick={() =>
                      void run(() => markReturned({ loanId: loan._id }))
                    }
                  >
                    Mark returned
                  </button>
                ) : null}
              </div>
            </div>
          </li>
        ))}
      </ul>
      </AuthGate>
    </AppShell>
  );
}
