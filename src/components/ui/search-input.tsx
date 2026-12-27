import { Search } from "lucide-react";
import type * as React from "react";
import { cn } from "@/lib/utils";
import { Input } from "./input";

/**
 * Every search box (07 §4 FilterBar): a pill field with the magnifier inside
 * on the left. Put trailing buttons (clear, submit) in `children`; they sit
 * in the same relative box, so position them `absolute` on the right and
 * give the input matching right padding through `className`.
 */
export function SearchInput({
  className,
  wrapperClassName,
  children,
  ...props
}: Omit<React.ComponentProps<"input">, "type"> & {
  wrapperClassName?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className={cn("relative min-w-0", wrapperClassName)}>
      <Search
        aria-hidden
        strokeWidth={2}
        className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        className={cn(
          "rounded-full pl-11 [&::-webkit-search-cancel-button]:hidden",
          className,
        )}
        {...props}
      />
      {children}
    </div>
  );
}
