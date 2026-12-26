"use client";

import { TOOL_CATEGORIES } from "@/convex/lib/constants";
import { SlidingLens } from "./sliding-lens";

type FilterBarProps = {
  category: string;
  query: string;
  onCategoryChange: (category: string) => void;
  onQueryChange: (query: string) => void;
  className?: string;
};

export function FilterBar({
  category,
  query,
  onCategoryChange,
  onQueryChange,
  className = "mt-8",
}: FilterBarProps) {
  const activeKey = category || "all";

  return (
    <div className={`filter-bar ${className}`}>
      <SlidingLens activeKey={activeKey} className="min-w-0">
        <FilterChip
          lensKey="all"
          active={activeKey === "all"}
          onClick={() => onCategoryChange("")}
        >
          All
        </FilterChip>
        {TOOL_CATEGORIES.map((item) => (
          <FilterChip
            key={item}
            lensKey={item}
            active={activeKey === item}
            onClick={() => onCategoryChange(item)}
          >
            {item}
          </FilterChip>
        ))}
      </SlidingLens>
      <label className="sr-only" htmlFor="tool-search">
        Search tools
      </label>
      <input
        id="tool-search"
        className="field md:max-w-56"
        placeholder="Search tools"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
      />
    </div>
  );
}

function FilterChip({
  lensKey,
  active,
  onClick,
  children,
}: {
  lensKey: string;
  active: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      data-lens-key={lensKey}
      className={`nav-link relative z-10 rounded-full px-3 py-1.5 text-sm ${
        active ? "is-active" : ""
      }`}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
