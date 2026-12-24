"use client";

import { useConvexAuth, useMutation } from "convex/react";
import { useEffect } from "react";
import { api } from "@/convex/_generated/api";

export function EnsureUser() {
  const { isAuthenticated } = useConvexAuth();
  const ensureCurrentUser = useMutation(api.users.ensureCurrentUser);

  useEffect(() => {
    if (isAuthenticated) {
      void ensureCurrentUser();
    }
  }, [ensureCurrentUser, isAuthenticated]);

  return null;
}
