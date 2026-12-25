"use client";

import { X } from "lucide-react";
import { type CSSProperties, useLayoutEffect, useRef, useState } from "react";
import { laneNames } from "../../domain/lane-names";
import type { Standing } from "../../domain/standings";
import { gameCopy } from "../../messages";
import { RacerArt } from "../racer-art";

/** A grid box is a little wider than tall: a racer over a name. */
const BOX_RATIO = 1.1;

/** Columns and rows that make the boxes as large as the space allows. */
function gridFor(players: number, width: number, height: number) {
  const columns = Math.max(
    3,
    Math.ceil(Math.sqrt((players * width) / Math.max(1, height) / BOX_RATIO)),
  );
  return { columns, rows: Math.max(2, Math.ceil(players / columns)) };
}

/**
 * The lobby on the projector (B-16): a starting grid filling up. Each racer
 * drops into its painted box as the student joins; empty boxes wait. A tap
 * on a racer asks to remove that player.
 */
export function StartingGrid({
  players,
  onRemove,
}: {
  players: readonly Standing[];
  onRemove: (p: Standing) => void;
}) {
  const box = useRef<HTMLUListElement>(null);
  const [size, setSize] = useState({ width: 1100, height: 850 });
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () =>
      setSize({ width: el.clientWidth, height: el.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const { columns, rows } = gridFor(players.length, size.width, size.height);
  const names = laneNames(players.map((p) => p.name));
  const empty = Math.max(0, columns * rows - players.length);
  return (
    <ul
      ref={box}
      className="gm-grid"
      style={{ "--cols": columns, "--rows": rows } as CSSProperties}
    >
      {players.map((p, i) => (
        <li key={p.id} className="gm-box">
          <button
            type="button"
            onClick={() => onRemove(p)}
            aria-label={gameCopy.host.remove(p.name)}
            className="group gm-box-in"
          >
            <span className="gm-box-racer">
              <RacerArt
                racer={p.racer}
                color={p.color}
                className="h-full w-full"
              />
            </span>
            <span className="gm-box-name">{names[i]}</span>
            <X
              aria-hidden
              className="absolute top-1 right-1 size-6 rounded-full bg-danger p-1 text-danger-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
            />
          </button>
        </li>
      ))}
      {Array.from({ length: empty }, (_, i) => (
        <li
          // biome-ignore lint/suspicious/noArrayIndexKey: empty boxes
          key={`empty${i}`}
          aria-hidden
          className="gm-box gm-box-empty"
        />
      ))}
    </ul>
  );
}
