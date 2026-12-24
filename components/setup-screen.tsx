type SetupScreenProps = {
  missingKeys: string[];
};

export function SetupScreen({ missingKeys }: SetupScreenProps) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col justify-center px-6 py-16">
      <p className="text-sm font-medium tracking-[0.18em] text-[var(--forest)] uppercase">
        LendLoop
      </p>
      <h1 className="mt-4 font-serif text-4xl text-[var(--ink)]">
        Finish local setup
      </h1>
      <p className="mt-4 max-w-xl text-lg leading-8 text-[var(--muted)]">
        Borrow what you need. Lend what you don&apos;t. Add the Clerk and Convex
        keys below, then restart the dev server.
      </p>
      <ul className="mt-8 space-y-2 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6">
        {missingKeys.map((key) => (
          <li key={key} className="font-mono text-sm text-[var(--ink)]">
            {key}
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm leading-6 text-[var(--muted)]">
        Copy `.env.example` to `.env.local` and follow the README for Clerk,
        Convex, and n8n setup.
      </p>
    </main>
  );
}
