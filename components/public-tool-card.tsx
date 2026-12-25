import { ToolPhoto } from "./tool-photo";

type PublicToolCardProps = {
  name: string;
  category: string;
  stagger?: number;
};

export function PublicToolCard({
  name,
  category,
  stagger = 0,
}: PublicToolCardProps) {
  return (
    <li
      className="market-card cascade-item"
      style={{ ["--stagger" as string]: stagger }}
    >
      <ToolPhoto name={name} category={category} pill="Available" />
      <div className="p-5">
        <p className="eyebrow-pill">{category}</p>
        <p className="mt-3 font-medium text-[var(--ink)]">{name}</p>
      </div>
    </li>
  );
}
