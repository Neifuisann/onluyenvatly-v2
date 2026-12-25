"use client";

import { Check, RotateCcw, X } from "lucide-react";
import {
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Mascot } from "@/components/mascot";
import { Button } from "@/components/ui/button";
import {
  answer,
  practiceCards,
  review,
  sessionCards,
  startSession,
  summarize,
} from "../domain/schedule";
import { formulasCopy, deckCopy as t } from "../messages";
import {
  noProgress,
  savedProgress,
  saveProgress,
  watchProgress,
} from "../progress-store";

export type DeckScope = { title: string; ids: readonly string[] };

/** What is due and new; when there is nothing, extra practice. */
function deal(ids: readonly string[]) {
  const { progress, today } = savedProgress();
  const cards = sessionCards(ids, progress, today);
  return {
    session: startSession(cards.length ? cards : practiceCards(ids, progress)),
    extra: cards.length === 0,
    turn: 0,
    flipped: false,
  };
}

/** Swipes shorter than this spring back. */
const THROW_AT = 80;
/** Less than this is a tap. */
const TAP = 8;

const still = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The cards: a native modal dialog over the sheet. Everything it shows is
 * copied from the sheet's own entries, so it makes no request. The focus sits
 * on the face that is up, which is what a screen reader then reads.
 */
