"use client";

import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import {
  formatDateRange,
  loanStatusNote,
  mutationErrorMessage,
} from "@/lib/format";
import { AppShell } from "./app-shell";
import { AuthGate, useSignedIn } from "./auth-gate";
import { NeighborChip } from "./neighbor-chip";
import { StatusTrack } from "./status-badge";
import { ToolPhoto } from "./tool-photo";
import { TrustedBadge } from "./trusted-badge";
import { UiButton } from "./ui-button";
import { useState } from "react";

export function AdminConsole() {
  const signedIn = useSignedIn();
  const me = useQuery(api.users.current, signedIn ? {} : "skip");
  const loans = useQuery(api.admin.listLoans, me?.role === "admin" ? {} : "skip");
  const tools = useQuery(api.admin.listTools, me?.role === "admin" ? {} : "skip");
  const lenders = useQuery(
    api.users.listLenders,
    me?.role === "admin" ? {} : "skip",
  );
  const removeListing = useMutation(api.admin.removeListing);
  const setTrustedLender = useMutation(api.admin.setTrustedLender);
  const [error, setError] = useState<string | null>(null);

  async function run(action: () => Promise<unknown>) {
    setError(null);
    try {
      await action();
    } catch (caught) {
      setError(mutationErrorMessage(caught));
    }
  }

  const totalTools = tools?.length ?? 0;
  const activeLoans =
    loans?.filter((loan) => loan.status === "approved").length ?? 0;
  const trustedLenders =
    lenders?.filter((lender) => lender.trustedLender).length ?? 0;

  return (
    <AppShell>
      <AuthGate>
        <h1 className="font-serif text-4xl">Admin Console</h1>
        {me && me.role !== "admin" ? (
          <p className="mt-4 text-[var(--muted)]">
            This page is only available to admins.
          </p>
        ) : null}
        {error ? <p className="error-copy mt-4 text-sm">{error}</p> : null}

        {me?.role === "admin" ? (
          <div className="mt-8 grid gap-10">
            <div className="liquid-glass admin-stats">
              <div className="admin-stat">
                <p className="text-sm text-[var(--muted)]">Total Tools</p>
                <p className="admin-stat-value mt-1">{totalTools}</p>
                <p className="theme-dark-only kpi-delta is-up">On the board</p>
              </div>
              <div className="admin-stat">
                <p className="text-sm text-[var(--muted)]">Active Loans</p>
                <p className="admin-stat-value mt-1">{activeLoans}</p>
                <p className="theme-dark-only kpi-delta is-warn">Currently approved</p>
              </div>
              <div className="admin-stat">
                <p className="text-sm text-[var(--muted)]">Trusted Lenders</p>
                <p className="admin-stat-value mt-1">{trustedLenders}</p>
                <p className="theme-dark-only kpi-delta is-up">Marked trusted</p>
              </div>
            </div>

            <section>
              <h2 className="font-serif text-2xl">All loans</h2>
              <ul className="mt-4 grid gap-3">
                {loans?.map((loan, index) => (
                  <li
                    key={loan._id}
                    className="admin-row cascade-item"
                    style={{ ["--stagger" as string]: index }}
                  >
                    <ToolPhoto name={loan.toolName} variant="thumb" />
                    <div className="admin-row-body min-w-0">
                      <div className="work-card-heading">
                        <p className="font-medium">{loan.toolName}</p>
                        <span className="date-pill work-card-kicker">
                          {formatDateRange(loan.startDate, loan.endDate)}
                        </span>
                      </div>
                      <div className="mt-2 flex w-full flex-wrap items-center gap-2">
                        <NeighborChip name={loan.borrowerDisplayName} />
                        <span className="text-sm text-[var(--muted)]">from</span>
                        <NeighborChip name={loan.lenderDisplayName} />
                      </div>
                      <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                        {loanStatusNote(loan.status, "admin")}
                      </p>
                    </div>
                    <div className="admin-row-side">
                      <div className="work-card-panel">
                        <StatusTrack status={loan.status} />
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h2 className="font-serif text-2xl">Listings</h2>
              <ul className="mt-4 grid gap-3">
                {tools?.map((tool, index) => (
                  <li
                    key={tool._id}
                    className="admin-row cascade-item"
                    style={{ ["--stagger" as string]: index }}
                  >
                    <ToolPhoto
                      name={tool.name}
                      category={tool.category}
                      variant="thumb"
                    />
                    <div className="admin-row-body min-w-0">
                      <div className="work-card-heading">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-medium">{tool.name}</p>
                          {tool.trustedLender ? <TrustedBadge /> : null}
                        </div>
                      </div>
                      <div className="mt-3 flex w-full flex-wrap items-center gap-2">
                        <NeighborChip name={tool.ownerDisplayName} />
                        <p className="eyebrow-pill">{tool.category}</p>
                      </div>
                    </div>
                    <div className="admin-row-side">
                      <div className="work-card-panel">
                        <p className="text-sm text-[var(--muted)]">Manage listing</p>
                        <UiButton
                          variant="danger"
                          onClick={() =>
                            void run(() => removeListing({ toolId: tool._id }))
                          }
                        >
                          Remove listing
                        </UiButton>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h2 className="font-serif text-2xl">Trusted lenders</h2>
              <ul className="mt-4 grid gap-3">
                {lenders?.map((lender, index) => (
                  <li
                    key={lender._id}
                    className="admin-row is-lender cascade-item"
                    style={{ ["--stagger" as string]: index }}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <NeighborChip name={lender.displayName} />
                        {lender.trustedLender ? <TrustedBadge /> : null}
                      </div>
                      <p className="mt-2 text-sm text-[var(--muted)]">
                        {lender.trustedLender
                          ? "Trusted neighborhood lender."
                          : "Neighborhood lender."}
                      </p>
                    </div>
                    <div className="admin-row-side">
                      <div className="work-card-panel">
                        <UiButton
                          variant="secondary"
                          onClick={() =>
                            void run(() =>
                              setTrustedLender({
                                userId: lender._id,
                                trustedLender: !lender.trustedLender,
                              }),
                            )
                          }
                        >
                          {lender.trustedLender
                            ? "Remove Trusted Lender"
                            : "Mark Trusted Lender"}
                        </UiButton>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        ) : null}
      </AuthGate>
    </AppShell>
  );
}
