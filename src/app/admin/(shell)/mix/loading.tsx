import { Skeleton } from "@/components/ui/skeleton";
import { mixerCopy as t } from "@/features/mixer/messages";

export default function Loading() {
  return (
    <section
      aria-busy="true"
      aria-label={t.loading}
      className="mx-auto flex max-w-4xl flex-col gap-6"
    >
      <Skeleton className="h-9 w-48" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-96 w-full rounded-lg" />
    </section>
  );
}
