"use client";

import { SignInButton } from "@clerk/nextjs";
import { useConvexAuth } from "convex/react";
import type { ReactNode } from "react";
import { UiButton } from "./ui-button";

type AuthGateProps = {
  children: ReactNode;
};

export function AuthGate({ children }: AuthGateProps) {
  const { isAuthenticated, isLoading } = useConvexAuth();

  if (isLoading) {
    return <p className="text-[var(--muted)]">Checking your session...</p>;
  }

  if (!isAuthenticated) {
    return (
      <div className="frost-panel rounded-[20px] p-8">
        <p className="text-lg text-[var(--ink)]">Sign in to lend or borrow.</p>
        <p className="mt-2 text-[var(--muted)]">
          The board is private to neighbors who have an account.
        </p>
        <SignInButton mode="modal">
          <UiButton className="mt-5">Sign in to lend or borrow</UiButton>
        </SignInButton>
      </div>
    );
  }

  return children;
}

export function useSignedIn(): boolean {
  const { isAuthenticated } = useConvexAuth();
  return isAuthenticated;
}
