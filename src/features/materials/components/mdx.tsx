import {
  BookMarked,
  Check,
  Link2,
  type LucideIcon,
  NotebookPen,
  PencilRuler,
  Pin,
  TriangleAlert,
} from "lucide-react";
import Link from "next/link";
import type * as React from "react";
import { materialsCopy as t } from "@/features/materials/messages";

/**
 * The components the converted theory pages use (S8-02): semantic markup and
 * labels, with `data-*` hooks for the visual design (`.theory-content` in
 * globals.css). The MDX files use nothing else, so restyling happens here.
 */

export type CalloutKind =
  | "definition"
  | "example"
  | "note"
  | "warning"
  | "practice"
  | "solution"
  | "related";

const ICONS: Record<CalloutKind, LucideIcon> = {
  definition: BookMarked,
  example: PencilRuler,
  note: Pin,
  warning: TriangleAlert,
  practice: NotebookPen,
  solution: Check,
  related: Link2,
};

/**
 * A labelled box (definition, example, note, …). A note, not an `aside`: a
 * page has many, and each would be one more landmark with the same name.
 */
export function Callout({
  kind = "note",
  children,
}: {
  kind?: CalloutKind;
  children: React.ReactNode;
}) {
  const Icon = ICONS[kind] ?? Pin;
  return (
    <div
      role="note"
      data-callout={kind}
      aria-label={t.callout[kind] ?? t.callout.note}
    >
      {children}
      {/* Last, so the text's own first line stays the box's first child. */}
      <span aria-hidden data-mark>
        <Icon />
      </span>
    </div>
  );
}

/** A key formula (text or KaTeX), on a blackboard in both themes. */
export function Formula({ children }: { children: React.ReactNode }) {
  return (
    <figure data-formula className="dark" aria-label={t.callout.formula}>
      {children}
    </figure>
  );
}

/** Tables sit in a labelled region so a wide one can scroll on its own. */
export function Table({ children }: { children: React.ReactNode }) {
  return (
    <section
      data-table
      aria-label={t.table}
      // A table wider than the screen scrolls, so it must take focus (axe).
      // biome-ignore lint/a11y/noNoninteractiveTabindex: scroll container
      tabIndex={0}
    >
      <table>{children}</table>
    </section>
  );
}

/** In-site links go through `Link`; other sites open in a new tab, marked. */
export function MdxLink({ href = "", children }: React.ComponentProps<"a">) {
  if (href.startsWith("/"))
    return (
      <Link href={href} prefetch={false}>
        {children}
      </Link>
    );
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" data-external>
      {children}
      <span> {t.externalHint}</span>
    </a>
  );
}
