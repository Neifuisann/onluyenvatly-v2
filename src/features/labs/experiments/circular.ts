import { circularCopy as t } from "../copy/circular";
import { circular as motionOf, onCircle } from "../domain/circular";
import { TAU } from "../domain/physics";
import {
  get,
  type Lab,
  missions,
  near,
  num,
  type Point,
  type Values,
} from "../kit";
import {
  arrow,
  ball,
  block,
  box,
  glow,
  label,
  line,
  trail,
  vector,
} from "../pen";

/** The string holds this much, newtons. */
const LIMIT = 10;
const of = (v: Values) => ({
  m: get(v, "m"),
  r: get(v, "r"),
  omega: get(v, "omega"),
  ...motionOf(get(v, "m"), get(v, "r"), get(v, "omega")),
});
const breaks = (v: Values) => of(v).force > LIMIT + 1e-9;

/** A string that is pulled too hard still lasts this long, seconds. */
const LASTS = 0.8;
/** The flight is shown this much slower, or it would be gone in a blink. */
const SLOW = 0.16;
/** Out of sight, metres; then the experiment is done once more. */
const GONE = 2.6;

/** Metres and seconds; `loose` is the ball once its string has gone. */
type Table = {
  phase: number;
  /** How long the string has been pulled too hard. */
  strained: number;
  loose: null | { x: number; y: number; vx: number; vy: number; age: number };
};