export function Deck({
  scope,
  onClose,
}: {
  scope: DeckScope;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const [state, setState] = useState(() => deal(scope.ids));
  const saved = useSyncExternalStore(watchProgress, savedProgress, noProgress);
  const { session, extra, turn, flipped } = state;
  const id = session.queue[0];

  useEffect(() => {
    const node = dialog.current;
    if (node && !node.open) node.showModal();
    // The page under it must not scroll with a swipe.
    const root = document.documentElement;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = "";
    };
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: each turn and flip puts another face up
  useEffect(() => {
    dialog.current
      ?.querySelector<HTMLElement>("[data-face]:not([inert])")
      ?.focus({ preventScroll: true });
  }, [turn, flipped, id]);

  const flip = useCallback(() => {
    if (!busy.current) setState((s) => ({ ...s, flipped: !s.flipped }));
  }, []);

  const grade = useCallback(
    async (remembered: boolean) => {
      if (busy.current || !id || !flipped) return;
      busy.current = true;
      const { progress, today } = savedProgress();
      saveProgress(review(progress, id, remembered, today));
      if (card.current && !still()) {
        const away = remembered ? 1 : -1;
        await card.current
          .animate(
            {
              transform: `translate(${away * 120}%, 4%) rotate(${away * 16}deg)`,
              opacity: 0,
            },
            { duration: 240, easing: "ease-in", fill: "forwards" },
          )
          .finished.catch(() => undefined);
      }
      busy.current = false;
      setState((s) => ({
        ...s,
        session: answer(s.session, remembered),
        turn: s.turn + 1,
        flipped: false,
      }));
    },
    [id, flipped],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
      const onButton = e.target instanceof HTMLButtonElement;
      if ((e.key === " " || e.key === "Enter") && !onButton) flip();
      else if (e.key === "ArrowRight") void grade(true);
      else if (e.key === "ArrowLeft") void grade(false);
      else return;
      e.preventDefault();
    };
    const node = dialog.current;
    node?.addEventListener("keydown", onKey);
    return () => node?.removeEventListener("keydown", onKey);
  }, [flip, grade]);

  useSwipe(card, turn, flipped, flip, grade);

  const done = session.size - session.queue.length;
  const name = id ? textOf(id) : "";
  return (
    <dialog
      ref={dialog}
      aria-labelledby="deck-title"
      onClose={onClose}
      className="study-deck dark"
    >
      <div className="study-deck-top">
        <div className="min-w-0">
          <h2 id="deck-title" className="truncate font-semibold">
            {scope.title}
            {extra && ` · ${t.practice}`}
          </h2>
          <output className="num block text-muted-foreground text-sm">
            {t.progress(done, session.size)}
          </output>
        </div>
        <Button
          variant="ghost"
          size="icon"
          aria-label={t.close}
          onClick={() => dialog.current?.close()}
        >
          <X aria-hidden />
        </Button>
        <span
          aria-hidden
          className="study-deck-bar"
          style={{ "--done": done / session.size } as React.CSSProperties}
        />
      </div>
      {id ? (
        <>
          <div className="study-deck-table" data-left={session.queue.length}>
            <div
              key={turn}
              ref={card}
              className="study-card"
              data-flipped={flipped}
            >
              <div className="study-card-turn">
                {/* biome-ignore lint/a11y/useSemanticElements: a face is not a form's fieldset */}
                <div
                  data-face="front"
                  role="group"
                  tabIndex={-1}
                  inert={flipped}
                  aria-label={t.front(name)}
                  className="study-face study-face-front"
                >
                  <Part id={id} part="name" className="study-face-name" />
                  <p className="study-face-hint">{t.recall}</p>
                </div>
                {/* biome-ignore lint/a11y/useSemanticElements: a face is not a form's fieldset */}
                <div
                  data-face="back"
                  role="group"
                  tabIndex={-1}
                  inert={!flipped}
                  aria-label={t.back(name)}
                  aria-describedby="deck-back"
                  className="study-face study-face-back"
                >
                  <div id="deck-back">
                    <Part id={id} part="name" className="study-face-small" />
                    <Part id={id} part="lines" />
                    <Part id={id} part="symbols" />
                    <Part id={id} part="condition" />
                  </div>
                </div>
              </div>
              <span aria-hidden className="study-stamp study-stamp-knew">
                {t.knew}
              </span>
              <span aria-hidden className="study-stamp study-stamp-forgot">
                {t.forgot}
              </span>
            </div>
          </div>
          <div className="study-deck-actions">
            <Button
              variant="stage"
              size="lg"
              className="bg-lane hover:bg-lane/70"
              disabled={!flipped}
              onClick={() => void grade(false)}
            >
              <RotateCcw aria-hidden />
              {t.forgot}
            </Button>
            <Button
              variant={flipped ? "ghost" : "accent"}
              size="lg"
              onClick={flip}
            >
              {flipped ? t.flipBack : t.flip}
            </Button>
            <Button
              size="lg"
              disabled={!flipped}
              onClick={() => void grade(true)}
            >
              <Check aria-hidden />
              {t.knew}
            </Button>
            <p className="study-deck-keys">{t.keys}</p>
            <p className="study-deck-swipe">{t.swipe}</p>
          </div>
        </>
      ) : (
        <Done
          ids={scope.ids}
          size={session.size}
          forgotten={session.forgotten.length}
          kept={saved?.kept ?? true}
          onAgain={() => setState(deal(scope.ids))}
          onClose={() => dialog.current?.close()}
        />
      )}
    </dialog>
  );
}

function Done({
  ids,
  size,
  forgotten,
  kept,
  onAgain,
  onClose,
}: {
  ids: readonly string[];
  size: number;
  forgotten: number;
  kept: boolean;
  onAgain: () => void;
  onClose: () => void;
}) {
  const { progress, today } = savedProgress();
  const s = summarize(ids, progress, today);
  const more = s.due + s.fresh > 0;
  return (
    <div
      data-face="done"
      tabIndex={-1}
      className="study-deck-done outline-none"
    >
      <Mascot pose={forgotten ? "ok" : "celebrate"} size={132} />
      <p className="heading-page">{t.doneTitle}</p>
      <p className="text-ink-muted">
        {forgotten ? t.doneSome(size - forgotten, size) : t.doneAll(size)}
      </p>
      <p className="num text-ink-muted text-sm">
        {formulasCopy.learned(s)}
        {s.nextIn && !s.fresh ? ` · ${formulasCopy.comeBack(s.nextIn)}` : ""}
      </p>
      {!kept && <p className="text-sm text-warning-text">{t.notSaved}</p>}
      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <Button variant={more ? "accent" : "secondary"} onClick={onAgain}>
          {more ? t.again : t.practiceAgain}
        </Button>
        <Button variant={more ? "secondary" : "accent"} onClick={onClose}>
          {t.close}
        </Button>
      </div>
    </div>
  );
}

