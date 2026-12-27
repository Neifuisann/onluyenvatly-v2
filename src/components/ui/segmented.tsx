import type * as React from "react";
import { cn } from "@/lib/utils";

/**
 * 07 §3.3: a segmented control is a muted pill track with the current choice
 * on a raised pill. Shared by `SegmentedControl` (radios, for a value) and
 * `SegmentedNav` (links, when the URL is the state) so both look the same.
 */
export const segmentedTrackClass =
  "flex w-fit max-w-full overflow-x-auto rounded-full bg-muted p-1 [scrollbar-width:none]";

export const segmentedItemClass =
  "inline-flex h-9 shrink-0 cursor-pointer select-none items-center justify-center gap-2 whitespace-nowrap rounded-full px-3.5 font-medium text-muted-foreground text-sm transition-[background-color,color,box-shadow] duration-150 hover:text-foreground [&_svg]:size-4 [&_svg]:shrink-0";

/** The raised pill, for an item that is on (`aria-current`, `aria-pressed`). */
export const segmentedActiveClass = "bg-surface text-foreground shadow-card";

export type SegmentedOption<V extends string> = {
  value: V;
  label: React.ReactNode;
  /** Names an icon-only option for screen readers. */
  ariaLabel?: string;
  disabled?: boolean;
};

/**
 * One choice from a few (sort order, grade, view). Native radios in a
 * fieldset: arrow keys move between options, forms post the value without
 * JavaScript, and the checked pill is styled by `:has(:checked)`, so it is
 * right before hydration too. Each radio covers its pill (transparent), so
 * a tap or a test's `check()` reaches the input, not a label over it.
 */
export function SegmentedControl<V extends string>({
  legend,
  name,
  options,
  value,
  defaultValue,
  onValueChange,
  disabled,
  fill,
  className,
}: {
  /** Read by screen readers only: the question the options answer. */
  legend: string;
  name: string;
  options: readonly SegmentedOption<V>[];
  value?: V;
  defaultValue?: V;
  onValueChange?: (value: V) => void;
  disabled?: boolean;
  /** Stretch to the container, options sharing the width (a phone toolbar). */
  fill?: boolean;
  className?: string;
}) {
  return (
    <fieldset
      data-slot="segmented"
      disabled={disabled}
      className={cn(
        segmentedTrackClass,
        "disabled:opacity-60",
        fill && "w-full",
        className,
      )}
    >
      <legend className="sr-only">{legend}</legend>
      {options.map((o) => (
        <label
          key={o.value}
          className={cn(
            segmentedItemClass,
            "relative",
            fill && "flex-1",
            "has-checked:bg-surface has-checked:text-foreground has-checked:shadow-card has-disabled:cursor-not-allowed has-focus-visible:outline-2 has-focus-visible:outline-ring has-focus-visible:-outline-offset-2",
          )}
        >
          <input
            type="radio"
            name={name}
            value={o.value}
            aria-label={o.ariaLabel}
            disabled={o.disabled}
            // Over the whole pill, invisible: a tap lands on the radio itself.
            className="absolute inset-0 m-0 cursor-pointer appearance-none rounded-full opacity-0 disabled:cursor-not-allowed"
            {...(value !== undefined
              ? { checked: value === o.value }
              : { defaultChecked: defaultValue === o.value })}
            // Left off without a handler, so a Server Component can render it.
            onChange={onValueChange && (() => onValueChange(o.value))}
          />
          {o.label}
        </label>
      ))}
    </fieldset>
  );
}
