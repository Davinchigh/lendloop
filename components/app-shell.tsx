"use client";

import { Show, SignInButton, UserButton } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { api } from "@/convex/_generated/api";
import { EnsureUser } from "./ensure-user";

const NAV = [
  { href: "/tools", label: "All Tools" },
  { href: "/listings", label: "My Listings" },
  { href: "/requests", label: "My Requests" },
  { href: "/incoming", label: "Incoming Requests" },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const me = useQuery(api.users.current);

  return (
    <div className="min-h-screen">
      <EnsureUser />
      <header className="border-b border-[var(--line)] bg-[var(--surface)]">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-6 py-5 md:flex-row md:items-center md:justify-between">
          <Link href="/" className="font-serif text-2xl text-[var(--ink)]">
            LendLoop
          </Link>
          <nav className="flex flex-wrap items-center gap-2">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-3 py-1.5 text-sm ${
                  pathname === item.href
                    ? "bg-[var(--forest)] text-white"
                    : "text-[var(--muted)] hover:bg-[var(--paper-strong)]"
                }`}
              >
                {item.label}
              </Link>
            ))}
            {me?.role === "admin" ? (
              <Link
                href="/admin"
                className={`rounded-full px-3 py-1.5 text-sm ${
                  pathname === "/admin"
                    ? "bg-[var(--forest)] text-white"
                    : "text-[var(--muted)] hover:bg-[var(--paper-strong)]"
                }`}
              >
                Admin Console
              </Link>
            ) : null}
            <Show when="signed-out">
              <SignInButton mode="modal">
                <button className="rounded-full bg-[var(--forest)] px-4 py-1.5 text-sm text-white">
                  Sign in to lend or borrow
                </button>
              </SignInButton>
            </Show>
            <Show when="signed-in">
              <UserButton />
            </Show>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-6 py-10">{children}</main>
    </div>
  );
}
