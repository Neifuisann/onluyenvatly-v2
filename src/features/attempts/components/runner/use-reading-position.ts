import { type RefObject, useCallback, useEffect, useRef } from "react";
import { readingIndex } from "../../domain/reading-position";
import { useRunnerApi } from "./store";

/**
 * List view: the current question is the one being read or answered, so the
 * number shown, the navigator and the shortcuts (A–E, F) are about what is on
 * screen. Returns the scroll to a chosen question, which then stays current
 * until the student scrolls on (at the end of the list it can't reach the top).
 */
export function useReadingPosition(
  on: boolean,
  header: RefObject<HTMLElement | null>,
) {
  const api = useRunnerApi();
  const chosen = useRef<{ card: HTMLElement; top: number }>(null);

  useEffect(() => {
    if (!on) return;
    let frame = 0;
    const cards = () => [
      ...document.querySelectorAll<HTMLElement>("[data-question]"),
    ];
    const measure = () => {
      frame = 0;
      const held = chosen.current;
      if (
        held &&
        Math.abs(held.card.getBoundingClientRect().top - held.top) < 2
      )
        return;
      chosen.current = null;
      const all = cards();
      const view = {
        top: Math.max(0, header.current?.getBoundingClientRect().bottom ?? 0),
        bottom: innerHeight,
      };
      // Keyboard users: the question that has focus, while it is on screen.
      const focused = all.findIndex((c) => c.querySelector(":focus-visible"));
      const box = all[focused]?.getBoundingClientRect();
      const reading =
        box && box.bottom > view.top && box.top < view.bottom
          ? focused
          : readingIndex(
              all.map((c) => c.getBoundingClientRect()),
              view,
            );
      api.getState().goTo(reading);
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(measure);
    };
    /** Touching or focusing a question makes it the current one. */
    const onUse = (e: Event) => {
      const card = (e.target as Element).closest?.<HTMLElement>(
        "[data-question]",
      );
      if (!card) return;
      cancelAnimationFrame(frame);
      frame = 0;
      api.getState().goTo(cards().indexOf(card));
    };
    // Capture: the editor's preview scrolls inside a panel.
    document.addEventListener("scroll", onScroll, {
      capture: true,
      passive: true,
    });
    document.addEventListener("click", onUse);
    document.addEventListener("focusin", onUse);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("scroll", onScroll, { capture: true });
      document.removeEventListener("click", onUse);
      document.removeEventListener("focusin", onUse);
    };
  }, [on, api, header]);

  return useCallback((card: HTMLElement) => {
    card.scrollIntoView({ block: "start" });
    chosen.current = { card, top: card.getBoundingClientRect().top };
  }, []);
}
