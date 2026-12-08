import { Suspense } from "react";
import { AppLayout } from "@/components/layout/app-layout";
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
