export function isClerkConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
      process.env.CLERK_SECRET_KEY,
  );
}

export function isConvexConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_CONVEX_URL);
}

export function isAppConfigured(): boolean {
  return isClerkConfigured() && isConvexConfigured();
}

export function missingConfigKeys(): string[] {
  const missing: string[] = [];
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
    missing.push("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY");
  }
  if (!process.env.CLERK_SECRET_KEY) {
    missing.push("CLERK_SECRET_KEY");
  }
  if (!process.env.NEXT_PUBLIC_CONVEX_URL) {
    missing.push("NEXT_PUBLIC_CONVEX_URL");
  }
  return missing;
}
