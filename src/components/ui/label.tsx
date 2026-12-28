import type * as React from "react";
import { cn } from "@/lib/utils";

/** The look of every field's label, also used by a fieldset's legend. */
export const labelClass = "font-semibold text-foreground text-sm";

/** A fieldset's visible legend: the label look, with room above the options. */
export const legendClass = cn(labelClass, "mb-2");

export function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: callers pass htmlFor
    <label data-slot="label" className={cn(labelClass, className)} {...props} />
  );
}
