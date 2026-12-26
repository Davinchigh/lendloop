"use client";

import { useMutation, useQuery } from "convex/react";
import { useMemo, useState } from "react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { TOOL_CATEGORIES } from "@/convex/lib/constants";
import { mutationErrorMessage } from "@/lib/format";
import { matchesQuery } from "@/lib/search";
import { AppShell } from "./app-shell";
import { AuthGate, useSignedIn } from "./auth-gate";
import { BorrowDialog } from "./borrow-dialog";
import { FilterBar } from "./filter-bar";
import { ToolCard } from "./tool-card";
import { UiButton } from "./ui-button";

export function ToolsBoard() {
  const signedIn = useSignedIn();
  const [category, setCategory] = useState<string>("");
  const [query, setQuery] = useState("");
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

  const visible = useMemo(() => {
    if (!tools) {
      return [];
    }
    return tools.filter((tool) =>
      matchesQuery(
        `${tool.name} ${tool.category} ${tool.description} ${tool.lenderDisplayName}`,
        query,
      ),
    );
  }, [query, tools]);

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
        <div>
          <h1 className="font-serif text-4xl">All Tools</h1>
          <p className="mt-2 text-[var(--muted)]">
            Filter by category and request a tool that is free to borrow.
          </p>
        </div>

        <section className="theme-dark-only kpi-grid mt-6">
          <article className="kpi-card">
            <p className="text-sm text-[var(--muted)]">Listed tools</p>
            <p className="kpi-value">{tools?.length ?? "..."}</p>
            <p className="kpi-delta is-up">On the neighborhood board</p>
          </article>
          <article className="kpi-card">
            <p className="text-sm text-[var(--muted)]">Available</p>
            <p className="kpi-value">
              {tools ? tools.filter((tool) => tool.available).length : "..."}
            </p>
            <p className="kpi-delta is-up">Ready to request</p>
          </article>
          <article className="kpi-card">
            <p className="text-sm text-[var(--muted)]">Borrowed</p>
            <p className="kpi-value">
              {tools ? tools.filter((tool) => !tool.available).length : "..."}
            </p>
            <p className="kpi-delta is-warn">Currently out on loan</p>
          </article>
        </section>

        <FilterBar
          category={category}
          query={query}
          onCategoryChange={setCategory}
          onQueryChange={setQuery}
        />

        {tools === undefined ? (
          <p className="mt-8 text-[var(--muted)]">Loading tools...</p>
        ) : visible.length === 0 ? (
          <p className="frost-panel mt-8 rounded-[20px] p-8 text-[var(--muted)]">
            No tools match that search.
          </p>
        ) : (
          <ul className="mt-8 grid items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">
            {visible.map((tool, index) => (
              <ToolCard
                key={tool._id}
                name={tool.name}
                category={tool.category}
                condition={tool.condition}
                description={tool.description}
                lenderDisplayName={tool.lenderDisplayName}
                available={tool.available}
                trustedLender={tool.trustedLender}
                stagger={index}
                actions={
                  tool.isOwn ? (
                    <span className="date-pill card-footer-note">Your listing</span>
                  ) : tool.available ? (
                    <UiButton onClick={() => setActiveTool(tool._id)}>
                      Request to borrow
                    </UiButton>
                  ) : (
                    <span className="date-pill card-footer-note">
                      Currently borrowed
                    </span>
                  )
                }
              />
            ))}
          </ul>
        )}

        {selected ? (
          <BorrowDialog
            name={selected.name}
            category={selected.category}
            startDate={startDate}
            endDate={endDate}
            error={error}
            onStartDateChange={setStartDate}
            onEndDateChange={setEndDate}
            onCancel={() => setActiveTool(null)}
            onSubmit={() => void submitRequest()}
          />
        ) : null}
      </AuthGate>
    </AppShell>
  );
}
