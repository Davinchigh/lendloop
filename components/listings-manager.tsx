"use client";

import { useMutation, useQuery } from "convex/react";
import { useState } from "react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import {
  TOOL_CATEGORIES,
  TOOL_CONDITIONS,
  type ToolCategory,
  type ToolCondition,
} from "@/convex/lib/constants";
import { mutationErrorMessage } from "@/lib/format";
import { AppShell } from "./app-shell";
import { AuthGate, useSignedIn } from "./auth-gate";
import { StatusBadge } from "./status-badge";
import { ToolPhoto } from "./tool-photo";
import { UiButton } from "./ui-button";

type ListingForm = {
  name: string;
  category: ToolCategory;
  condition: ToolCondition;
  description: string;
};

const EMPTY_FORM: ListingForm = {
  name: "",
  category: "Home",
  condition: "Good",
  description: "",
};

export function ListingsManager() {
  const signedIn = useSignedIn();
  const listings = useQuery(api.tools.listMine, signedIn ? {} : "skip");
  const createListing = useMutation(api.tools.create);
  const updateListing = useMutation(api.tools.update);
  const removeListing = useMutation(api.tools.remove);
  const [form, setForm] = useState<ListingForm>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<Id<"tools"> | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function saveListing() {
    setError(null);
    try {
      if (editingId) {
        await updateListing({ toolId: editingId, ...form });
      } else {
        await createListing(form);
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
    } catch (caught) {
      setError(mutationErrorMessage(caught));
    }
  }

  return (
    <AppShell>
      <AuthGate>
        <h1 className="font-serif text-4xl">My Listings</h1>
        <p className="mt-2 text-[var(--muted)]">
          Add a tool, update its details, or remove it from the board.
        </p>

        <section className="theme-dark-only kpi-grid mt-6">
          <article className="kpi-card">
            <p className="text-sm text-[var(--muted)]">Your tools</p>
            <p className="kpi-value">{listings?.length ?? "..."}</p>
            <p className="kpi-delta is-up">Listed on LendLoop</p>
          </article>
          <article className="kpi-card">
            <p className="text-sm text-[var(--muted)]">Available</p>
            <p className="kpi-value">
              {listings ? listings.filter((tool) => tool.available).length : "..."}
            </p>
            <p className="kpi-delta is-up">Ready for neighbors</p>
          </article>
          <article className="kpi-card">
            <p className="text-sm text-[var(--muted)]">On loan</p>
            <p className="kpi-value">
              {listings ? listings.filter((tool) => !tool.available).length : "..."}
            </p>
            <p className="kpi-delta is-warn">Waiting to come back</p>
          </article>
        </section>

        <form
          className="frost-panel mt-8 grid gap-4 rounded-[20px] p-5"
          onSubmit={(event) => {
            event.preventDefault();
            void saveListing();
          }}
        >
          <label className="text-sm">
            Name
            <input
              className="field mt-1"
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
            />
          </label>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-sm">
              Category
              <select
                className="field mt-1"
                value={form.category}
                onChange={(event) =>
                  setForm({
                    ...form,
                    category: event.target.value as ToolCategory,
                  })
                }
              >
                {TOOL_CATEGORIES.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
            </label>
            <label className="text-sm">
              Condition
              <select
                className="field mt-1"
                value={form.condition}
                onChange={(event) =>
                  setForm({
                    ...form,
                    condition: event.target.value as ToolCondition,
                  })
                }
              >
                {TOOL_CONDITIONS.map((condition) => (
                  <option key={condition}>{condition}</option>
                ))}
              </select>
            </label>
          </div>
          <label className="text-sm">
            Short description
            <textarea
              className="field mt-1 min-h-20"
              value={form.description}
              onChange={(event) =>
                setForm({ ...form, description: event.target.value })
              }
            />
          </label>
          {error ? <p className="error-copy text-sm">{error}</p> : null}
          <div className="flex gap-2">
            <UiButton type="submit">
              {editingId ? "Save changes" : "List tool"}
            </UiButton>
            {editingId ? (
              <UiButton
                variant="secondary"
                onClick={() => {
                  setEditingId(null);
                  setForm(EMPTY_FORM);
                }}
              >
                Cancel edit
              </UiButton>
            ) : null}
          </div>
        </form>

        <ul className="mt-8 grid gap-4">
          {listings?.map((tool, index) => (
            <li
              key={tool._id}
              className="host-card cascade-item"
              style={{ ["--stagger" as string]: index }}
            >
              <ToolPhoto
                name={tool.name}
                category={tool.category}
                variant="thumb"
              />
              <div className="host-card-body">
                <div className="host-card-meta">
                  <p className="eyebrow-pill">{tool.category}</p>
                  <p className="text-sm text-[var(--muted)]">{tool.condition}</p>
                </div>
                <h2 className="mt-2 text-xl font-medium">{tool.name}</h2>
                <p className="mt-2 line-clamp-2 min-h-[3rem] text-sm leading-6 text-[var(--muted)]">
                  {tool.description}
                </p>
                <p className="mt-auto pt-3 text-sm text-[var(--muted)]">
                  {tool.available
                    ? "Ready for neighbors to borrow."
                    : "Currently out on loan."}
                </p>
              </div>
              <div className="host-card-side">
                <div className="work-card-panel">
                  <StatusBadge status={tool.available ? "available" : "loaned"} />
                  <div className="host-card-actions">
                    <UiButton
                      variant="secondary"
                      onClick={() => {
                        setEditingId(tool._id);
                        setForm({
                          name: tool.name,
                          category: tool.category,
                          condition: tool.condition,
                          description: tool.description,
                        });
                      }}
                    >
                      Edit
                    </UiButton>
                    <UiButton
                      variant="danger"
                      onClick={() => void removeListing({ toolId: tool._id })}
                    >
                      Delete
                    </UiButton>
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
