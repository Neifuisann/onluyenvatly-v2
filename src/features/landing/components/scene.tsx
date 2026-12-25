import { clsx } from "clsx";
import type { ComponentProps, ReactNode } from "react";
import { Thread } from "./thread";

/** A screen of the landing film: the thread on the left, the scene beside it. */
export function Scene({
  id,
  ink = false,
  thread,
  className,
  children,
}: {
  /** Of its heading. */
  id: string;
  /** On the dark stage. */
  ink?: boolean;
  thread: Omit<ComponentProps<typeof Thread>, "id">;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      // `dark` picks the palette made for dark surfaces, in both themes.
      className={clsx(
        "relative overflow-x-clip",
        ink && "dark bg-ink text-ink-foreground",
      )}
    >
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <Thread id={id} {...thread} />
        <div className={clsx("ld-beside relative", className)}>{children}</div>
      </div>
    </section>
  );
}
