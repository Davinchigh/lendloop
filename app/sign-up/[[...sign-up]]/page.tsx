import { SignUp } from "@clerk/nextjs";
import { Suspense } from "react";

export default function SignUpPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-16">
      <div className="frost-panel rounded-[20px] p-4">
        <Suspense fallback={<p className="text-[var(--muted)]">Loading sign up...</p>}>
          <SignUp />
        </Suspense>
      </div>
    </main>
  );
}
