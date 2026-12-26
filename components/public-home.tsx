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
      <section className="theme-light-only grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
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

      <section className="theme-dark-only">
        <p className="text-xs font-semibold tracking-[0.16em] text-[var(--muted)] uppercase">
          Neighborhood tools
        </p>
        <h1 className="page-title mt-2 max-w-xl text-[1.85rem] leading-tight">
          Borrow what you need. Lend what you don&apos;t.
        </h1>
        <p className="mt-2 max-w-2xl text-[0.95rem] leading-6 text-[var(--muted)]">
          See which tools are free to borrow. Owner names and contact details
          stay private until you sign in.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Show when="signed-out">
            <SignInButton mode="modal">
              <UiButton>Sign in to borrow</UiButton>
            </SignInButton>
          </Show>
          <Show when="signed-in">
            <Link href="/tools" className="btn btn-primary">
              Go to Catalog
            </Link>
          </Show>
          <a href="#available" className="btn btn-secondary">
            See available tools
          </a>
        </div>
      </section>

      <section className="theme-dark-only kpi-grid mt-5">
        <article className="kpi-card">
          <p className="text-sm text-[var(--muted)]">Tools available</p>
          <p className="kpi-value">{tools === undefined ? "..." : availableCount}</p>
          <p className="kpi-delta is-up">Ready to borrow</p>
        </article>
        <article className="kpi-card">
          <p className="text-sm text-[var(--muted)]">Categories</p>
          <p className="kpi-value">{categoryCount}</p>
          <p className="kpi-delta is-warn">Across the neighborhood</p>
        </article>
        <article className="kpi-card">
          <p className="text-sm text-[var(--muted)]">Privacy</p>
          <p className="kpi-value">On</p>
          <p className="kpi-delta is-up">Owners stay hidden</p>
        </article>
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

      <section className="theme-dark-only mt-8">
        <h2 className="page-title text-[1.15rem]">How borrowing works</h2>
        <div className="hero-bento mt-4" aria-hidden="true">
          {HERO_STEPS.map((item, index) => (
            <article
              key={item.step}
              className={`hero-glass-card ${
                index === 0 ? "hero-glass-card-main" : ""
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
    </div>
  );
}
