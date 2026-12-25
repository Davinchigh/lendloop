"use client";

import { useClerk, useUser } from "@clerk/nextjs";

export function AccountChip() {
  const { user } = useUser();
  const { openUserProfile } = useClerk();
  const initials = initialsFrom(
    user?.fullName || user?.firstName || user?.username || "Neighbor",
  );

  return (
    <button
      type="button"
      className="account-chip"
      aria-label="Account"
      onClick={() => openUserProfile()}
    >
      {initials}
    </button>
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
