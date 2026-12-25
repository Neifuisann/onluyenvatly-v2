/**
 * Spaced repetition for the formula cards: a Leitner box per card, kept in
 * the reader's browser only.
 *
 * - A card starts in box 0. "Nhớ rồi" moves it up one box, and it comes back
 *   after that box's number of days: 1, 3, 7, 16, then every 35.
 * - "Chưa nhớ" puts it back in box 0: it returns a few cards later in the
 *   same session, and once remembered it starts again at one day.
 * - Remembering a card before its day (extra practice) changes nothing, so
 *   going through a chapter twice in a row does not count as two reviews.
 */
export const BOX_DAYS = [0, 1, 3, 7, 16, 35] as const;
const LAST_BOX = BOX_DAYS.length - 1;

/** From this box on (remembered over at least 11 days) a card is "thuộc". */
export const KNOWN_BOX = 4;

/** New and due cards in one session: five minutes or so. */
export const SESSION_SIZE = 10;
/** How many cards pass before a forgotten one returns. */
const RETURN_AFTER = 3;

export type CardState = { box: number; due: number };
export type Progress = Readonly<Record<string, CardState>>;

/** The calendar day in Vietnam (UTC+7, no daylight saving) as a number. */
export const dayOf = (ms: number) =>
  Math.floor((ms + 7 * 3_600_000) / 86_400_000);

export function review(
  progress: Progress,
  id: string,
  remembered: boolean,
  today: number,
): Progress {
  const now = progress[id];
  if (!remembered) return { ...progress, [id]: { box: 0, due: today } };
  if (now && now.due > today) return progress;
  const box = Math.min((now?.box ?? 0) + 1, LAST_BOX);
  return { ...progress, [id]: { box, due: today + (BOX_DAYS[box] ?? 0) } };
}

/** Reads what `writeProgress` stored; anything else is dropped, never thrown. */
export function readProgress(raw: string | null, today: number): Progress {
  const out: Record<string, CardState> = {};
  try {
    const cards: unknown = JSON.parse(raw ?? "null");
    if (typeof cards !== "object" || cards === null) return out;
    for (const [id, value] of Object.entries(cards)) {
      if (!Array.isArray(value)) continue;
      const [box, due] = value as unknown[];
      if (!Number.isInteger(box) || !Number.isInteger(due)) continue;
      const kept = Math.min(Math.max(box as number, 0), LAST_BOX);
      // A clock that was wrong once must not hide a card for years.
      const latest = today + (BOX_DAYS[kept] ?? 0);
      out[id] = { box: kept, due: Math.min(due as number, latest) };
    }
  } catch {
    // Not ours, or cut short.
  }
  return out;
}

export const writeProgress = (progress: Progress) =>
  JSON.stringify(
    Object.fromEntries(
      Object.entries(progress).map(([id, c]) => [id, [c.box, c.due]]),
    ),
  );

export type Summary = {
  /** Seen before and to be reviewed today. */
  due: number;
  /** Never seen. */
  fresh: number;
  known: number;
  total: number;
  /** Days until the next review, when none is left today. */
  nextIn: number | null;
};

export function summarize(
  ids: readonly string[],
  progress: Progress,
  today: number,
): Summary {
  const seen = ids.flatMap((id) => progress[id] ?? []);
  const due = seen.filter((c) => c.due <= today).length;
  const later = seen.filter((c) => c.due > today).map((c) => c.due - today);
  return {
    due,
    fresh: ids.length - seen.length,
    known: seen.filter((c) => c.box >= KNOWN_BOX).length,
    total: ids.length,
    nextIn: due === 0 && later.length ? Math.min(...later) : null,
  };
}

/** What to learn now: the longest overdue first, then new ones in order. */
export function sessionCards(
  ids: readonly string[],
  progress: Progress,
  today: number,
): string[] {
  const dueOf = (id: string) => progress[id]?.due ?? 0;
  const due = ids.filter((id) => progress[id] && dueOf(id) <= today);
  const fresh = ids.filter((id) => !progress[id]);
  return [...due.sort((a, b) => dueOf(a) - dueOf(b)), ...fresh].slice(
    0,
    SESSION_SIZE,
  );
}

/** Extra practice when nothing is due: what would come back soonest. */
export const practiceCards = (ids: readonly string[], progress: Progress) =>
  [...ids]
    .sort((a, b) => (progress[a]?.due ?? 0) - (progress[b]?.due ?? 0))
    .slice(0, SESSION_SIZE);

export type Session = {
  /** The first one is on the table. */
  queue: readonly string[];
  size: number;
  /** Forgotten at least once. */
  forgotten: readonly string[];
};

export const startSession = (cards: readonly string[]): Session => ({
  queue: cards,
  size: cards.length,
  forgotten: [],
});

export function answer(session: Session, remembered: boolean): Session {
  const [card, ...rest] = session.queue;
  if (card === undefined) return session;
  if (remembered) return { ...session, queue: rest };
  return {
    ...session,
    queue: [...rest.slice(0, RETURN_AFTER), card, ...rest.slice(RETURN_AFTER)],
    forgotten: session.forgotten.includes(card)
      ? session.forgotten
      : [...session.forgotten, card],
  };
}
