"use client";

import { Show, SignInButton } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import Link from "next/link";
import { api } from "@/convex/_generated/api";

export function PublicHome() {
  const tools = useQuery(api.tools.listPublicAvailable);

  return (
    <div className="min-h-screen">
      <header className="border-b border-[var(--line)] bg-[var(--surface)]">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-5">
          <p className="font-serif text-2xl">LendLoop</p>
          <Show when="signed-out">
            <SignInButton mode="modal">
              <button className="rounded-full bg-[var(--forest)] px-4 py-2 text-sm text-white">
                Sign in to lend or borrow
              </button>
            </SignInButton>
          </Show>
          <Show when="signed-in">
            <Link
              href="/tools"
              className="rounded-full bg-[var(--forest)] px-4 py-2 text-sm text-white"
            >
              Open the board
            </Link>
          </Show>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-6 py-16">
        <p className="text-sm font-medium tracking-[0.18em] text-[var(--forest)] uppercase">
          Neighborhood tools
        </p>
        <h1 className="mt-4 max-w-2xl font-serif text-5xl leading-tight text-[var(--ink)]">
          Borrow what you need. Lend what you don&apos;t.
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-8 text-[var(--muted)]">
          See which tools are free to borrow. Owner names and contact details
          stay private until you sign in.
        </p>

        <section className="mt-12">
          <h2 className="font-serif text-2xl">Available now</h2>
          {tools === undefined ? (
            <p className="mt-6 text-[var(--muted)]">Loading tools...</p>
          ) : tools.length === 0 ? (
            <p className="mt-6 rounded-2xl border border-dashed border-[var(--line)] bg-[var(--surface)] p-8 text-[var(--muted)]">
              No tools are listed yet. Sign in to add the first one.
            </p>
          ) : (
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">
              {tools.map((tool) => (
                <li
                  key={`${tool.category}-${tool.name}`}
                  className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5"
                >
                  <p className="font-medium text-[var(--ink)]">{tool.name}</p>
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    {tool.category}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
