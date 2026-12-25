type NeighborChipProps = {
  name: string;
};

export function NeighborChip({ name }: NeighborChipProps) {
  return (
    <span className="neighbor-chip">
      <span className="neighbor-avatar" aria-hidden="true">
        {initialsFrom(name)}
      </span>
      {name}
    </span>
  );
}

function initialsFrom(value: string): string {
  const parts = value
    .split(/\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length === 0) {
    return "N";
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}
