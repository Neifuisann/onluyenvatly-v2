import { Skeleton } from "@/components/ui/skeleton";
import { reportCopy } from "@/features/classes/report-copy";

export default function Loading() {
  return (
    <section
      aria-busy="true"
      aria-label={reportCopy.loading}
      className="mx-auto flex max-w-7xl flex-col gap-6"
    >
      <div className="space-y-2">
        <Skeleton className="h-9 w-72 max-w-full" />
        <Skeleton className="h-5 w-80 max-w-full" />
      </div>
      <Skeleton className="h-40 w-full rounded-lg" />
      <Skeleton className="h-44 w-full rounded-lg lg:h-24" />
      <Skeleton className="h-[60vh] w-full rounded-lg" />
    </section>
  );
}
