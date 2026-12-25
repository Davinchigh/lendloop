"use client";

import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { formatDateRange, mutationErrorMessage } from "@/lib/format";
import { AppShell } from "./app-shell";
import { AuthGate, useSignedIn } from "./auth-gate";
import { StatusBadge } from "./status-badge";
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
              {loans?.map((loan) => (
                <li
                  key={loan._id}
                  className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4"
                >
                  <div className="flex items-center gap-2">
                    <p className="font-medium">{loan.toolName}</p>
                    <StatusBadge status={loan.status} />
                  </div>
                  <p className="mt-2 text-sm text-[var(--muted)]">
                    {formatDateRange(loan.startDate, loan.endDate)} ·{" "}
                    {loan.borrowerDisplayName} from {loan.lenderDisplayName}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="font-serif text-2xl">Listings</h2>
            <ul className="mt-4 grid gap-3">
              {tools?.map((tool) => (
                <li
                  key={tool._id}
                  className="flex items-center justify-between rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4"
                >
                  <div>
                    <p className="font-medium">{tool.name}</p>
                    <p className="text-sm text-[var(--muted)]">
                      {tool.category} · {tool.ownerDisplayName}
                    </p>
                  </div>
                  <button
                    className="rounded-full px-4 py-2 text-sm text-[#7a3d2c]"
                    onClick={() =>
                      void run(() => removeListing({ toolId: tool._id }))
                    }
                  >
                    Remove listing
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="font-serif text-2xl">Trusted lenders</h2>
            <ul className="mt-4 grid gap-3">
              {lenders?.map((lender) => (
                <li
                  key={lender._id}
                  className="flex items-center justify-between rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4"
                >
                  <p className="font-medium">{lender.displayName}</p>
                  <button
                    className="rounded-full border border-[var(--line)] px-4 py-2 text-sm"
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
                  </button>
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
