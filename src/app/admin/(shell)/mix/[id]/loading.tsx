import { Skeleton } from "@/components/ui/skeleton";
import { mixerCopy as t } from "@/features/mixer/messages";

export default function Loading() {
  return (
    <section
      aria-busy="true"
      aria-label={t.loading}
      className="mx-auto flex max-w-7xl flex-col gap-6"
    >
      <Skeleton className="h-9 w-80 max-w-full" />
      <div className="grid gap-6 xl:grid-cols-[23rem_minmax(0,1fr)]">
        <Skeleton className="h-[32rem] rounded-lg" />
        <div className="flex flex-col gap-4">
          <Skeleton className="h-64 rounded-lg" />
          <Skeleton className="h-24 rounded-lg" />
          <Skeleton className="h-96 rounded-sm" />
        </div>
      </div>
    </section>
  );
}
