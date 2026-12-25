import { ChevronDown } from "lucide-react";
import { materialsCopy as t } from "../messages";
import type { Heading } from "./sections";

function Links({ headings }: { headings: readonly Heading[] }) {
  return (
    <ol className="study-contents">
      {headings.map((h) => (
        <li key={h.id}>
          <a href={`#${h.id}`} style={{ animationTimeline: `--${h.id}` }}>
            {h.text}
          </a>
        </li>
      ))}
    </ol>
  );
}

/** The page's headings: beside the text on a wide screen, folded above it. */
export function Contents({
  headings,
  wide = false,
}: {
  headings: readonly Heading[];
  wide?: boolean;
}) {
  if (headings.length < 2) return null;
  if (wide)
    return (
      <nav
        aria-label={t.contents}
        className="sticky top-24 hidden max-h-[calc(100dvh-8rem)] self-start overflow-y-auto xl:block"
      >
        <p className="eyebrow pb-3 pl-4 text-muted-foreground">{t.contents}</p>
        <Links headings={headings} />
      </nav>
    );
  return (
    <details className="group rounded-lg border border-border bg-surface xl:hidden">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 font-semibold [&::-webkit-details-marker]:hidden">
        {t.contents}
        <ChevronDown
          aria-hidden
          className="size-5 text-muted-foreground transition-transform group-open:rotate-180"
        />
      </summary>
      <nav aria-label={t.contents} className="px-3 pb-3">
        <Links headings={headings} />
      </nav>
    </details>
  );
}
