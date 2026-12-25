"use client";

import { Show, SignInButton } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { api } from "@/convex/_generated/api";
import { TOOL_CATEGORIES } from "@/convex/lib/constants";
import { matchesQuery } from "@/lib/search";
import { FilterBar } from "./filter-bar";
import { PublicToolCard } from "./public-tool-card";
import { ToolPhoto } from "./tool-photo";
import { UiButton } from "./ui-button";

const HERO_STEPS = [
  {
    step: "1",
    title: "Pick a tool",
    copy: "Browse what neighbors have listed as free to borrow.",
    name: "Cordless drill",
    category: "Power Tools",
  },
  {
    step: "2",
    title: "Request dates",
    copy: "Choose the days you need it. The lender sees the request.",
    name: "Camp stove",
    category: "Camping",
  },
  {
    step: "3",
    title: "Neighbor approves",
    copy: "Once they approve, you pick it up and return it on time.",
    name: "Stand mixer",
    category: "Kitchen",
  },
] as const;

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

  const availableCount = tools?.length ?? 0;
  const categoryCount = TOOL_CATEGORIES.length;

  return (
    <div className="min-h-screen">
      <header className="fixed inset-x-0 top-0 z-10 px-4 pt-4">
        <div className="liquid-glass liquid-glass-nav mx-auto flex w-full max-w-6xl items-center justify-between rounded-[24px] px-5 py-4">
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

      <main className="mx-auto w-full max-w-6xl px-6 pb-10 pt-24">
        <section className="grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="text-sm font-medium tracking-[0.18em] text-[var(--forest)] uppercase">
              Neighborhood tools
            </p>
            <h1 className="mt-3 max-w-xl font-serif text-[2.75rem] leading-tight text-[var(--ink)]">
              Borrow what you need. Lend what you don&apos;t.
            </h1>
            <p className="mt-4 max-w-xl text-lg leading-8 text-[var(--muted)]">
              See which tools are free to borrow. Owner names and contact details
              stay private until you sign in.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Show when="signed-out">
                <SignInButton mode="modal">
                  <UiButton>Sign in to borrow</UiButton>
                </SignInButton>
              </Show>
              <Show when="signed-in">
                <Link href="/tools" className="btn btn-primary">
                  Go to All Tools
                </Link>
              </Show>
              <a href="#available" className="btn btn-secondary">
                See available tools
              </a>
            </div>
            <div className="hero-stats mt-5">
              <span className="hero-stat">
                {tools === undefined ? "..." : availableCount} tools available
              </span>
              <span className="hero-stat">{categoryCount} categories</span>
              <span className="hero-stat">Privacy first</span>
            </div>
          </div>

          <div className="hero-bento" aria-hidden="true">
            {HERO_STEPS.map((item, index) => (
              <article
                key={item.step}
                className={`hero-glass-card ${
                  index === 0
                    ? "hero-glass-card-main"
                    : index === 1
                      ? "hero-glass-card-mid"
                      : "hero-glass-card-low"
                }`}
              >
                <ToolPhoto
                  name={item.name}
                  category={item.category}
                  sizes={index === 0 ? "360px" : "240px"}
                />
                <div className="p-3.5">
                  <div className="flex items-center gap-2">
                    <span className="hero-step-index">{item.step}</span>
                    <h2 className="font-medium">{item.title}</h2>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                    {item.copy}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="available" className="mt-8">
          <h2 className="font-serif text-2xl">Available now</h2>
          <FilterBar
            category={category}
            query={query}
            onCategoryChange={setCategory}
            onQueryChange={setQuery}
            className="mt-4"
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
            <ul className="mt-6 grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
