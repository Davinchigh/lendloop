"use client";

import { useMutation, useQuery } from "convex/react";
import { useMemo, useState } from "react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { TOOL_CATEGORIES } from "@/convex/lib/constants";
import { mutationErrorMessage } from "@/lib/format";
import { AppShell } from "./app-shell";
import { AuthGate, useSignedIn } from "./auth-gate";
import { StatusBadge } from "./status-badge";

export function ToolsBoard() {
  const signedIn = useSignedIn();
  const [category, setCategory] = useState<string>("");
  const tools = useQuery(
    api.tools.listBoard,
    signedIn
      ? category
        ? { category: category as (typeof TOOL_CATEGORIES)[number] }
        : {}
      : "skip",
  );
  const requestLoan = useMutation(api.loans.request);
  const [activeTool, setActiveTool] = useState<Id<"tools"> | null>(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [error, setError] = useState<string | null>(null);

  const selected = useMemo(
    () => tools?.find((tool) => tool._id === activeTool) ?? null,
    [activeTool, tools],
  );

  async function submitRequest() {
    if (!activeTool) {
      return;
    }
    setError(null);
    try {
      await requestLoan({ toolId: activeTool, startDate, endDate });
      setActiveTool(null);
      setStartDate("");
      setEndDate("");
    } catch (caught) {
      setError(mutationErrorMessage(caught));
    }
  }

  return (
    <AppShell>
      <AuthGate>
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-serif text-4xl">All Tools</h1>
          <p className="mt-2 text-[var(--muted)]">
            Filter by category and request a tool that is free to borrow.
          </p>
        </div>
        <label className="text-sm text-[var(--muted)]">
          Category
          <select
            className="mt-1 block rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-[var(--ink)]"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <option value="">All categories</option>
            {TOOL_CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
      </div>

      {tools === undefined ? (
        <p className="mt-8 text-[var(--muted)]">Loading tools...</p>
      ) : (
        <ul className="mt-8 grid gap-4">
          {tools.map((tool) => (
            <li
              key={tool._id}
              className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5"
            >
              <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-medium">{tool.name}</h2>
                    <StatusBadge status={tool.available ? "available" : "loaned"} />
                    {tool.trustedLender ? (
                      <span className="rounded-full bg-[#efe4c8] px-2.5 py-1 text-xs font-semibold text-[#6d5420]">
                        Trusted Lender
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-2 text-sm text-[var(--muted)]">
                    {tool.category} · {tool.condition} · {tool.lenderDisplayName}
                  </p>
                  <p className="mt-3 max-w-2xl leading-7">{tool.description}</p>
                </div>
                {!tool.isOwn && tool.available ? (
                  <button
                    className="rounded-full bg-[var(--forest)] px-4 py-2 text-sm text-white"
                    onClick={() => setActiveTool(tool._id)}
                  >
                    Request to borrow
                  </button>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}

      {selected ? (
        <div className="fixed inset-0 flex items-center justify-center bg-black/30 px-4">
          <div className="w-full max-w-md rounded-2xl bg-[var(--surface)] p-6 shadow-xl">
            <h2 className="font-serif text-2xl">Borrow {selected.name}</h2>
            <div className="mt-4 grid gap-3">
              <label className="text-sm">
                Start date
                <input
                  type="date"
                  className="mt-1 w-full rounded-xl border border-[var(--line)] px-3 py-2"
                  value={startDate}
                  onChange={(event) => setStartDate(event.target.value)}
                />
              </label>
              <label className="text-sm">
                End date
                <input
                  type="date"
                  className="mt-1 w-full rounded-xl border border-[var(--line)] px-3 py-2"
                  value={endDate}
                  onChange={(event) => setEndDate(event.target.value)}
                />
              </label>
            </div>
            {error ? <p className="mt-3 text-sm text-[#7a3d2c]">{error}</p> : null}
            <div className="mt-5 flex justify-end gap-2">
              <button
                className="rounded-full px-4 py-2 text-sm"
                onClick={() => setActiveTool(null)}
              >
                Cancel
              </button>
              <button
                className="rounded-full bg-[var(--forest)] px-4 py-2 text-sm text-white"
                onClick={() => void submitRequest()}
              >
                Send request
              </button>
            </div>
          </div>
        </div>
      ) : null}
      </AuthGate>
    </AppShell>
  );
}
