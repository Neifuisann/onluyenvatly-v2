"use client";

import { clsx } from "clsx";
import { useEffect, useRef, useState } from "react";
import type { QuestionType } from "@/features/lessons/schema";
import type { Pace } from "../../domain/rules";
import { limitMs, sharedPosition, sharedShownAt } from "../../domain/scoring";
import { gameCopy } from "../../messages";
import { clockOffset } from "../use-room-poll";

/** Seconds that count out loud. */
const TENSE_S = 5;

/**
 * The class's question clock (B-16), for same-question races only: which
 * question everyone is on and how long is left, large enough to feel from
 * the last row. Computed from the room's start, as the server does; no
 * request of its own.
 */
export function ClassClock({
  startedAt,
  serverNow,
  types,
  pace,
}: {
  startedAt: string;
  serverNow: string;
  types: readonly QuestionType[];
  pace: Pace;
}) {
  const offset = useRef(clockOffset(serverNow));
  const [now, setNow] = useState(() => Date.parse(serverNow));
  useEffect(() => {
    const tick = () => setNow(Date.now() + offset.current);
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, []);

  const start = new Date(startedAt);
  const index = sharedPosition(start, types, pace, new Date(now));
  const type = types[index];
  if (!type) return null;
  const shown = sharedShownAt(start, types, pace, index).getTime();
  const limit = limitMs(type, pace);
  const waiting = now < shown;
  const left = Math.max(0, shown + limit - now);
  const seconds = Math.ceil(left / 1000);
  const tense = !waiting && seconds <= TENSE_S;
  return (
    <div className="flex min-w-0 flex-1 items-center gap-4">
      <p className="num shrink-0 font-bold font-display text-2xl">
        {gameCopy.play.position(index + 1, types.length)}
      </p>
      {waiting && index > 0 ? (
        <p className="num text-ink-muted text-lg">
          {gameCopy.host.nextQuestion(Math.ceil((shown - now) / 1000))}
        </p>
      ) : (
        <>
          <div aria-hidden className="gm-fuse h-4 flex-1">
            <span
              className={clsx("gm-fuse-fill", tense && "bg-danger")}
              style={{
                transform: `scaleX(${waiting ? 1 : (left / limit).toFixed(4)})`,
              }}
            />
          </div>
          <p
            key={tense ? seconds : "calm"}
            className={clsx(
              "num w-[2ch] shrink-0 text-right font-bold font-display text-5xl leading-none",
              tense ? "gm-slam text-accent" : "text-ink-foreground",
            )}
          >
            {waiting ? Math.ceil(limit / 1000) : seconds}
          </p>
        </>
      )}
    </div>
  );
}
