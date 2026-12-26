"use client";

import { useQuery } from "convex/react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { api } from "@/convex/_generated/api";
import { matchesQuery } from "@/lib/search";
import { useSignedIn } from "./auth-gate";

type CommandPaletteProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isAdmin: boolean;
};

type CommandItem = {
  id: string;
  label: string;
  hint: string;
  href: string;
};

const PAGES: CommandItem[] = [
  { id: "home", label: "Home", hint: "Marketplace", href: "/" },
  { id: "tools", label: "Catalog", hint: "All tools", href: "/tools" },
  { id: "listings", label: "My Listings", hint: "Lender", href: "/listings" },
  { id: "requests", label: "My Requests", hint: "Borrower", href: "/requests" },
  { id: "incoming", label: "Incoming Requests", hint: "Lender", href: "/incoming" },
];

export function CommandPalette({
  open,
  onOpenChange,
  isAdmin,
}: CommandPaletteProps) {
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onOpenChange(!open);
      }
      if (event.key === "Escape") {
        onOpenChange(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onOpenChange, open]);

  if (!open) {
    return null;
  }

  return <CommandDialog onOpenChange={onOpenChange} isAdmin={isAdmin} />;
}

function CommandDialog({
  onOpenChange,
  isAdmin,
}: {
  onOpenChange: (open: boolean) => void;
  isAdmin: boolean;
}) {
  const router = useRouter();
  const signedIn = useSignedIn();
  const [query, setQuery] = useState("");
  const publicTools = useQuery(
    api.tools.listPublicAvailable,
    signedIn ? "skip" : {},
  );
  const boardTools = useQuery(api.tools.listBoard, signedIn ? {} : "skip");

  const items = useMemo(() => {
    const pages = isAdmin
      ? [...PAGES, { id: "admin", label: "Admin Console", hint: "Trust", href: "/admin" }]
      : PAGES;
    const pageHits = pages
      .filter((item) => matchesQuery(`${item.label} ${item.hint}`, query))
      .map((item) => ({ ...item, kind: "page" as const }));

    const tools = signedIn
      ? (boardTools ?? []).map((tool) => ({
          id: tool._id,
          label: tool.name,
          hint: tool.category,
          href: "/tools",
          kind: "tool" as const,
        }))
      : (publicTools ?? []).map((tool) => ({
          id: `${tool.category}-${tool.name}`,
          label: tool.name,
          hint: tool.category,
          href: "/",
          kind: "tool" as const,
        }));

    const toolHits = tools.filter((item) =>
      matchesQuery(`${item.label} ${item.hint}`, query),
    );

    return [...pageHits, ...toolHits].slice(0, 12);
  }, [boardTools, isAdmin, publicTools, query, signedIn]);

  return (
    <div className="command-backdrop" onClick={() => onOpenChange(false)}>
      <div
        className="command-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Search LendLoop"
        onClick={(event) => event.stopPropagation()}
      >
        <input
          autoFocus
          className="command-input"
          placeholder="Search tools and pages"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <div className="command-list">
          {items.length === 0 ? (
            <p className="command-empty">No matches for that search.</p>
          ) : (
            items.map((item) => (
              <button
                key={`${item.kind}-${item.id}`}
                type="button"
                className="command-item"
                onClick={() => {
                  onOpenChange(false);
                  router.push(item.href);
                }}
              >
                <span>{item.label}</span>
                <span className="text-sm text-[var(--muted)]">{item.hint}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
