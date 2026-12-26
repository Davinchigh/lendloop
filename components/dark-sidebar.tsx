"use client";

import { Show, SignInButton, useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import {
  ArrowLeftRight,
  ClipboardList,
  House,
  Inbox,
  LayoutGrid,
  Search,
  Shield,
  Wrench,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { api } from "@/convex/_generated/api";
import { AccountChip } from "./account-chip";
import { ThemeToggle } from "./theme-toggle";
import { UiButton } from "./ui-button";

export function DarkSidebar({
  open,
  onNavigate,
  onSearch,
}: {
  open: boolean;
  onNavigate: () => void;
  onSearch: () => void;
}) {
  const pathname = usePathname();
  const me = useQuery(api.users.current);
  const { user } = useUser();
  const isAdmin = me?.role === "admin";

  return (
    <aside className={`app-sidebar ${open ? "is-open" : ""}`}>
      <Link href="/" className="app-brand" onClick={onNavigate}>
        <span className="app-brand-mark">
          <Wrench size={14} />
        </span>
        <span className="app-brand-name">LendLoop</span>
      </Link>

      <button type="button" className="sidebar-search" onClick={onSearch}>
        <Search size={14} />
        <span className="sidebar-search-label">Search...</span>
        <span className="kbd">⌘K</span>
      </button>

      <nav className="nav-group" aria-label="Marketplace">
        <p className="nav-group-label">Marketplace</p>
        <NavItem href="/" active={pathname === "/"} icon={<House />} onClick={onNavigate}>
          Home
        </NavItem>
        <NavItem
          href="/tools"
          active={pathname === "/tools"}
          icon={<LayoutGrid />}
          onClick={onNavigate}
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
          onClick={onNavigate}
        >
          My Listings
        </NavItem>
        <NavItem
          href="/incoming"
          active={pathname === "/incoming"}
          icon={<Inbox />}
          onClick={onNavigate}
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
          onClick={onNavigate}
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
            onClick={onNavigate}
          >
            Admin Console
          </NavItem>
        </nav>
      ) : null}

      <div className="sidebar-spacer" />
      <ThemeToggle />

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
