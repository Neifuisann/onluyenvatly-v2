import { Skeleton } from "@/components/ui/skeleton";
import { overviewCopy as t } from "@/features/admin/messages";

export default function Loading() {
  return (
    <section
      aria-busy="true"
      aria-label={t.loading}
      className="mx-auto flex max-w-6xl flex-col gap-6"
    >
      <div className="space-y-2">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-5 w-80 max-w-full" />
      </div>
      <Skeleton className="h-96 w-full rounded-xl lg:h-72" />
      <Skeleton className="h-64 w-full rounded-lg lg:h-24" />
      <Skeleton className="h-96 w-full rounded-lg" />
    </section>
  );
}
