import { cn } from "@/lib/utils";

/** The brand mark: the Physics Bunny's head with its atom orbit. Apart from `Logo` so the
    404 fallback, part of every page, does not bring `next/link` along. */
export function LogoMark({ className }: { className?: string }) {
  return (
    // Pre-sized static art (160 px WebP), see scripts/optimize-mascot.ts.
    // biome-ignore lint/performance/noImgElement: ADR-006, no optimization quota for static art
    <img
      src="/brand/mark.webp"
      alt=""
      aria-hidden
      width={40}
      height={40}
      draggable={false}
      className={cn("size-10 shrink-0 select-none", className)}
    />
  );
}