const circular: Lab = {
  title: t.title,
  lead: t.lead,
  ratio: 0.62,
  params: [
    {
      key: "omega",
      label: t.omega,
      unit: "rad/s",
      min: 1,
      max: 12,
      step: 0.5,
      initial: 5,
    },
    {
      key: "r",
      label: t.r,
      unit: "m",
      min: 0.2,
      max: 1,
      step: 0.1,
      initial: 0.6,
    },
    {
      key: "m",
      label: t.m,
      unit: "kg",
      min: 0.1,
      max: 0.5,
      step: 0.05,
      initial: 0.3,
    },
  ],
  world: (): Table => ({ phase: 0.7, strained: 0, loose: null }),
  step(world, v, seconds) {
    const table = world as Table;
    const { r, omega } = of(v);
    if (!breaks(v)) {
      table.loose = null;
      table.strained = 0;
    }
    const { loose } = table;
    if (loose) {
      loose.age += seconds * SLOW;
      if (Math.hypot(loose.vx, loose.vy) * loose.age > GONE) {
        table.loose = null;
        table.strained = 0;
      }
      return;
    }
    table.phase = (table.phase + omega * seconds) % TAU;
    if (!breaks(v)) return;
    table.strained += seconds;
    if (table.strained > LASTS)
      table.loose = { ...onCircle(r, omega, table.phase), age: 0 };
  },
  draw(pen, v, _time, ready) {
    const { c, w, h, color } = pen;
    const { phase, loose } = ready as Table;
    const s = of(v);
    const big = w > 480;
    const cx = w * 0.35;
    const cy = h / 2;
    const metre = Math.min((h / 2 - 8) / 1.12, w * 0.29);
    const at = (x: number, y: number): Point => [
      cx + x * metre,
      cy - y * metre,
    ];
    const size = (7 + s.m * 12) * (big ? 1.35 : 0.85);
    const ring = (r: number, tone: string, width: number, dash: number[]) => {
      c.beginPath();
      c.arc(cx, cy, r * metre, 0, TAU);
      c.setLineDash(dash);
      c.strokeStyle = tone;
      c.lineWidth = width;
      c.stroke();
      c.setLineDash([]);
    };

    // The table, with a ring for every 0.2 m.
    c.beginPath();
    c.arc(cx, cy, metre * 1.12, 0, TAU);
    c.fillStyle = "rgb(255 255 255 / 0.05)";
    c.fill();
    c.globalAlpha = 0.4;
    for (let r = 0.2; r < 1.01; r += 0.2) ring(r, color.line, 1, [1, 6]);
    c.globalAlpha = 1;
    ring(s.r, color.quiet, 1.5, [4, 6]);

    const p = loose ?? onCircle(s.r, s.omega, phase);
    const [bx, by] = at(
      p.x + (loose ? loose.vx * loose.age : 0),
      p.y + (loose ? loose.vy * loose.age : 0),
    );
    const share = s.force / LIMIT;
    const strain = share > 0.8 ? color.danger : color.text;

    if (loose) {
      // Straight on: the velocity it had when the string went.
      const [x0, y0] = at(p.x, p.y);
      const far = 3;
      line(
        pen,
        [[x0, y0], at(p.x + p.vx * far, p.y + p.vy * far)],
        color.main,
        1.4,
        [3, 6],
      );
      // What is left of the string, and the radius it was on.
      c.globalAlpha = 0.5;
      line(
        pen,
        [
          [cx, cy],
          [x0, y0],
        ],
        color.line,
        1,
        [2, 5],
      );
      c.globalAlpha = 1;
      line(
        pen,
        Array.from({ length: 13 }, (_, i): Point => {
          const f = (i / 12) * 0.45;
          const wave = 0.04 * Math.sin(i * 1.1);
          return at(p.x * f - p.y * wave, p.y * f + p.x * wave);
        }),
        color.text,
        1.6,
      );
      glow(
        pen,
        x0,
        y0,
        34,
        color.danger,
        Math.max(0, 1 - loose.age / (0.5 * SLOW)),
      );
      ball(pen, x0, y0, 3, color.danger);
    } else {
      // A quarter of a second behind it.
      trail(
        pen,
        Array.from({ length: 33 }, (_, i) => {
          const q = onCircle(
            s.r,
            s.omega,
            phase - Math.min(5, s.omega * 0.25) * (1 - i / 32),
          );
          return at(q.x, q.y);
        }),
        color.sun,
        size * 0.7,
      );
      line(
        pen,
        [
          [cx, cy],
          [bx, by],
        ],
        strain,
        1.5 + share,
      );
    }
    ball(pen, cx, cy, 5, color.quiet);

    // v along the tangent, the pull towards the middle.
    const swift = big ? 14 : 8;
    const [vx, vy] = [p.vx * swift, -p.vy * swift];
    const speed = Math.hypot(vx, vy) || 1;
    arrow(pen, bx, by, vx, vy, color.main);
    vector(
      pen,
      "v",
      bx + vx + (vx / speed) * 13,
      by + vy + (vy / speed) * 13,
      color.main,
    );
    if (!loose) {
      const pull = Math.min(1, share) * s.r * metre * 0.85;
      const [ux, uy] = [(cx - bx) / (s.r * metre), (cy - by) / (s.r * metre)];
      arrow(pen, bx, by, ux * pull, uy * pull, color.danger);
      if (pull > 24)
        vector(
          pen,
          "F",
          bx + ux * pull * 0.6 - uy * 14,
          by + uy * pull * 0.6 + ux * 14,
          color.danger,
        );
    }
    glow(pen, bx, by, size * 2.8, color.sun, 0.75);
    ball(pen, bx, by, size, color.sun);
    label(pen, t.above, 12, 14, { size: big ? 13 : 11 });

    // How near the string is to breaking.
    const gx = w * 0.79;
    const top = h * 0.2;
    const tall = h * 0.58;
    const wide = big ? 34 : 24;
    const full = 1.3;
    const level = (x: number) => top + tall * (1 - x / full);
    box(
      pen,
      gx - wide / 2 - 5,
      top - 5,
      wide + 10,
      tall + 10,
      9,
      "rgb(0 0 0 / 0.35)",
    );
    c.globalAlpha = 0.22;
    box(
      pen,
      gx - wide / 2,
      top,
      wide,
      level(1) - top,
      [5, 5, 0, 0],
      color.danger,
    );
    c.globalAlpha = 1;
    const y = level(Math.min(full, share));
    const tone = share > 1 ? color.danger : color.sun;
    glow(pen, gx, y, wide * 1.3, tone, 0.6);
    block(
      pen,
      gx - wide / 2,
      y,
      wide,
      top + tall - y,
      Math.min(5, (top + tall - y) / 2),
      tone,
    );
    line(
      pen,
      [
        [gx - wide / 2 - 9, level(1)],
        [gx + wide / 2 + 5, level(1)],
      ],
      color.danger,
      2,
    );
    label(pen, `${LIMIT} N`, gx + wide / 2 + 10, level(1), {
      tone: color.danger,
      bold: true,
      size: big ? 14 : 12,
    });
    label(pen, t.limit, gx - wide / 2 - 14, level(1), {
      align: "right",
      size: big ? 13 : 11,
    });
    label(pen, t.tension, gx, top - 20, {
      align: "center",
      size: big ? 14 : 12,
    });
    label(pen, `F = ${num(s.force, 1)} N`, gx, top + tall + 21, {
      align: "center",
      size: big ? 19 : 14,
      bold: true,
      tone: share > 1 ? color.danger : color.text,
    });
    if (share > 1)
      label(pen, loose ? t.snapped : t.tooMuch, 12, h - 14, {
        size: big ? 15 : 12,
        bold: true,
        tone: color.danger,
      });
  },
  facts(v) {
    const s = of(v);
    return [
      [t.period, `${num(s.period)} s`],
      [t.speed, `${num(s.speed, 1)} m/s`],
      [t.acceleration, `${num(s.acceleration, 1)} m/s²`],
      [t.force, `${num(s.force, 1)} N`],
    ];
  },
  missions: missions(
    t.missions,
    (v) => near(of(v).period, 1, 0.05) && !breaks(v),
    (v) => of(v).speed >= 6 - 1e-9 && !breaks(v),
    (v) => get(v, "m") === 0.1 && breaks(v),
  ),
};

export default circular;
