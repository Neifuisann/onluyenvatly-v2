import type * as React from "react";
import { type VariantProps, variants } from "@/lib/variants";

/**
 * 07 §3.3: pill buttons, ≥ 44 px touch targets for the default size. A short
 * press-in on `:active` confirms the tap on phones (off with reduced motion).
 */
export const buttonVariants = variants(
  "inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold text-sm transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-out active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&_svg]:size-5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-card hover:bg-primary-hover",
        secondary:
          "border border-border bg-surface text-foreground shadow-card hover:border-input hover:bg-muted/60",
        soft: "bg-primary-soft text-foreground hover:bg-primary-soft/70",
        ghost: "text-foreground hover:bg-muted",
        ink: "bg-ink-foreground text-ink hover:bg-ink-foreground/90",
        /* Game stage (B-05): the sun-yellow main action, and a quiet one. */
        accent:
          "bg-accent text-accent-foreground shadow-card hover:bg-accent/90",
        stage: "text-ink-foreground hover:bg-lane",
        danger:
          "bg-danger text-danger-foreground shadow-card hover:bg-danger-hover",
        /** A destructive step that opens a confirm first ("Xóa", "Xóa tài khoản"). */
        dangerSoft:
          "border border-border bg-surface text-danger-text shadow-card hover:border-danger-text/40 hover:bg-danger-soft",
        link: "h-auto rounded-sm px-0 text-primary underline-offset-4 hover:underline active:scale-100",
      },
      size: {
        default: "h-11 px-5",
        sm: "h-9 px-4",
        lg: "h-12 px-6 text-base",
        xl: "h-14 px-7 text-lg",
        icon: "size-11",
      },
    },
    defaults: { variant: "default", size: "default" },
  },
);

export type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants>;

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return (
    <button
      data-slot="button"
      className={buttonVariants({ variant, size, className })}
      {...props}
    />
  );
}
