import { phaseCopy as t } from "../copy/phase";
import { heatWater, TAU } from "../domain/physics";
import {
  get,
  type Lab,
  missions,
  near,
  num,
  type Point,
  type Values,
} from "../kit";
import { ball, box, glow, label, line, under } from "../pen";

/** The whole run, from ice to steam, in this many real seconds. */
const BOIL_SHOW = 24;
const heatingOf = (v: Values) => heatWater(get(v, "m"), get(v, "power"));

const phase: Lab = {
  title: t.title,
  lead: t.lead,
  ratio: 0.62,
  duration: (v) => heatingOf(v).gone,
  pace: (v) => heatingOf(v).gone / BOIL_SHOW,
  params: [
    {
      key: "m",
      label: t.m,
      unit: "kg",
      min: 0.1,
      max: 1,
      step: 0.1,
      initial: 0.5,
    },
    {
      key: "power",
      label: t.power,
      unit: "W",
      min: 500,
      max: 3000,
      step: 50,
      initial: 1500,
    },
  ],
  draw(pen, v, time) {
    const { c, w, h, color } = pen;
    const heating = heatingOf(v);
    const now = heating.at(time);
    /** Real seconds, for everything that wobbles. */
    const beat = (time / heating.gone) * BOIL_SHOW;
    const x0 = 20;
    const wide = w * 0.36;
    const top = 40;
    const base = h - 46;
    const columns = 8;
    const rows = 5;
    const cell = Math.min(wide / (columns + 1), (base - top) / 9);
    const middle = x0 + wide / 2;

    // The heat of the flame, then the water that has formed so far.
    const power = get(v, "power") / 3000;
    glow(pen, middle, base + 14, wide * 0.7, color.danger, 0.4 + 0.5 * power);
    const depth = (rows - 0.4) * cell * 0.92 * (1 - 0.85 * now.boil);
    const wet = Math.min(1, now.melt) * (now.boil < 1 ? 1 : 0);
    if (wet > 0) {
      c.globalAlpha = 0.26 * wet;
      box(pen, x0, base - depth, wide, depth, 0, color.main);
      c.globalAlpha = 0.8 * wet;
      line(
        pen,
        Array.from(
          { length: 25 },
          (_, i): Point => [
            x0 + (i / 24) * wide,
            base -
              depth +
              (now.celsius >= 100 ? 2.4 : 0.8) *
                Math.sin(i * 1.1 + beat * (now.celsius >= 100 ? 11 : 3)),
          ],
        ),
        color.main,
        1.5,
      );
      c.globalAlpha = 1;
    }
    if (now.boil > 0 && now.boil < 1)
      for (let i = 0; i < 9; i++) {
        const up = (beat * 0.9 + i * 0.37) % 1;
        c.beginPath();
        c.arc(
          x0 + wide * (0.1 + 0.8 * ((i * 0.618034) % 1)),
          base - depth * up,
          1.5 + 3 * up,
          0,
          TAU,
        );
        c.strokeStyle = color.text;
        c.globalAlpha = 0.7;
        c.lineWidth = 1.2;
        c.stroke();
      }
    c.globalAlpha = 1;

    // Molecules melt from the outside in and leave from the surface.
    const count = columns * rows;
    for (let i = 0; i < count; i++) {
      const column = i % columns;
      const level = Math.floor(i / columns);
      const own = (i * 0.618034) % 1;
      const ease = (f: number, rank: number) => {
        const s = Math.min(1, Math.max(0, (f - rank * 0.92) / 0.08));
        return s * s * (3 - 2 * s);
      };
      const loose = ease(now.melt, (own + level / rows) / 2);
      const free = ease(now.boil, (own + (rows - 1 - level) / rows) / 2);
      const shake = (0.05 + 0.07 * Math.max(0, now.celsius + 20) * 0.01) * cell;
      const sx =
        middle +
        (column - (columns - 1) / 2) * cell * 0.92 +
        shake * Math.sin(beat * 19 + i * 5);
      const sy =
        base -
        (level + 0.6) * cell * 0.92 +
        shake * Math.cos(beat * 23 + i * 3);
      const lx =
        middle +
        (wide / 2 - cell * 0.6) *
          Math.sin(beat * (0.5 + 0.5 * own) + own * 40 + column);
      const ly =
        base -
        cell *
          (0.5 +
            (rows - 1.6) *
              (1 - 0.85 * now.boil) *
              (0.5 + 0.5 * Math.sin(beat * 0.9 * own + i * 2.1)));
      const gx =
        middle + (wide / 2 - 4) * Math.sin(beat * (1.4 + own * 2) + i * 1.7);
      const gy =
        top +
        (base - top - cell) *
          (0.5 + 0.5 * Math.cos(beat * (1.1 + own * 1.6) + i * 2.3));
      const blend = (a: number, b: number, s: number) => a + (b - a) * s;
      const x = blend(blend(sx, lx, loose), gx, free);
      const y = blend(blend(sy, ly, loose), gy, free);
      if (free > 0.5) glow(pen, x, y, cell * 0.9, color.sun, 0.5);
      ball(pen, x, y, cell * 0.4, free > 0.5 ? color.sun : color.main);
    }
    c.globalAlpha = 1;
    line(
      pen,
      [
        [x0, top - 10],
        [x0, base],
        [x0 + wide, base],
        [x0 + wide, top - 10],
      ],
      color.quiet,
      3,
    );
    // Flames as tall as the heater is strong.
    const big = Math.max(1, w / 520);
    const strength = (10 + power * 20) * big;
    for (let i = 0; i < 5; i++) {
      const x = x0 + (wide * (i + 0.5)) / 5;
      const tip = strength * (0.85 + 0.15 * Math.sin(beat * 13 + i * 2));
      for (const [part, tone] of [
        [1, color.danger],
        [0.55, color.sun],
      ] as const) {
        const size = part * big;
        c.beginPath();
        c.moveTo(x - 7 * size, h - 12);
        c.quadraticCurveTo(
          x - 7 * size,
          h - 12 - tip * 0.5 * part,
          x,
          h - 12 - tip * part,
        );
        c.quadraticCurveTo(
          x + 7 * size,
          h - 12 - tip * 0.5 * part,
          x + 7 * size,
          h - 12,
        );
        c.fillStyle = tone;
        c.fill();
      }
    }
    const state =
      now.boil >= 1
        ? t.vapour
        : now.celsius >= 100
          ? t.boilingNow
          : now.melt >= 1
            ? t.liquid
            : now.melt > 0
              ? t.melting
              : t.solid;
    label(pen, state, x0, 16, { size: 15, bold: true, tone: color.text });

    // Temperature over time: flat while it changes state.
    const left = x0 + wide + 50;
    const right = w - 16;
    const high = 44;
    const low = h - 30;
    const at = (s: number, celsius: number) =>
      [
        left + (s / heating.gone) * (right - left),
        low - ((celsius + 25) / 130) * (low - high),
      ] as const;
    line(
      pen,
      [
        [left, high - 10],
        [left, low],
        [right, low],
      ],
      color.line,
    );
    for (const mark of [0, 100]) {
      line(pen, [at(0, mark), at(heating.gone, mark)], color.line, 1, [3, 5]);
      label(pen, `${mark} °C`, left - 6, at(0, mark)[1], {
        align: "right",
        size: 11,
      });
    }
    under(
      pen,
      [
        ...[0, heating.warm, heating.melted, heating.boiling]
          .filter((s) => s < time)
          .map((s) => at(s, heating.at(s).celsius)),
        at(time, now.celsius),
      ],
      low,
      color.sun,
      0.12,
    );
    const corners = [
      [0, -20],
      [heating.warm, 0],
      [heating.melted, 0],
      [heating.boiling, 100],
      [heating.gone, 100],
    ] as const;
    line(
      pen,
      corners.map(([s, celsius]) => at(s, celsius)),
      color.quiet,
      1.5,
      [4, 5],
    );
    line(
      pen,
      [
        ...corners
          .filter(([s]) => s < time)
          .map(([s, celsius]) => at(s, celsius)),
        at(time, now.celsius),
      ],
      color.sun,
      3,
    );
    glow(pen, ...at(time, now.celsius), 24, color.sun);
    ball(pen, ...at(time, now.celsius), 7, color.sun);
    label(pen, `${num(now.celsius, 0)} °C`, right, 16, {
      align: "right",
      size: 17,
      bold: true,
      tone: color.text,
    });
    label(pen, t.time(time), right, low + 16, { align: "right" });
  },
  facts(v) {
    const x = heatingOf(v);
    return [
      [t.melted, t.time(x.melted)],
      [t.boiling, t.time(x.boiling)],
      [t.gone, t.time(x.gone)],
      [t.heat, `${num(x.heat / 1e6)} MJ`],
    ];
  },
  missions: missions(
    t.missions,
    (v) => near(heatingOf(v).melted, 180, 5),
    (v) => get(v, "m") === 1 && heatingOf(v).gone < 1200,
  ),
};

export default phase;
