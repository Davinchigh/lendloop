"use client";

import { Show, SignInButton } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { Menu, Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { api } from "@/convex/_generated/api";
import { AccountChip } from "./account-chip";
import { CommandPalette } from "./command-palette";
import { DarkSidebar } from "./dark-sidebar";
import { EnsureUser } from "./ensure-user";
import { SlidingLens } from "./sliding-lens";
import { ThemeToggle } from "./theme-toggle";
import { UiButton } from "./ui-button";

const NAV = [
  { href: "/tools", label: "All Tools" },
  { href: "/listings", label: "My Listings" },
  { href: "/requests", label: "My Requests" },
  { href: "/incoming", label: "Incoming Requests" },
];

const PAGE_TITLES: Record<string, string> = {
  "/": "Marketplace",
  "/tools": "Catalog",
  "/listings": "My Listings",
  "/requests": "My Requests",
  "/incoming": "Incoming Requests",
  "/admin": "Admin Console",
};

export function AppShell({
  children,
  variant = "app",
}: {
  children: ReactNode;
  variant?: "app" | "public";
}) {
  const pathname = usePathname();
  const me = useQuery(api.users.current);
  const items = me?.role === "admin" ? [...NAV, { href: "/admin", label: "Admin Console" }] : NAV;
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const title = PAGE_TITLES[pathname] ?? "LendLoop";

  return (
    <div className={`app-frame-shell ${variant === "public" ? "is-public" : ""}`}>
      <EnsureUser />

      <div className="theme-light-only">
        {variant === "public" ? (
          <header className="fixed inset-x-0 top-0 z-10 px-4 pt-4">
            <div className="liquid-glass liquid-glass-nav mx-auto flex w-full max-w-6xl items-center justify-between rounded-[24px] px-5 py-4">
              <p className="font-serif text-2xl">LendLoop</p>
              <div className="flex items-center gap-2">
                <ThemeToggle />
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
            </div>
          </header>
        ) : (
          <header className="fixed inset-x-0 top-0 z-10 px-4 pt-4">
            <div className="liquid-glass liquid-glass-nav mx-auto flex w-full max-w-6xl flex-col gap-4 rounded-[24px] px-5 py-4 md:flex-row md:items-center md:justify-between">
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
                <ThemeToggle />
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
        )}
      </div>

      <div className="theme-dark-only dark-chrome">
        <DarkSidebar
          open={sidebarOpen}
          onNavigate={() => setSidebarOpen(false)}
          onSearch={() => setPaletteOpen(true)}
        />
        <div className="dark-chrome-main">
          <div className="mobile-bar">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setSidebarOpen((open) => !open)}
              aria-label="Open navigation"
            >
              <Menu size={16} />
            </button>
            <p className="app-topbar-title">{title}</p>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setPaletteOpen(true)}
              aria-label="Search"
            >
              <Search size={16} />
            </button>
          </div>
          <header className="app-topbar">
            <p className="app-topbar-title">{title}</p>
          </header>
        </div>
        <CommandPalette
          open={paletteOpen}
          onOpenChange={setPaletteOpen}
          isAdmin={me?.role === "admin"}
        />
      </div>

      <main
        className={`app-page mx-auto w-full max-w-6xl px-6 pb-10 ${
          variant === "public" ? "is-public pt-24" : "pt-28 md:pt-32"
        }`}
      >
        {children}
      </main>
    </div>
  );
}
