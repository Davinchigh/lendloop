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
import { ToolCard } from "./tool-card";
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

        <form
          className="frost-panel mt-8 grid gap-4 rounded-[20px] p-6"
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
              className="field mt-1 min-h-24"
              value={form.description}
              onChange={(event) =>
                setForm({ ...form, description: event.target.value })
              }
            />
          </label>
          {error ? <p className="text-sm text-[#7a3d2c]">{error}</p> : null}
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

        <ul className="mt-8 grid gap-5 md:grid-cols-2">
          {listings?.map((tool, index) => (
            <ToolCard
              key={tool._id}
              name={tool.name}
              category={tool.category}
              condition={tool.condition}
              description={tool.description}
              available={tool.available}
              stagger={index}
              actions={
                <>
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
                </>
              }
            />
          ))}
        </ul>
      </AuthGate>
    </AppShell>
  );
}
