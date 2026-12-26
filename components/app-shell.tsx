"use client";

import { Show, SignInButton, useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import {
  ArrowLeftRight,
  ClipboardList,
  House,
  Inbox,
  LayoutGrid,
  Menu,
  Search,
  Shield,
  Wrench,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { api } from "@/convex/_generated/api";
import { AccountChip } from "./account-chip";
import { CommandPalette } from "./command-palette";
import { EnsureUser } from "./ensure-user";
import { UiButton } from "./ui-button";

const PAGE_TITLES: Record<string, string> = {
  "/": "Marketplace",
  "/tools": "Catalog",
  "/listings": "My Listings",
  "/requests": "My Requests",
  "/incoming": "Incoming Requests",
  "/admin": "Admin Console",
};

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const me = useQuery(api.users.current);
  const { user } = useUser();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isAdmin = me?.role === "admin";
  const title = PAGE_TITLES[pathname] ?? "LendLoop";

  return (
    <div className="app-shell">
      <EnsureUser />
      <aside className={`app-sidebar ${sidebarOpen ? "is-open" : ""}`}>
        <Link href="/" className="app-brand" onClick={() => setSidebarOpen(false)}>
          <span className="app-brand-mark">
            <Wrench size={14} />
          </span>
          <span className="app-brand-name">LendLoop</span>
        </Link>

        <button
          type="button"
          className="sidebar-search"
          onClick={() => setPaletteOpen(true)}
        >
          <Search size={14} />
          <span className="sidebar-search-label">Search...</span>
          <span className="kbd">⌘K</span>
        </button>

        <nav className="nav-group" aria-label="Marketplace">
          <p className="nav-group-label">Marketplace</p>
          <NavItem
            href="/"
            active={pathname === "/"}
            icon={<House />}
            onClick={() => setSidebarOpen(false)}
          >
            Home
          </NavItem>
          <NavItem
            href="/tools"
            active={pathname === "/tools"}
            icon={<LayoutGrid />}
            onClick={() => setSidebarOpen(false)}
          >
            Catalog
          </NavItem>
        </nav>

        <nav className="nav-group" aria-label="Lending">
          <p className="nav-group-label">Lending</p>
          <NavItem
            href="/listings"
            active={pathname === "/listings"}
            icon={<ClipboardList />}
            onClick={() => setSidebarOpen(false)}
          >
            My Listings
          </NavItem>
          <NavItem
            href="/incoming"
            active={pathname === "/incoming"}
            icon={<Inbox />}
            onClick={() => setSidebarOpen(false)}
          >
            Incoming Requests
          </NavItem>
        </nav>

        <nav className="nav-group" aria-label="Borrowing">
          <p className="nav-group-label">Borrowing</p>
          <NavItem
            href="/requests"
            active={pathname === "/requests"}
            icon={<ArrowLeftRight />}
            onClick={() => setSidebarOpen(false)}
          >
            My Requests
          </NavItem>
        </nav>

        {isAdmin ? (
          <nav className="nav-group" aria-label="System">
            <p className="nav-group-label">System</p>
            <NavItem
              href="/admin"
              active={pathname === "/admin"}
              icon={<Shield />}
              onClick={() => setSidebarOpen(false)}
            >
              Admin Console
            </NavItem>
          </nav>
        ) : null}

        <div className="sidebar-spacer" />

        <Show when="signed-out">
          <SignInButton mode="modal">
            <UiButton className="w-full">Sign in to lend or borrow</UiButton>
          </SignInButton>
        </Show>
        <Show when="signed-in">
          <div className="sidebar-user">
            <AccountChip />
            <div className="sidebar-user-copy">
              <p className="sidebar-user-name">
                {user?.fullName || user?.firstName || "Neighbor"}
              </p>
              <p className="sidebar-user-role">
                {isAdmin ? "Admin" : me?.trustedLender ? "Trusted Lender" : "Neighbor"}
              </p>
            </div>
          </div>
        </Show>
      </aside>

      <div className="app-main">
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
        <main className="app-content">{children}</main>
      </div>

      <CommandPalette
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        isAdmin={Boolean(isAdmin)}
      />
    </div>
  );
}

function NavItem({
  href,
  active,
  icon,
  onClick,
  children,
}: {
  href: string;
  active: boolean;
  icon: ReactNode;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`nav-item ${active ? "is-active" : ""}`}
      onClick={onClick}
    >
      {icon}
      {children}
    </Link>
  );
}
