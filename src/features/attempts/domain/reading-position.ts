type Span = { top: number; bottom: number };

/**
 * The question being read in the runner's list view, from where the cards and
 * the reading area are on screen. The line that decides moves from the top of
 * the area to its bottom as the list is scrolled through, so the last short
 * questions, which never reach the top, get their turn too.
 */
export function readingIndex(cards: readonly Span[], view: Span): number {
  const first = cards[0];
  const last = cards.at(-1);
  if (!first || !last) return 0;
  const hidden = last.bottom - first.top - (view.bottom - view.top);
  const progress =
    hidden > 0 ? Math.min(1, Math.max(0, (view.top - first.top) / hidden)) : 0;
  const line = view.top + progress * (view.bottom - view.top);
  const at = cards.findIndex((c) => c.bottom >= line);
  return at === -1 ? cards.length - 1 : at;
}
