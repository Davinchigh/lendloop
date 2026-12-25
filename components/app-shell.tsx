"use client";

import { Show, SignInButton } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { api } from "@/convex/_generated/api";
import { AccountChip } from "./account-chip";
import { EnsureUser } from "./ensure-user";
import { SlidingLens } from "./sliding-lens";
import { UiButton } from "./ui-button";

const NAV = [
  { href: "/tools", label: "All Tools" },
  { href: "/listings", label: "My Listings" },
  { href: "/requests", label: "My Requests" },
  { href: "/incoming", label: "Incoming Requests" },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const me = useQuery(api.users.current);
  const items = me?.role === "admin" ? [...NAV, { href: "/admin", label: "Admin Console" }] : NAV;

  return (
    <div className="min-h-screen">
      <EnsureUser />
      <header className="fixed inset-x-0 top-0 z-10 px-4 pt-4">
        <div className="liquid-glass liquid-glass-nav mx-auto flex w-full max-w-6xl flex-col gap-4 rounded-[24px] px-5 py-4 backdrop-blur-[24px] backdrop-saturate-[1.8] md:flex-row md:items-center md:justify-between">
          <Link href="/" className="font-serif text-2xl text-[var(--ink)]">
            LendLoop
          </Link>
          <nav className="flex flex-wrap items-center gap-2">
            <SlidingLens activeKey={pathname}>
              {items.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    data-lens-key={item.href}
                    className={`nav-link relative z-10 rounded-full px-3 py-1.5 text-sm ${
                      active ? "is-active text-white" : "text-[var(--muted)]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </SlidingLens>
            <Show when="signed-out">
              <SignInButton mode="modal">
                <UiButton className="px-4 py-1.5">Sign in to lend or borrow</UiButton>
              </SignInButton>
            </Show>
            <Show when="signed-in">
              <AccountChip />
            </Show>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-6 pb-10 pt-28 md:pt-32">{children}</main>
    </div>
  );
}
