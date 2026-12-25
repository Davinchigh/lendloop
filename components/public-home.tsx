"use client";

import { Show, SignInButton } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { api } from "@/convex/_generated/api";
import { matchesQuery } from "@/lib/search";
import { FilterBar } from "./filter-bar";
import { PublicToolCard } from "./public-tool-card";
import { UiButton } from "./ui-button";

export function PublicHome() {
  const tools = useQuery(api.tools.listPublicAvailable);
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    if (!tools) {
      return [];
    }
    return tools.filter((tool) => {
      const categoryOk = !category || tool.category === category;
      const queryOk = matchesQuery(`${tool.name} ${tool.category}`, query);
      return categoryOk && queryOk;
    });
  }, [category, query, tools]);

  return (
    <div className="min-h-screen">
      <header className="fixed inset-x-0 top-0 z-10 px-4 pt-4">
        <div className="liquid-glass liquid-glass-nav mx-auto flex w-full max-w-6xl items-center justify-between rounded-[24px] px-5 py-4 backdrop-blur-[24px] backdrop-saturate-[1.8]">
          <p className="font-serif text-2xl">LendLoop</p>
          <Show when="signed-out">
            <SignInButton mode="modal">
              <UiButton>Sign in to lend or borrow</UiButton>
            </SignInButton>
          </Show>
          <Show when="signed-in">
            <Link href="/tools" className="btn btn-primary">
              Open the board
            </Link>
          </Show>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-6 pb-10 pt-28">
        <p className="text-sm font-medium tracking-[0.18em] text-[var(--forest)] uppercase">
          Neighborhood tools
        </p>
        <h1 className="mt-3 max-w-2xl font-serif text-5xl leading-tight text-[var(--ink)]">
          Borrow what you need. Lend what you don&apos;t.
        </h1>
        <p className="mt-4 max-w-xl text-lg leading-8 text-[var(--muted)]">
          See which tools are free to borrow. Owner names and contact details
          stay private until you sign in.
        </p>

        <section className="mt-8">
          <h2 className="font-serif text-2xl">Available now</h2>
          <FilterBar
            category={category}
            query={query}
            onCategoryChange={setCategory}
            onQueryChange={setQuery}
          />
          {tools === undefined ? (
            <p className="mt-6 text-[var(--muted)]">Loading tools...</p>
          ) : visible.length === 0 ? (
            <p className="frost-panel mt-6 rounded-[20px] p-8 text-[var(--muted)]">
              {tools.length === 0
                ? "No tools are listed yet. Sign in to add the first one."
                : "No available tools match that search."}
            </p>
          ) : (
            <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((tool, index) => (
                <PublicToolCard
                  key={`${tool.category}-${tool.name}`}
                  name={tool.name}
                  category={tool.category}
                  stagger={index}
                />
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
