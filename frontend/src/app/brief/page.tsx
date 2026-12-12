import { Suspense } from "react";
import { BriefGenerator } from "@/components/brief-generator";
import { Skeleton } from "@/components/ui/skeleton";
import { getCatalog, getTrends } from "@/lib/api";

export default function BriefPage({ searchParams }: PageProps<"/brief">) {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-radar">Brief de conținut</p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">De la trend la clipul de mâine.</h1>
        <p className="max-w-2xl text-muted-foreground text-pretty">
          Alegi un trend și o piesă din catalog. AI-ul scrie un brief gata de filmat, legat de semnalele care au
          declanșat alerta.
        </p>
      </div>
      <Suspense fallback={<Skeleton className="h-96 rounded-xl" />}>
        <BriefLoader searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function BriefLoader({ searchParams }: { searchParams: PageProps<"/brief">["searchParams"] }) {
  const [{ trend }, trends, tracks] = await Promise.all([searchParams, getTrends(), getCatalog()]);
  return (
    <BriefGenerator
      trends={trends}
      tracks={tracks}
      initialTrend={typeof trend === "string" ? trend : undefined}
    />
  );
}
