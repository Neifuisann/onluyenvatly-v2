"use client";

import { useCallback, useRef, useState } from "react";
import { scratchButtonCopy as t } from "../../messages";

type Scratchpad = typeof import("./scratchpad").Scratchpad;

/**
 * Opens and closes the scratch paper. Its code is fetched on first use, so
 * the runner's first load stays small. A failed download (no network in the
 * middle of a test) is a message, never a broken page.
 */
export function useScratch() {
  const [Paper, setPaper] = useState<Scratchpad | null>(null);
  const [open, setOpen] = useState(false);
  /** The question the paper belongs to in the list view. */
  const [index, setIndex] = useState(0);
  /** The paper takes most of the screen. */
  const [large, setLarge] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const loading = useRef(false);

  const show = async (question: number) => {
    setIndex(question);
    if (open || loading.current) return;
    setError(null);
    opener.current = document.activeElement as HTMLElement | null;
    if (!Paper) {
      loading.current = true;
      try {
        const { Scratchpad } = await import("./scratchpad");
        setPaper(() => Scratchpad);
      } catch {
        setError(t.failed);
        return;
      } finally {
        loading.current = false;
      }
    }
    setOpen(true);
  };

  /** Focus goes back to what opened the paper, unless it is elsewhere. */
  const close = useCallback(() => {
    setOpen(false);
    if (document.activeElement?.closest("[data-scratch]"))
      opener.current?.focus({ preventScroll: true });
  }, []);

  return { Paper, open, index, setIndex, large, setLarge, error, show, close };
}
