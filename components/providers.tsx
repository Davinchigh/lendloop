"use client";

import { ClerkProvider, useAuth } from "@clerk/nextjs";
import { ConvexReactClient } from "convex/react";
import { ConvexProviderWithClerk } from "convex/react-clerk";
import type { ReactNode } from "react";

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
const convex = convexUrl ? new ConvexReactClient(convexUrl) : null;

export function Providers({ children }: { children: ReactNode }) {
  if (!convex) {
    return children;
  }

  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorPrimary: "#f5f5f7",
          colorPrimaryForeground: "#0b0b0c",
          colorBackground: "#121214",
          colorForeground: "#f5f5f7",
          colorMutedForeground: "#8b8b93",
          colorInput: "#0b0b0c",
          colorInputForeground: "#f5f5f7",
          colorNeutral: "#f5f5f7",
          colorDanger: "#f07167",
          borderRadius: "8px",
        },
      }}
    >
      <ConvexProviderWithClerk client={convex} useAuth={useAuth}>
        {children}
      </ConvexProviderWithClerk>
    </ClerkProvider>
  );
}
