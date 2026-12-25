"use client";

import { Search } from "lucide-react";
import { useDeferredValue, useState } from "react";
import { Input } from "@/components/ui/input";
import { type SearchItem, searchFormulas } from "../domain/search";
import { formulasCopy as t } from "../messages";

const SHOWN = 12;

/**
 * Accent-insensitive search over the formulas, in the browser. With `here`
 * the results are on this same page; otherwise they open their grade's sheet.
 */
export function FormulaSearch({
  items,
  path,
  here = false,
}: {
  items: readonly SearchItem[];
  path: string;
  here?: boolean;
}) {
  const [query, setQuery] = useState("");
  const deferred = useDeferredValue(query.trim());
  const hits = deferred ? searchFormulas(items, deferred) : [];
  return (
    <search className="study-noprint block space-y-3">
      <label htmlFor="formula-search" className="sr-only">
        {t.searchLabel}
      </label>
      <div className="relative">
        <Search
          aria-hidden
          className="-translate-y-1/2 pointer-events-none absolute top-1/2 left-4 size-5 text-muted-foreground"
        />
        <Input
          id="formula-search"
          type="search"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.searchPlaceholder}
          className="h-12 rounded-full pl-12"
        />
      </div>
      <div aria-live="polite">
        {deferred && (
          <div className="space-y-2">
            <p className="font-medium text-sm">
              {t.searchResults(hits.length, deferred)}
            </p>
            {hits.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                {t.searchEmptyHint}
                {here && (
                  <>
                    {" "}
                    <a
                      href={path}
                      className="inline-flex min-h-11 items-center font-medium text-primary underline-offset-4 hover:underline"
                    >
                      {t.searchAll}
                    </a>
                  </>
                )}
              </p>
            ) : (
              <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {hits.slice(0, SHOWN).map((hit) => (
                  <li key={hit.id}>
                    {/* A plain link: the sheet scrolls to its anchor itself. */}
                    <a
                      href={`${here ? "" : `${path}/${hit.grade}`}#${hit.id}`}
                      className="flex h-full min-h-11 flex-col rounded-md border border-border/70 bg-surface px-4 py-2.5 transition-colors hover:border-primary"
                    >
                      <span className="font-semibold">{hit.name}</span>
                      <span className="text-muted-foreground text-xs">
                        {!here && `${t.grade(hit.grade)} · `}
                        {hit.chapter}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
            {hits.length > SHOWN && (
              <p className="text-muted-foreground text-sm">
                {t.searchMore(hits.length - SHOWN)}
              </p>
            )}
          </div>
        )}
      </div>
    </search>
  );
}
