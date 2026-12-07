import { Suspense } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
export default function Page() {
  return (
    <Suspense
      fallback={
        <main className="studio" aria-busy="true">
          <div className="brand">
            <h1>paintbox</h1>
          </div>
        </main>
      }
    >
      <AppLayout />
    </Suspense>
  );
}