const partOf = (id: string, part: string) =>
  document.getElementById(id)?.querySelector(`[data-card="${part}"]`);

const textOf = (id: string) => partOf(id, "name")?.textContent ?? "";

/** A copy of one part of the sheet's entry, already rendered by the server. */
function Part({
  id,
  part,
  className,
}: {
  id: string;
  part: "name" | "lines" | "symbols" | "condition";
  className?: string;
}) {
  const fill = useCallback(
    (node: HTMLDivElement | null) => {
      const source = partOf(id, part);
      if (!node || !source) return;
      // The heading's own tag and id stay on the sheet.
      if (part === "name") node.textContent = source.textContent;
      else node.replaceChildren(source.cloneNode(true));
    },
    [id, part],
  );
  return <div ref={fill} className={className} />;
}

/**
 * A tap flips. Once the answer is up, the card follows the finger sideways
 * and is thrown right for "nhớ rồi" and left for "chưa nhớ"; up and down
 * still scroll it. The buttons do all of this too.
 */
function useSwipe(
  card: RefObject<HTMLDivElement | null>,
  turn: number,
  flipped: boolean,
  flip: () => void,
  grade: (remembered: boolean) => Promise<void>,
) {
  // biome-ignore lint/correctness/useExhaustiveDependencies: each turn deals another element
  useEffect(() => {
    const node = card.current;
    if (!node) return;
    let from: { x: number; y: number; id: number } | null = null;
    let tapped = false;
    const move = (dx: number) => {
      node.style.setProperty("--dx", `${dx}px`);
      node.style.setProperty("--pull", String(dx / THROW_AT));
    };
    const down = (e: PointerEvent) => {
      if (e.button === 0)
        from = { x: e.clientX, y: e.clientY, id: e.pointerId };
    };
    const drag = (e: PointerEvent) => {
      if (!from || e.pointerId !== from.id || !flipped) return;
      const dx = e.clientX - from.x;
      // A mouse drag selects text on the card; only fingers and pens throw.
      if (e.pointerType === "mouse" || Math.abs(dx) < TAP) return;
      if (!node.hasPointerCapture(e.pointerId))
        node.setPointerCapture(e.pointerId);
      node.dataset.held = "";
      move(dx);
    };
    const up = (e: PointerEvent) => {
      if (!from || e.pointerId !== from.id) return;
      const dx = e.clientX - from.x;
      const dy = e.clientY - from.y;
      from = null;
      const held = "held" in node.dataset;
      delete node.dataset.held;
      if (held && Math.abs(dx) >= THROW_AT) {
        void grade(dx > 0);
        return;
      }
      move(0);
      tapped = Math.hypot(dx, dy) < TAP;
    };
    // On the click, not before it: the press itself would take the focus.
    const click = () => {
      if (tapped) flip();
      tapped = false;
    };
    const cancel = () => {
      from = null;
      delete node.dataset.held;
      move(0);
    };
    node.addEventListener("pointerdown", down);
    node.addEventListener("pointermove", drag);
    node.addEventListener("pointerup", up);
    node.addEventListener("pointercancel", cancel);
    node.addEventListener("click", click);
    return () => {
      node.removeEventListener("pointerdown", down);
      node.removeEventListener("pointermove", drag);
      node.removeEventListener("pointerup", up);
      node.removeEventListener("pointercancel", cancel);
      node.removeEventListener("click", click);
    };
  }, [card, turn, flipped, flip, grade]);
}
