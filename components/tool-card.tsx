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
      className="market-card cascade-item"
      style={{ ["--stagger" as string]: stagger }}
    >
      <ToolPhoto name={name} category={category} pill={pill} />
      <div className="flex flex-col gap-3 p-5">
        <div>
          <p className="eyebrow-pill">{category}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-medium">{name}</h2>
            {trustedLender ? <TrustedBadge /> : null}
          </div>
          {meta ? (
            <p className="mt-2 text-sm text-[var(--muted)]">{meta}</p>
          ) : null}
          {description ? (
            <p className="mt-3 max-w-2xl leading-7">{description}</p>
          ) : null}
        </div>
        {actions ? <div className="mt-1 flex flex-wrap gap-2">{actions}</div> : null}
      </div>
    </li>
  );
}
