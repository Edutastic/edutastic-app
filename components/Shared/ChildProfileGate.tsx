import { Suspense, type ReactNode } from "react";
import { requireChildProfile } from "../../lib/child-profiles/guard";

async function Gate({ children }: { children: ReactNode }) {
  await requireChildProfile();
  return <>{children}</>;
}

/** Wrap a play area in this (from a layout) so it needs a child profile. */
export default function ChildProfileGate({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <main className="ed-container ed-page">
          <p role="status">Loading…</p>
        </main>
      }
    >
      <Gate>{children}</Gate>
    </Suspense>
  );
}
