import type { ClassValue } from "clsx";
import { cn } from "./utils";

type Table = Record<string, Record<string, string>>;
type Choice<V extends Table> = {
  [K in keyof V]?: keyof V[K] | null | undefined;
};

/** The variant props a component takes: `VariantProps<typeof styles>`. */
export type VariantProps<F> = F extends (props?: infer P) => string
  ? Omit<NonNullable<P>, "className">
  : never;

/**
 * Classes by variant, the part of `class-variance-authority` this app used;
 * every page loads it (08 §1).
 */
export function variants<V extends Table>(
  base: string,
  { variants: table, defaults }: { variants: V; defaults: Choice<V> },
) {
  return (chosen?: Choice<V> & { className?: ClassValue }): string => {
    const picked: Choice<V> = chosen ?? {};
    return cn(
      base,
      Object.keys(table).map(
        (name) => table[name]?.[String(picked[name] ?? defaults[name] ?? "")],
      ),
      chosen?.className,
    );
  };
}
