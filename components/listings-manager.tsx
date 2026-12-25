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

      <form
        className="mt-8 grid gap-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6"
        onSubmit={(event) => {
          event.preventDefault();
          void saveListing();
        }}
      >
        <label className="text-sm">
          Name
          <input
            className="mt-1 w-full rounded-xl border border-[var(--line)] px-3 py-2"
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
          />
        </label>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="text-sm">
            Category
            <select
              className="mt-1 w-full rounded-xl border border-[var(--line)] px-3 py-2"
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
              className="mt-1 w-full rounded-xl border border-[var(--line)] px-3 py-2"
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
            className="mt-1 min-h-24 w-full rounded-xl border border-[var(--line)] px-3 py-2"
            value={form.description}
            onChange={(event) =>
              setForm({ ...form, description: event.target.value })
            }
          />
        </label>
        {error ? <p className="text-sm text-[#7a3d2c]">{error}</p> : null}
        <div className="flex gap-2">
          <button className="rounded-full bg-[var(--forest)] px-4 py-2 text-sm text-white">
            {editingId ? "Save changes" : "List tool"}
          </button>
          {editingId ? (
            <button
              type="button"
              className="rounded-full px-4 py-2 text-sm"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_FORM);
              }}
            >
              Cancel edit
            </button>
          ) : null}
        </div>
      </form>

      <ul className="mt-8 grid gap-4">
        {listings?.map((tool) => (
          <li
            key={tool._id}
            className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5"
          >
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-medium">{tool.name}</h2>
                  <StatusBadge status={tool.available ? "available" : "loaned"} />
                </div>
                <p className="mt-2 text-sm text-[var(--muted)]">
                  {tool.category} · {tool.condition}
                </p>
                <p className="mt-3 leading-7">{tool.description}</p>
              </div>
              <div className="flex gap-2">
                <button
                  className="rounded-full border border-[var(--line)] px-4 py-2 text-sm"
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
                </button>
                <button
                  className="rounded-full px-4 py-2 text-sm text-[#7a3d2c]"
                  onClick={() => void removeListing({ toolId: tool._id })}
                >
                  Delete
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
      </AuthGate>
    </AppShell>
  );
}
