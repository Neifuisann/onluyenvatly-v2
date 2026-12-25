import {
  dayOf,
  type Progress,
  readProgress,
  writeProgress,
} from "./domain/schedule";

/**
 * The cards' progress in this browser: one small localStorage entry, never
 * sent anywhere. Where storage is blocked it lives as long as the page.
 */
const KEY = "ovl-formulas-v1";

export type Saved = { progress: Progress; today: number; kept: boolean };

const listeners = new Set<() => void>();
let raw: string | null | undefined;
let saved: Saved | null = null;
let blocked: string | null = null;

/** The same object until the stored text or the day changes. */
export function savedProgress(): Saved {
  let text = blocked;
  if (text === null) {
    try {
      text = localStorage.getItem(KEY);
    } catch {
      blocked = "{}";
      text = blocked;
    }
  }
  const today = dayOf(Date.now());
  if (!saved || text !== raw || saved.today !== today) {
    raw = text;
    saved = {
      progress: readProgress(text, today),
      today,
      kept: blocked === null,
    };
  }
  return saved;
}

export function saveProgress(progress: Progress) {
  const text = writeProgress(progress);
  try {
    localStorage.setItem(KEY, text);
  } catch {
    blocked = text;
  }
  for (const tell of listeners) tell();
}

/** Another tab's cards count too. */
export function watchProgress(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** While prerendering nothing is known yet. */
export const noProgress = () => null;
