"use client";

import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { formatDateRange, mutationErrorMessage } from "@/lib/format";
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

  return (
    <AppShell>
      <AuthGate>
        <h1 className="font-serif text-4xl">Admin Console</h1>
        {me && me.role !== "admin" ? (
          <p className="mt-4 text-[var(--muted)]">
            This page is only available to admins.
          </p>
        ) : null}
        {error ? <p className="mt-4 text-sm text-[#7a3d2c]">{error}</p> : null}

        {me?.role === "admin" ? (
          <div className="mt-8 grid gap-10">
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
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-medium">{loan.toolName}</p>
                        <StatusTrack status={loan.status} />
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span className="date-pill">
                          {formatDateRange(loan.startDate, loan.endDate)}
                        </span>
                        <NeighborChip name={loan.borrowerDisplayName} />
                        <span className="text-sm text-[var(--muted)]">from</span>
                        <NeighborChip name={loan.lenderDisplayName} />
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
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-medium">{tool.name}</p>
                        {tool.trustedLender ? <TrustedBadge /> : null}
                      </div>
                      <p className="mt-1 text-sm text-[var(--muted)]">
                        {tool.category}
                      </p>
                      <div className="mt-2">
                        <NeighborChip name={tool.ownerDisplayName} />
                      </div>
                    </div>
                    <UiButton
                      variant="danger"
                      onClick={() =>
                        void run(() => removeListing({ toolId: tool._id }))
                      }
                    >
                      Remove listing
                    </UiButton>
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
                    className="admin-row cascade-item"
                    style={{ ["--stagger" as string]: index }}
                  >
                    <NeighborChip name={lender.displayName} />
                    {lender.trustedLender ? <TrustedBadge /> : null}
                    <div className="ml-auto">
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
