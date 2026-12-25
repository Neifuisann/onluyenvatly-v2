"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/** Digits can be typed freely; only a number in range is kept. */
export function NumberField({
  id,
  label,
  value,
  min,
  max,
  onChange,
  className,
}: {
  id?: string;
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
  className?: string;
}) {
  const [text, setText] = useState<string>();
  return (
    <Input
      id={id}
      aria-label={label}
      inputMode="numeric"
      autoComplete="off"
      value={text ?? String(value)}
      onFocus={(e) => e.currentTarget.select()}
      onChange={(e) => {
        const next = e.target.value.trim();
        setText(next);
        const n = Number(next);
        if (/^\d+$/.test(next) && n >= min && n <= max) onChange(n);
      }}
      onBlur={() => setText(undefined)}
      className={cn("num h-9 w-14 px-1 text-center text-sm", className)}
    />
  );
}
