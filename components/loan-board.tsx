"use client";

import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import {
  formatDateRange,
  loanStatusNote,
  mutationErrorMessage,
} from "@/lib/format";
import { ActivityLine } from "./activity-line";
import { AppShell } from "./app-shell";
import { AuthGate, useSignedIn } from "./auth-gate";
import { NeighborChip } from "./neighbor-chip";
import { StatusTrack } from "./status-badge";
import { ToolPhoto } from "./tool-photo";
import { UiButton } from "./ui-button";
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
        {error ? <p className="error-copy mt-4 text-sm">{error}</p> : null}

        <section className="theme-dark-only kpi-grid mt-6">
          <article className="kpi-card">
            <p className="text-sm text-[var(--muted)]">Open requests</p>
            <p className="kpi-value">{loans?.length ?? "..."}</p>
            <p className="kpi-delta is-up">
              {mode === "mine" ? "Tools you asked for" : "Requests on your tools"}
            </p>
          </article>
          <article className="kpi-card">
            <p className="text-sm text-[var(--muted)]">Pending</p>
            <p className="kpi-value">
              {loans ? loans.filter((loan) => loan.status === "pending").length : "..."}
            </p>
            <p className="kpi-delta is-warn">Waiting on a decision</p>
          </article>
          <article className="kpi-card">
            <p className="text-sm text-[var(--muted)]">Approved</p>
            <p className="kpi-value">
              {loans ? loans.filter((loan) => loan.status === "approved").length : "..."}
            </p>
            <p className="kpi-delta is-up">Currently active</p>
          </article>
        </section>

        <ul className="mt-8 grid gap-4">
          {loans?.map((loan, index) => (
            <li
              key={loan._id}
              className="request-card cascade-item"
              style={{ ["--stagger" as string]: index }}
            >
              <ToolPhoto name={loan.toolName} variant="thumb" />
              <div className="request-card-body">
                <div className="work-card-heading">
                  <h2 className="text-xl font-medium">{loan.toolName}</h2>
                  <ActivityLine activity={loan.latestActivity} />
                </div>
                <div className="mt-3 flex w-full flex-wrap items-center justify-between gap-2">
                  <NeighborChip
                    name={
                      mode === "mine"
                        ? loan.lenderDisplayName
                        : loan.borrowerDisplayName
                    }
                  />
                  <span className="date-pill">
                    {formatDateRange(loan.startDate, loan.endDate)}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-6 text-[var(--ink)]">
                  {loanStatusNote(loan.status, mode)}
                </p>
              </div>
              <div className="request-card-side">
                <div className="work-card-panel">
                  <StatusTrack status={loan.status} />
                  <div className="request-card-actions">
                    {mode === "mine" && loan.status === "pending" ? (
                      <UiButton
                        variant="secondary"
                        onClick={() =>
                          void run(() => cancel({ loanId: loan._id }))
                        }
                      >
                        Cancel request
                      </UiButton>
                    ) : null}
                    {mode === "incoming" && loan.status === "pending" ? (
                      <>
                        <UiButton
                          onClick={() =>
                            void run(() => approve({ loanId: loan._id }))
                          }
                        >
                          Approve
                        </UiButton>
                        <UiButton
                          variant="secondary"
                          onClick={() =>
                            void run(() => decline({ loanId: loan._id }))
                          }
                        >
                          Decline
                        </UiButton>
                      </>
                    ) : null}
                    {mode === "incoming" && loan.status === "approved" ? (
                      <UiButton
                        onClick={() =>
                          void run(() => markReturned({ loanId: loan._id }))
                        }
                      >
                        Mark returned
                      </UiButton>
                    ) : null}
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </AuthGate>
    </AppShell>
  );
}
