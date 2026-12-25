import { Skeleton } from "@/components/ui/skeleton";
import { slipCopy } from "@/features/classes/report-copy";

export default function Loading() {
  return (
    <section
      aria-busy="true"
      aria-label={slipCopy.loading}
      className="mx-auto flex max-w-4xl flex-col gap-6"
    >
      <div className="space-y-2">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-5 w-96 max-w-full" />
      </div>
      <Skeleton className="h-12 w-full max-w-sm" />
      <Skeleton className="h-[80vh] w-full rounded-lg" />
    </section>
  );
}
