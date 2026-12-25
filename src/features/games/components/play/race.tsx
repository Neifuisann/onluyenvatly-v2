"use client";

import { clsx } from "clsx";
import {
  CircleCheck,
  CircleMinus,
  CircleX,
  Heart,
  Timer,
  WifiOff,
} from "lucide-react";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { AttemptAnswer } from "@/db/schema";
import type { Result } from "@/lib/result";
import { costsLife, type MarkKind } from "../../domain/scoring";
import { gameCopy, markCopy } from "../../messages";
import type { AnswerOutcome, PlayerView } from "../../types";
import { RaceTrack, StreakFlame } from "../race-track";
import { RacerArt } from "../racer-art";
import { StageBar } from "../stage";
import { StartLights } from "../start-lights";
import { clockOffset } from "../use-room-poll";
import { AnswerTiles, ShortAnswer, TrueFalseAnswer } from "./answer-inputs";
import { BUZZ, buzz } from "./buzz";

const t = gameCopy.play;

/** One question as the race shows it: answer-free, pre-rendered on the server. */
export type RaceQuestion = {
  type: "mcq" | "tf" | "short";
  limitMs: number;
  stem: ReactNode;
  options?: ReactNode[];
  statements?: ReactNode[];
};

type Phase = "countdown" | "question" | "sending" | "feedback";

/** The right/wrong card stays at least this long, however slow the answer. */
const MIN_FEEDBACK_MS = 1_500;

/** From here the clock is loud: a red edge, a jumping number, a pulse. */
const TENSE_MS = 5_000;

const MARK_ICON: Record<MarkKind, typeof CircleCheck> = {
  correct: CircleCheck,
  partial: CircleMinus,
  wrong: CircleX,
  blank: CircleMinus,
  timeout: Timer,
};

/**
 * The race on a phone (B-05). Every question is timed against the server
 * clock (`shownAt` comes from the server); one tap on a tile answers. The
 * answer's response carries the key, the points and the standings, so this
 * screen never polls. When the time runs out, whatever is chosen is sent.
 * Room settings (B-12): with lives, hearts show what is left; in a
 * same-question race the card waits for the class's next question.
 */
