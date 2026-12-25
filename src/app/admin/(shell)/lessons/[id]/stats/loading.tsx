import { Skeleton } from "@/components/ui/skeleton";
import { statsCopy as t } from "@/features/lessons/messages";

export default function Loading() {
  return (
    <section
      aria-busy="true"
      aria-label={t.loading}
      className="mx-auto flex max-w-6xl flex-col gap-6"
    >
      <Skeleton className="h-8 w-64 max-w-full" />
      <Skeleton className="h-11 w-72 max-w-full" />
      <Skeleton className="h-44 w-full rounded-lg sm:h-24" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Skeleton className="h-96 w-full rounded-lg" />
        <Skeleton className="h-96 w-full rounded-lg" />
      </div>
      {["e", "f", "g"].map((key) => (
        <Skeleton key={key} className="h-56 w-full rounded-lg" />
      ))}
    </section>
  );
}
