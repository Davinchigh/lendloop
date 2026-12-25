import type { ReactNode } from "react";
import type { ToolCategory } from "@/convex/lib/constants";
import { statusLabel } from "./status-badge";
import { ToolPhoto } from "./tool-photo";
import { TrustedBadge } from "./trusted-badge";

type ToolCardProps = {
  name: string;
  category: ToolCategory | string;
  condition?: string;
  description?: string;
  lenderDisplayName?: string;
  available?: boolean;
  trustedLender?: boolean;
  stagger?: number;
  actions?: ReactNode;
};

export function ToolCard({
  name,
  category,
  condition,
  description,
  lenderDisplayName,
  available,
  trustedLender,
  stagger = 0,
  actions,
}: ToolCardProps) {
  const meta = [condition, lenderDisplayName].filter(Boolean).join(" · ");
  const pill =
    available === undefined
      ? undefined
      : statusLabel(available ? "available" : "loaned");

  return (
    <li
      className="market-card cascade-item flex h-full flex-col"
      style={{ ["--stagger" as string]: stagger }}
    >
      <ToolPhoto name={name} category={category} pill={pill} />
      <div className="flex flex-1 flex-col p-5">
        <p className="eyebrow-pill self-start">{category}</p>
        <div className="mt-3 flex min-h-8 flex-wrap items-center gap-2">
          <h2 className="text-xl font-medium">{name}</h2>
          {trustedLender ? <TrustedBadge /> : null}
        </div>
        {meta ? (
          <p className="mt-2 text-sm text-[var(--muted)]">{meta}</p>
        ) : null}
        <p className="mt-3 line-clamp-2 min-h-[3.5rem] leading-7">
          {description ?? ""}
        </p>
        <div className="mt-auto flex h-[2.15rem] flex-wrap items-center gap-2 pt-4 box-content">
          {actions}
        </div>
      </div>
    </li>
  );
}
