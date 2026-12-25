import { SignUp } from "@clerk/nextjs";
import { Suspense } from "react";

export default function SignUpPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-16">
      <Suspense fallback={<p className="text-[var(--muted)]">Loading sign up...</p>}>
        <SignUp />
      </Suspense>
    </main>
  );
}
