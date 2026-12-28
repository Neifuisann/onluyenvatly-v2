import type * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Native checkboxes and radios (keyboard, forms and screen readers for free)
 * at one size, tinted with the primary color. The global `:focus-visible`
 * ring applies to them like to every other control.
 */
const box =
  "size-5 shrink-0 cursor-pointer accent-primary disabled:cursor-not-allowed disabled:opacity-50";

export function Checkbox({
  className,
  ...props
}: Omit<React.ComponentProps<"input">, "type">) {
  return (
    <input
      type="checkbox"
      data-slot="checkbox"
      className={cn(box, className)}
      {...props}
    />
  );
}

export function Radio({
  className,
  ...props
}: Omit<React.ComponentProps<"input">, "type">) {
  return (
    <input
      type="radio"
      data-slot="radio"
      className={cn(box, className)}
      {...props}
    />
  );
}

/**
 * An on/off setting (07 §3.3): a native checkbox announced as a switch, laid
 * over its track so a tap anywhere on it toggles, inside a label or not.
 * Use it for settings that take effect as a whole ("Trộn đáp án"); use
 * `Checkbox` to pick items from a list.
 */
export function Switch({
  className,
  ...props
}: Omit<React.ComponentProps<"input">, "type" | "role">) {
  return (
    <span
      data-slot="switch"
      className={cn("relative inline-flex h-5 w-9 shrink-0", className)}
    >
      <input
        type="checkbox"
        role="switch"
        // Native state covers uncontrolled use; mirror it when controlled.
        aria-checked={props.checked}
        className="peer absolute inset-0 z-10 m-0 cursor-pointer appearance-none rounded-full opacity-0 disabled:cursor-not-allowed"
        {...props}
      />
      <span
        aria-hidden
        className="pointer-events-none h-5 w-9 rounded-full bg-input transition-colors duration-150 after:absolute after:top-0.5 after:left-0.5 after:size-4 after:rounded-full after:bg-surface after:shadow-card after:transition-transform after:duration-150 peer-checked:bg-primary peer-checked:after:translate-x-4 peer-focus-visible:outline-2 peer-focus-visible:outline-ring peer-focus-visible:outline-offset-2 peer-disabled:opacity-50"
      />
    </span>
  );
}

/**
 * A bordered, tappable row around a checkbox or radio and its text
 * (07 §3.3): teal border and fill when checked, the focus ring on the whole
 * row. Put the control first, then a `<span>` with the label and hint.
 */
export const choiceCardClass =
  "flex min-h-12 cursor-pointer items-start gap-3 rounded-md border border-border/80 bg-surface px-3.5 py-3 text-sm transition-[border-color,background-color] duration-150 hover:border-primary/50 has-checked:border-primary has-checked:bg-primary-soft has-disabled:cursor-not-allowed has-disabled:opacity-60 has-focus-visible:outline-2 has-focus-visible:outline-ring has-focus-visible:outline-offset-2 dark:border-border";

export function ChoiceCard({
  className,
  ...props
}: React.ComponentProps<"label">) {
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: the control is a child
    <label
      data-slot="choice-card"
      className={cn(choiceCardClass, className)}
      {...props}
    />
  );
}

/**
 * The text beside a choice: a label line and an optional hint under it.
 * With `hintId`, the hint is left out of the control's name (`aria-hidden`)
 * and read as its description instead: give the control
 * `aria-describedby={hintId}`, so a screen reader says the name, then the
 * hint, instead of both run together as one long name.
 */
export function ChoiceText({
  label,
  hint,
  hintId,
}: {
  label: React.ReactNode;
  hint?: React.ReactNode;
  hintId?: string;
}) {
  return (
    <span className="grid min-w-0 flex-1 gap-0.5">
      <span className="font-medium text-foreground">{label}</span>
      {hint && (
        <span
          id={hintId}
          aria-hidden={hintId ? true : undefined}
          className="text-muted-foreground text-sm"
        >
          {hint}
        </span>
      )}
    </span>
  );
}
