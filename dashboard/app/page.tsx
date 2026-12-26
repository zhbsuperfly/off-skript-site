import DashboardTemplate from "@/components/smoothui/dashboard-template";
import { getPipelineSnapshot, pipelineCacheKey } from "@/lib/pipeline/load";
import { connection } from "next/server";
import { Suspense } from "react";

const DashboardLoader = async () => {
  // Read env at request time so Vercel credentials are not frozen into a
  // disconnected prerender from a build that ran without them.
  await connection();
  const snapshot = await getPipelineSnapshot(pipelineCacheKey());
  return <DashboardTemplate snapshot={snapshot} />;
};

export default function Page() {
  return (
    <main className="h-dvh">
      <Suspense
        fallback={
          <div className="grid h-full place-items-center text-muted-foreground text-sm">
            Loading the pipeline…
          </div>
        }
      >
        <DashboardLoader />
      </Suspense>
    </main>
  );
}
