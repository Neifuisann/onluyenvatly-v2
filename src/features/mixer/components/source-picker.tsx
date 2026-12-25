"use client";

import { ChevronRight, Search } from "lucide-react";
import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { cardClass } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { ComposeSource } from "@/features/lessons/domain/compose";
import { foldVietnamese } from "@/features/lessons/domain/topic";
import { cn } from "@/lib/utils";
import { mixerCopy as t } from "../messages";

/** Enough to browse; past this, typing is faster than scrolling. */
const FIRST = 30;

/** `/admin/mix`: which lesson is the original. Filters as the teacher types. */
export function SourcePicker({ sources }: { sources: ComposeSource[] }) {
  const [query, setQuery] = useState("");
  const [all, setAll] = useState(false);
  const deferred = useDeferredValue(query);
  const matches = useMemo(() => {
    const words = foldVietnamese(deferred).split(" ").filter(Boolean);
    return sources.filter((s) => {
      const title = foldVietnamese(s.title);
      return words.every((w) => title.includes(w));
    });
  }, [sources, deferred]);

  const shown = all ? matches : matches.slice(0, FIRST);

  return (
    <div className="flex flex-col gap-4">
      <div className="relative">
        <Search
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          type="search"
          aria-label={t.search}
          placeholder={t.searchPlaceholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-12"
        />
      </div>
      {shown.length === 0 ? (
        <output className="block py-8 text-center text-muted-foreground">
          {t.noMatch}
        </output>
      ) : (
        <ul
          aria-label={t.pickLabel}
          className={cn(
            cardClass,
            "divide-y divide-border/70 overflow-hidden dark:divide-border",
          )}
        >
          {shown.map((s) => (
            <li key={s.id}>
              <Link
                href={`/admin/mix/${s.id}`}
                prefetch={false}
                className="group flex min-h-16 items-center gap-4 px-4 py-3 transition-colors hover:bg-muted/50 sm:px-5"
              >
                <span className="min-w-0 flex-1">
                  <span className="block break-words font-display font-semibold leading-snug group-hover:text-primary">
                    {s.title}
                  </span>
                  <span className="num block text-muted-foreground text-sm">
                    {t.counts(s.mcq, s.tf, s.short)}
                  </span>
                </span>
                <span className="num shrink-0 font-semibold text-sm">
                  {t.questions(s.mcq + s.tf + s.short)}
                </span>
                <ChevronRight
                  aria-hidden
                  className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
      {matches.length > shown.length && (
        <Button
          type="button"
          variant="secondary"
          className="self-center"
          onClick={() => setAll(true)}
        >
          {t.showAll(matches.length)}
        </Button>
      )}
    </div>
  );
}
