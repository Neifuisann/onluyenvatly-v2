import type * as React from "react";
import { type VariantProps, variants } from "@/lib/variants";

/**
 * 07 §3.3: a pill that labels a status, a count or a fact next to a title.
 * One shape for the whole app; the word carries the meaning and the tone
 * only reinforces it (07 §1). Every tone pair is checked by
 * `pnpm check:contrast`.
 */
export const badgeVariants = variants(
  "inline-flex w-fit shrink-0 items-center gap-1 whitespace-nowrap rounded-full font-semibold leading-tight [&_svg]:shrink-0",
  {
    variants: {
      tone: {
        /** Neutral facts: "Lưu trữ", a count, a grade. */
        neutral: "bg-muted text-muted-foreground",
        /** Neutral but read first, e.g. a score. */
        strong: "bg-muted text-foreground",
        /** Selected or informational. */
        primary: "bg-primary-soft text-primary",
        /** Needs attention: a request, a pending item, a highlight. */
        accent: "bg-accent-soft text-accent-text",
        success: "bg-success-soft text-success-text",
        danger: "bg-danger-soft text-danger-text",
        /** Waiting on someone (pending approval). */
        warning: "bg-warning/25 text-foreground",
        /** On light surfaces, the navy chip (question number). */
        ink: "bg-ink text-ink-foreground",
        /** On cards over imagery (lesson covers). */
        surface: "bg-surface text-surface-foreground shadow-card",
      },
      size: {
        sm: "px-2 py-0.5 text-xs [&_svg]:size-3.5",
        md: "px-3 py-1 text-sm [&_svg]:size-4",
      },
    },
    defaults: { tone: "neutral", size: "sm" },
  },
);

export type BadgeProps = React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & {
    /** A leading dot: marks a lifecycle status (Nháp, Đã duyệt…). */
    dot?: boolean;
  };

export function Badge({
  className,
  tone,
  size,
  dot,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      data-slot="badge"
      className={badgeVariants({ tone, size, className })}
      {...props}
    >
      {dot && <span aria-hidden className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}
