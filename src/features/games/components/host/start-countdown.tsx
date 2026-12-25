"use client";

import { useEffect, useRef, useState } from "react";
import { COUNTDOWN_MS } from "../../domain/rules";
import type { Standing } from "../../domain/standings";
import { gameCopy } from "../../messages";
import { RacerArt } from "../racer-art";
import { StartLights } from "../start-lights";
import { clockOffset } from "../use-room-poll";

/**
 * The start on the projector (B-16): the count every phone is showing at the
 * same moment, over the field lined up. Gone once the first question is up;
 * a page opened mid-race never shows it.
 */
export function StartCountdown({
  startedAt,
  serverNow,
  players,
}: {
  startedAt: string;
  serverNow: string;
  players: readonly Standing[];
}) {
  const offset = useRef(clockOffset(serverNow));
  const [left, setLeft] = useState(0);
  useEffect(() => {
    const until = Date.parse(startedAt) + COUNTDOWN_MS;
    const id = setInterval(tick, 100);
    function tick() {
      const ms = until - (Date.now() + offset.current);
      setLeft(ms);
      if (ms <= 0) clearInterval(id);
    }
    tick();
    return () => clearInterval(id);
  }, [startedAt]);

  if (left <= 0) return null;
  return (
    <div className="gm-countdown">
      <StartLights
        n={Math.min(3, Math.ceil(left / 1000) - 1)}
        go={gameCopy.play.countdownGo}
        stage
      />
      <div aria-hidden className="gm-lineup">
        {players.slice(0, 12).map((p) => (
          <RacerArt
            key={p.id}
            racer={p.racer}
            color={p.color}
            className="w-[7vw] max-w-28"
          />
        ))}
      </div>
    </div>
  );
}