export function Race({
  roomId,
  title,
  questions,
  startIndex,
  total,
  shownAt: firstShownAt,
  serverNow,
  initialScore,
  initialStreak,
  initialView,
  initialLives = null,
  sameQuestion = false,
}: {
  roomId: string;
  title: string;
  /** From `startIndex` on, in this player's order. */
  questions: RaceQuestion[];
  startIndex: number;
  total: number;
  shownAt: string;
  serverNow: string;
  initialScore: number;
  initialStreak: number;
  initialView: PlayerView;
  /** Lives left; null when the room has none. */
  initialLives?: number | null;
  sameQuestion?: boolean;
}) {
  const router = useRouter();
  const offset = useRef(clockOffset(serverNow));
  const serverTime = useCallback(() => Date.now() + offset.current, []);
  const [index, setIndex] = useState(startIndex);
  const [shownAt, setShownAt] = useState(Date.parse(firstShownAt));
  const [now, setNow] = useState(() => serverTime());
  const [phase, setPhase] = useState<Phase>(() =>
    serverTime() < Date.parse(firstShownAt) ? "countdown" : "question",
  );
  const [picked, setPicked] = useState<AttemptAnswer>(null);
  const [tf, setTf] = useState<(boolean | null)[]>([]);
  const [short, setShort] = useState("");
  const [outcome, setOutcome] = useState<AnswerOutcome | null>(null);
  const [score, setScore] = useState(initialScore);
  const [streak, setStreak] = useState(initialStreak);
  const [view, setView] = useState(initialView);
  const [lives, setLives] = useState(initialLives);
  /** Rank and points before the last answer: what the card compares with. */
  const [before, setBefore] = useState({ rank: 0, score: initialScore });
  const [offline, setOffline] = useState(false);
  /** When the feedback card gives way to the next question (server clock). */
  const [advanceAt, setAdvanceAt] = useState(0);
  const viewRef = useRef(initialView);
  const sending = useRef(false);
  const leaving = useRef(false);

  const q = questions[index - startIndex];
  const remaining = q ? shownAt + q.limitMs - now : 0;

  const send = useCallback(
    async (answer: AttemptAnswer) => {
      if (sending.current) return;
      sending.current = true;
      buzz(BUZZ.tap);
      setPicked(answer);
      setPhase("sending");
      for (let attempt = 0; ; attempt++) {
        try {
          const res = await fetch(`/api/games/${roomId}/answer`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ index, answer }),
          });
          const body = (await res.json()) as Result<AnswerOutcome>;
          setOffline(false);
          if (!body.ok) {
            // Over, out of step or removed: the server page knows best.
            router.refresh();
            return;
          }
          offset.current = clockOffset(body.data.serverNow);
          // A slow answer still shows its card for a moment, even if the
          // next question's clock has already started on the server.
          setAdvanceAt(
            Math.max(
              Date.parse(body.data.nextShownAt),
              serverTime() + MIN_FEEDBACK_MS,
            ),
          );
          setNow(serverTime());
          setOutcome(body.data);
          buzz(body.data.mark.s > 0 ? BUZZ.right : BUZZ.wrong);
          setBefore({
            rank: viewRef.current.me?.rank ?? 0,
            score: body.data.score - body.data.mark.s,
          });
          viewRef.current = body.data.view;
          setScore(body.data.score);
          setStreak(body.data.streak);
          setLives(body.data.lives);
          setView(body.data.view);
          setPhase("feedback");
          return;
        } catch {
          setOffline(true);
          await new Promise((r) =>
            setTimeout(r, Math.min(4000, 500 * 2 ** attempt)),
          );
        }
      }
    },
    [index, roomId, router, serverTime],
  );

  // The clock: drives the countdown, the timer bar and the timeout.
  useEffect(() => {
    if (phase === "sending") return;
    const id = setInterval(() => setNow(serverTime()), 200);
    return () => clearInterval(id);
  }, [phase, serverTime]);

  useEffect(() => {
    if (phase === "countdown" && now >= shownAt) setPhase("question");
    if (phase === "question" && q && now >= shownAt + q.limitMs) {
      const draft =
        q.type === "tf" ? tf : q.type === "short" ? short.trim() || null : null;
      void send(draft);
    }
    if (phase === "feedback" && outcome && now >= advanceAt) {
      if (outcome.finished || outcome.raceOver) {
        // The finish line is a server page; ask for it once.
        if (!leaving.current) router.refresh();
        leaving.current = true;
        return;
      }
      sending.current = false;
      setIndex((i) => i + 1);
      setShownAt(Date.parse(outcome.nextShownAt));
      setPicked(null);
      setTf([]);
      setShort("");
      setOutcome(null);
      setPhase("question");
    }
  }, [now, phase, shownAt, q, tf, short, outcome, advanceAt, send, router]);

  // The count and the last seconds are felt in the hand, all phones at once.
  const beat =
    phase === "countdown"
      ? Math.ceil((shownAt - now) / 1000)
      : phase === "question" && remaining <= TENSE_MS
        ? Math.ceil(remaining / 1000)
        : 0;
  useEffect(() => {
    if (beat > 0) buzz(BUZZ.beat);
  }, [beat]);

  // Keys 1–6 answer an mcq on a keyboard.
  useEffect(() => {
    if (phase !== "question" || q?.type !== "mcq") return;
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      const count = q.options?.length ?? 0;
      if (n >= 1 && n <= count) void send(String.fromCharCode(64 + n));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, q, send]);

  if (phase === "countdown") {
    const n = Math.ceil((shownAt - now) / 1000) - 1;
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-8 overflow-clip px-6 text-center">
        <p className="font-semibold text-ink-muted text-xl">{t.getReady}</p>
        <StartLights n={Math.min(3, n)} go={t.countdownGo} />
        {view.me && (
          <div className="gm-lineup static w-40">
            <RacerArt
              racer={view.me.racer}
              color={view.me.color}
              className="w-32"
            />
          </div>
        )}
      </main>
    );
  }
  if (!q) return null;

  const revealed = outcome?.expected;
  const disabled = phase !== "question";
  const pct = Math.max(0, Math.min(1, remaining / q.limitMs));
  const seconds = Math.max(0, Math.ceil(remaining / 1000));
  const tense = phase === "question" && remaining <= TENSE_MS;
  const climbed =
    before.rank > 0 && view.me ? Math.max(0, before.rank - view.me.rank) : 0;
  const Icon = outcome ? MARK_ICON[outcome.mark.k] : null;

  return (
    <div className="flex min-h-dvh flex-col">
      {tense && <div key={seconds} aria-hidden className="gm-edge" />}
      <StageBar title={title}>
        <StreakFlame streak={streak} />
        {lives !== null && <Lives lives={lives} />}
        <span className="num rounded-full bg-lane px-3 py-1 font-bold font-display">
          {t.points(score)}
        </span>
      </StageBar>
      <div className="mx-auto w-full max-w-3xl px-4">
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="num font-semibold">
            {t.position(index + 1, total)}
          </span>
          <span className="num text-ink-muted">
            {view.me && t.rankOf(view.me.rank, view.total)}
          </span>
          <span
            className={clsx(
              "num inline-flex min-w-14 items-center justify-end gap-1.5 font-bold font-display text-3xl leading-none",
              tense && "text-accent",
            )}
          >
            <Timer aria-hidden className="size-5" />
            <span
              key={tense ? seconds : "calm"}
              className={clsx(tense && "gm-slam")}
            >
              {phase === "question" || phase === "sending" ? seconds : "—"}
            </span>
            <span className="sr-only">{t.timeLeft(seconds)}</span>
          </span>
        </div>
        <div aria-hidden className="gm-fuse mt-2 h-3">
          <span
            className={clsx("gm-fuse-fill", pct < 0.25 && "bg-danger")}
            style={{ transform: `scaleX(${outcome ? 0 : pct.toFixed(4)})` }}
          />
        </div>
      </div>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-4 pt-4 pb-8">
        <section
          key={index}
          aria-label={t.position(index + 1, total)}
          className="gm-deal rounded-xl bg-surface p-5 text-foreground shadow-raised sm:p-6"
        >
          <div className="text-stem sm:text-[1.1875rem]">{q.stem}</div>
        </section>
        {q.type === "mcq" && (
          <AnswerTiles
            key={`tiles-${index}`}
            options={q.options ?? []}
            picked={picked}
            expected={revealed}
            disabled={disabled}
            onPick={(letter) => void send(letter)}
            label={t.answerLabel(index + 1)}
          />
        )}
        {q.type === "tf" && (
          <TrueFalseAnswer
            statements={q.statements ?? []}
            expected={revealed}
            disabled={disabled}
            value={tf}
            onChange={setTf}
            onSubmit={() => void send(tf)}
          />
        )}
        {q.type === "short" && (
          <ShortAnswer
            expected={revealed}
            disabled={disabled}
            value={short}
            onChange={setShort}
            onSubmit={() => void send(short.trim())}
            label={t.answerLabel(index + 1)}
          />
        )}
        {offline && (
          <output className="flex items-center justify-center gap-2 text-accent text-sm">
            <WifiOff aria-hidden className="size-4" />
            {t.offline}
          </output>
        )}
      </main>

      {outcome && Icon && (
        <section
          aria-live="polite"
          className={clsx(
            "gm-sheet sticky bottom-0 rounded-t-2xl border-t-4 bg-ink px-4 pt-4 pb-6 shadow-popover",
            outcome.mark.k === "correct"
              ? "border-success"
              : outcome.mark.k === "partial"
                ? "border-accent"
                : "border-danger",
          )}
        >
          <div className="mx-auto flex max-w-3xl flex-col gap-3">
            <div className="flex items-center gap-3">
              <Icon
                aria-hidden
                className={clsx(
                  "gm-slam size-12 shrink-0",
                  outcome.mark.k === "correct"
                    ? "text-success"
                    : outcome.mark.k === "partial"
                      ? "text-accent"
                      : "text-danger",
                )}
                strokeWidth={2.5}
              />
              <p className="flex-1 font-bold font-display text-2xl">
                {outcome.eliminated
                  ? t.eliminatedTitle
                  : markCopy[outcome.mark.k]}
              </p>
              {outcome.mark.s > 0 && (
                <p className="num gm-points font-bold font-display text-5xl text-accent leading-none">
                  {t.plusPoints(outcome.mark.s)}
                </p>
              )}
            </div>
            {outcome.lives !== null && costsLife(outcome.mark.k) && (
              <p className="flex items-center gap-1.5 font-semibold text-danger text-sm">
                <Heart aria-hidden className="size-4 fill-current" />
                {t.lifeLost(outcome.lives)}
              </p>
            )}
            {sameQuestion && !outcome.finished && !outcome.raceOver && (
              <p className="num text-ink-muted text-sm">
                {t.waitNext(Math.max(0, Math.ceil((advanceAt - now) / 1000)))}
              </p>
            )}
            <p className="text-ink-muted text-sm">
              {climbed > 0 && !outcome.eliminated && (
                <span className="num mr-2 inline-block rounded-full bg-accent px-2.5 py-0.5 font-bold text-accent-foreground">
                  {t.climbed(climbed)}
                </span>
              )}
              {outcome.eliminated
                ? t.eliminatedBody
                : view.me?.rank === 1
                  ? t.leading
                  : view.ahead
                    ? t.behind(view.ahead.name, view.ahead.gap)
                    : view.me && t.rankOf(view.me.rank, view.total)}
            </p>
            <RaceTrack
              players={standingsAroundMe(view)}
              questionCount={total}
              meId={view.me?.id ?? null}
              meFrom={before.score}
              label={t.standingsLabel}
            />
          </div>
        </section>
      )}
    </div>
  );
}

/** The top five, plus me at the bottom when I'm further back. */
function standingsAroundMe(view: PlayerView) {
  const { top, me } = view;
  if (!me || top.some((p) => p.id === me.id)) return top;
  return [...top.slice(0, 4), me];
}

/** Hearts for the lives left (B-12). */
function Lives({ lives }: { lives: number }) {
  return (
    <span className="num inline-flex items-center gap-1 rounded-full bg-lane px-2.5 py-1 font-bold text-sm">
      <Heart aria-hidden className="size-4 fill-danger text-danger" />
      {lives}
      <span className="sr-only">{t.lives(lives)}</span>
    </span>
  );
}
