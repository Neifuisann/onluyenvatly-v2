import {
  collide,
  decayTimes,
  fallSpeed,
  fallTime,
  fringe,
  fringeSpacing,
  gasPressure,
  halfWaves,
  heatWater,
  leftAfter,
  lightColor,
  maximaBetween,
  minimaBetween,
  molecularEnergy,
  pendulumPeriod,
  pendulumSwing,
  resonance,
  type Swing,
  shm,
  springPeriod,
  TAU,
} from "./domain/physics";
import type { LabId } from "./domain/topics";
import { labCopy as t } from "./lab-copy";
import {
  arrow,
  ball,
  block,
  box,
  glow,
  ground,
  label,
  line,
  type Pen,
  shadow,
  trail,
  under,
} from "./pen";

export type Param = {
  key: string;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  initial: number;
  hint?: string;
};
export type Values = Record<string, number>;

type Size = Pick<Pen, "w" | "h">;
type Point = readonly [x: number, y: number];

export type Grab = {
  hint: string;
  /** Pulled aside and let go: its clock waits at 0 while it is held. */
  release?: boolean;
  /** Whether the point lies on it. */
  holds: (
    size: Size,
    v: Values,
    time: number,
    ready: unknown,
    at: Point,
  ) => boolean;
  /** The values after pulling it to a point. */
  pull: (size: Size, v: Values, at: Point) => Values;
};

/**
 * One experiment: its sliders, what is measured, the challenges, and how to
 * draw it at time `time` (seconds of physics).
 */
export type Lab = {
  title: string;
  lead: string;
  /** Height of the stage for its width. */
  ratio: number;
  params: readonly Param[];
  /** No motion: drawn once per change, without a play button. */
  still?: boolean;
  /** Runs once, then waits for "Làm lại"; seconds. */
  duration?: (v: Values) => number;
  /** Physics seconds per real second. */
  pace?: number | ((v: Values) => number);
  /**
   * For what cannot be worked out from the time alone: `world` makes it anew
   * on every run, `step` moves it on by real seconds, `draw` gets it as
   * `ready`.
   */
  world?: () => unknown;
  step?: (world: unknown, v: Values, seconds: number) => void;
  /** Heavy numbers that depend on the sliders only. */
  prepare?: (v: Values) => unknown;
  draw: (pen: Pen, v: Values, time: number, ready: unknown) => void;
  /** What a finger can take hold of on the stage, besides the sliders. */
  grab?: Grab;
  facts: (v: Values) => readonly (readonly [label: string, value: string])[];
  missions: readonly { text: string; done: (v: Values) => boolean }[];
};

/** 1.234 → "1,23": Vietnamese decimal comma. */
export const num = (x: number, digits = 2) =>
  (Object.is(Math.round(x * 10 ** digits), -0) ? 0 : x)
    .toFixed(digits)
    .replace(".", ",")
    .replace("-", "−");

/** The slider's stop nearest to `x`. */
export const snap = (p: Param, x: number) =>
  Number(
    Math.min(
      p.max,
      Math.max(p.min, p.min + Math.round((x - p.min) / p.step) * p.step),
    ).toFixed(6),
  );

/** `v` with one slider moved as near to `x` as it goes. */
const moved = (lab: Lab, v: Values, key: string, x: number): Values => {
  const p = lab.params.find((q) => q.key === key);
  return p ? { ...v, [key]: snap(p, x) } : v;
};

/** Which side it was let go from; only pulling on the stage sets it. */
const sideOf = (v: Values) => (v.side === -1 ? -1 : 1);

const close = ([x, y]: Point, [a, b]: Point, by: number) =>
  Math.hypot(x - a, y - b) <= by;

const near = (x: number, target: number, by: number) =>
  Math.abs(x - target) <= by + 1e-9;
const get = (v: Values, key: string) => v[key] ?? 0;
const missions = (
  texts: readonly string[],
  ...done: ((v: Values) => boolean)[]
) => texts.map((text, i) => ({ text, done: done[i] ?? (() => false) }));

// ───────────── Con lắc lò xo ─────────────

const springOf = (v: Values) => {
  const m = get(v, "m");
  const k = get(v, "k");
  const a = get(v, "a") / 100;
  const period = springPeriod(m, k);
  return { m, k, a, period, energy: 0.5 * k * a * a };
};

const springPlace = ({ w, h }: Size, m: number) => {
  const floor = h * 0.4;
  // Leaves room above the heaviest mass for its velocity.
  const most = Math.min(Math.max(56, w * 0.11), floor - 26);
  return {
    floor,
    rest: w * 0.46,
    scale: (w * 0.27) / 0.12,
    side: most * (0.6 + 0.4 * Math.sqrt(m / 2)),
  };
};

const spring: Lab = {
  title: t.spring.title,
  lead: t.spring.lead,
  ratio: 0.58,
  params: [
    {
      key: "m",
      label: t.spring.m,
      unit: "kg",
      min: 0.1,
      max: 2,
      step: 0.05,
      initial: 0.4,
    },
    {
      key: "k",
      label: t.spring.k,
      unit: "N/m",
      min: 10,
      max: 100,
      step: 5,
      initial: 40,
    },
    {
      key: "a",
      label: t.spring.a,
      unit: "cm",
      min: 2,
      max: 12,
      step: 1,
      initial: 8,
    },
  ],
  grab: {
    hint: t.spring.grab,
    release: true,
    holds(size, v, time, _ready, at) {
      const { m, a, period } = springOf(v);
      const { floor, rest, scale, side } = springPlace(size, m);
      const x = rest + sideOf(v) * shm(a, period, time) * scale + side / 2;
      return close(at, [x, floor - side / 2], Math.max(34, side * 0.8));
    },
    pull(size, v, [x]) {
      const { rest, scale, side } = springPlace(size, get(v, "m"));
      const cm = ((x - side / 2 - rest) / scale) * 100;
      return {
        ...moved(spring, v, "a", Math.abs(cm)),
        side: cm < 0 ? -1 : 1,
      };
    },
  },
  draw(pen, v, time) {
    const { c, w, h, color } = pen;
    const { m, k, a, period } = springOf(v);
    const { floor, rest, scale, side } = springPlace(pen, m);
    const from = sideOf(v);
    const wall = 16;
    const x = from * shm(a, period, time);
    const left = rest + x * scale;
    const middle = left + side / 2;
    const y = floor - side / 2;
    const speed =
      -((from * a * TAU) / period) * Math.sin((TAU * time) / period);

    block(pen, 0, floor - side - 14, wall, side + 14, 0, color.line);
    ground(pen, 0, w, floor);
    // Where it turns back, and where it rests.
    for (const s of [-1, 0, 1]) {
      const at = rest + side / 2 + s * a * scale;
      line(
        pen,
        [
          [at, s ? floor - side - 8 : floor + 4],
          [at, floor + 10],
        ],
        color.quiet,
        s ? 1 : 2,
        s ? [2, 5] : [],
      );
      label(pen, s ? (s < 0 ? "−A" : "A") : "O", at, floor + 21, {
        align: "center",
        size: 13,
      });
    }

    // A real coil: the far half of each turn is darker than the near one.
    const coils = 11;
    const start = wall + 6;
    const end = left - 6;
    const tall = Math.min(13, side * 0.3);
    // Wider than the pitch over 2π, or a stretched coil shows cusps, not loops.
    const loop = Math.max(5.5, ((end - start) / coils) * 0.27);
    const turn = (i: number): [number, number] => {
      const s = i / (coils * 16);
      const phase = (i / 16) * TAU;
      return [
        start + s * (end - start) + loop * Math.sin(phase),
        y - tall * Math.cos(phase),
      ];
    };
    const all = Array.from({ length: coils * 16 + 1 }, (_, i) => turn(i));
    const thick = 1.8 + k / 55;
    c.globalAlpha = 0.6;
    line(pen, [[wall, y], ...all, [left, y]], color.quiet, thick);
    c.globalAlpha = 1;
    c.beginPath();
    for (let n = 0; n < coils; n++)
      for (let i = 0; i <= 8; i++) {
        const [px, py] = turn(n * 16 + i);
        if (i) c.lineTo(px, py);
        else c.moveTo(px, py);
      }
    c.strokeStyle = color.text;
    c.lineWidth = thick;
    c.lineCap = "round";
    c.stroke();

    glow(pen, middle, y, side * 1.35, color.main, 0.45);
    shadow(pen, middle, floor + 3, side * 0.9);
    block(pen, left, floor - side, side, side, side * 0.18, color.main);
    label(pen, "m", middle, y, {
      align: "center",
      size: Math.max(15, side * 0.32),
      bold: true,
      tone: color.stage,
    });
    const swift = speed * w * 0.09;
    if (Math.abs(swift) > 3)
      glow(pen, middle + swift, floor - side - 13, 16, color.sun, 0.7);
    arrow(pen, middle, floor - side - 13, swift, 0, color.sun);

    // x(t): what has been, ending at the present place, and what will be.
    const top = h * 0.57;
    const mid = top + (h - top) * 0.46;
    const last = w - 92;
    const height = (h - top) * 0.36;
    const span = 3;
    const t0 = Math.max(0, time - span * 0.8);
    const gx = (at: number) => 14 + ((at - t0) / span) * (last - 14);
    const curve = (a0: number, a1: number, n: number) =>
      Array.from({ length: n + 1 }, (_, i): [number, number] => {
        const at = a0 + ((a1 - a0) * i) / n;
        return [gx(at), mid - ((from * shm(a, period, at)) / 0.12) * height];
      });
    line(
      pen,
      [
        [14, mid],
        [last, mid],
      ],
      color.line,
      1,
    );
    for (let s = Math.ceil(t0 * 2) / 2; s <= t0 + span; s += 0.5) {
      line(
        pen,
        [
          [gx(s), mid - 3],
          [gx(s), mid + 3],
        ],
        color.line,
        1,
      );
      if (s % 1 === 0 && gx(s) < last - 10 && gx(s) > 20)
        label(pen, `${s} s`, gx(s), h - 12, { align: "center", size: 11 });
    }
    c.globalAlpha = 0.6;
    line(pen, curve(time, t0 + span, 90), color.quiet, 1.2, [2, 6]);
    c.globalAlpha = 1;
    if (time > 0) {
      const past = curve(t0, time, 160);
      under(pen, past, mid, color.main);
      trail(pen, past, color.main, 3);
    }
    const now = mid - (x / 0.12) * height;
    glow(pen, gx(time), now, 24, color.sun);
    ball(pen, gx(time), now, 7, color.sun);
    label(pen, "x (t)", 14, top - 2, { size: 13 });

    // Energy changes hands; its sum does not.
    const kinetic = Math.sin((TAU * time) / period) ** 2;
    const bars = h - top - 30;
    const share = (s: number, i: number, tone: string, name: string) => {
      const bx = w - 66 + i * 32;
      c.globalAlpha = 0.16;
      box(pen, bx, top, 20, bars, 6, color.quiet);
      c.globalAlpha = 1;
      const full = Math.max(4, bars * s);
      glow(pen, bx + 10, top + bars - full, 22, tone, 0.5 * s);
      block(pen, bx, top + bars - full, 20, full, Math.min(6, full / 2), tone);
      label(pen, name, bx + 10, h - 14, { align: "center", tone: color.text });
    };
    share(kinetic, 0, color.sun, "Wđ");
    share(1 - kinetic, 1, color.main, "Wt");
  },
  facts(v) {
    const s = springOf(v);
    return [
      [t.spring.period, `${num(s.period)} s`],
      [t.spring.omega, `${num(TAU / s.period, 1)} rad/s`],
      [t.spring.speed, `${num((s.a * TAU) / s.period)} m/s`],
      [t.spring.energy, `${num(s.energy, 3)} J`],
    ];
  },
  missions: missions(
    t.spring.missions,
    (v) => near(springOf(v).period, 1, 0.02),
    (v) => near(springOf(v).energy, 0.5, 0.0005),
  ),
};

// ───────────── Con lắc đơn ─────────────

const pendulumOf = (v: Values) => {
  const l = get(v, "l");
  const g = get(v, "g");
  const angle = (get(v, "angle") * Math.PI) / 180;
  const swing = pendulumSwing(l, g, angle);
  const formula = pendulumPeriod(l, g);
  return { l, g, angle, swing, formula, error: 1 - formula / swing.period };
};

const pendulumPlace = ({ w, h }: Size, l: number) => {
  const pivot = [w / 2, 24] as const;
  const rope = (h - 60) * (0.3 + (0.7 * l) / 2);
  return {
    pivot,
    rope,
    bob: Math.max(14, w * 0.026),
    at: (angle: number) =>
      [
        pivot[0] + rope * Math.sin(angle),
        pivot[1] + rope * Math.cos(angle),
      ] as const,
  };
};

const pendulum: Lab = {
  title: t.pendulum.title,
  lead: t.pendulum.lead,
  ratio: 0.6,
  params: [
    {
      key: "l",
      label: t.pendulum.l,
      unit: "m",
      min: 0.2,
      max: 2,
      step: 0.05,
      initial: 1.2,
    },
    {
      key: "g",
      label: t.pendulum.g,
      unit: "m/s²",
      min: 1.6,
      max: 12,
      step: 0.1,
      initial: 9.8,
      hint: t.pendulum.places,
    },
    {
      key: "angle",
      label: t.pendulum.angle,
      unit: "°",
      min: 5,
      max: 85,
      step: 1,
      initial: 20,
    },
  ],
  prepare: (v) => pendulumOf(v).swing,
  grab: {
    hint: t.pendulum.grab,
    release: true,
    holds(size, v, time, ready, at) {
      const place = pendulumPlace(size, get(v, "l"));
      const angle = sideOf(v) * (ready as Swing).at(time);
      return close(at, place.at(angle), 36);
    },
    pull(size, v, [x, y]) {
      const [px, py] = pendulumPlace(size, get(v, "l")).pivot;
      const angle = (Math.atan2(x - px, y - py) * 180) / Math.PI;
      return {
        ...moved(pendulum, v, "angle", Math.abs(angle)),
        side: angle < 0 ? -1 : 1,
      };
    },
  },
  draw(pen, v, time, ready) {
    const { c, w, h, color } = pen;
    const { l, angle, formula } = pendulumLook(v);
    const swing = ready as Swing;
    const from = sideOf(v);
    const place = pendulumPlace(pen, l);
    const [px, py] = place.pivot;
    const { rope, bob } = place;

    line(
      pen,
      [
        [px, py],
        [px, py + rope + bob + 12],
      ],
      color.line,
      1,
      [3, 6],
    );
    const arc = (a: number, b: number, r: number, n = 40) =>
      Array.from({ length: n + 1 }, (_, i): [number, number] => {
        const s = a + ((b - a) * i) / n;
        return [px + r * Math.sin(s), py + r * Math.cos(s)];
      });
    line(pen, arc(-angle, angle, rope), color.line, 1.2, [2, 6]);
    const now = from * swing.at(time);
    // The angle it makes with the vertical at this moment.
    const wedge = Math.min(46, rope * 0.4);
    c.beginPath();
    c.moveTo(px, py);
    for (const [x, y] of arc(0, now, wedge, 16)) c.lineTo(x, y);
    c.closePath();
    c.fillStyle = color.main;
    c.globalAlpha = 0.22;
    c.fill();
    c.globalAlpha = 1;
    line(pen, arc(0, now, wedge, 16), color.main, 1.5);

    // Where the school formula says it should be.
    const [gx, gy] = place.at(from * shm(angle, formula, time));
    c.globalAlpha = 0.6;
    line(
      pen,
      [
        [px, py],
        [gx, gy],
      ],
      color.quiet,
      1,
      [4, 5],
    );
    const hollow = (x: number, y: number, r: number) => {
      c.beginPath();
      c.arc(x, y, r, 0, TAU);
      c.strokeStyle = color.quiet;
      c.setLineDash([4, 4]);
      c.lineWidth = 1.8;
      c.stroke();
      c.setLineDash([]);
    };
    hollow(gx, gy, bob + 1);
    c.globalAlpha = 1;

    // The light it leaves: closer together where it is slow.
    const since = Math.min(time, 0.32);
    if (since > 0)
      trail(
        pen,
        Array.from({ length: 33 }, (_, i) =>
          place.at(from * swing.at(time - since * (1 - i / 32))),
        ),
        color.sun,
        bob * 0.5,
      );
    const [x, y] = place.at(now);
    line(
      pen,
      [
        [px, py],
        [x, y],
      ],
      color.text,
      2,
    );
    block(pen, px - 50, py - 9, 100, 9, 3, color.quiet);
    ball(pen, px, py, 5, color.text);
    glow(pen, x, y, bob * 3, color.sun, 0.75);
    ball(pen, x, y, bob, color.sun);
    ball(pen, 22, h - 40, 7, color.sun);
    label(pen, t.pendulum.real, 38, h - 40, { tone: color.text, size: 13 });
    hollow(22, h - 18, 6);
    label(pen, t.pendulum.formula, 38, h - 18, { size: 13 });
    label(pen, `${num((Math.abs(now) * 180) / Math.PI, 0)}°`, w - 16, h - 22, {
      align: "right",
      size: 20,
      bold: true,
      tone: color.main,
    });
  },
  facts(v) {
    const p = pendulumOf(v);
    return [
      [t.pendulum.formula, `${num(p.formula)} s`],
      [t.pendulum.real, `${num(p.swing.period)} s`],
      [t.pendulum.error, `${num(p.error * 100, 1)}%`],
      [
        t.pendulum.speed,
        `${num(Math.sqrt(2 * p.g * p.l * (1 - Math.cos(p.angle))))} m/s`,
      ],
    ];
  },
  missions: missions(
    t.pendulum.missions,
    (v) => near(pendulumOf(v).swing.period, 2, 0.02),
    (v) => pendulumOf(v).error >= 0.05,
  ),
};

/** The cheap half of `pendulumOf`, for every frame. */
function pendulumLook(v: Values) {
  const l = get(v, "l");
  return {
    l,
    angle: (get(v, "angle") * Math.PI) / 180,
    formula: pendulumPeriod(l, get(v, "g")),
  };
}

// ───────────── Giao thoa sóng nước ─────────────

/** The field is worked out on this grid and smoothed up to the stage. */
const TANK = { w: 210, h: 126, cm: 30 };
type Tank = {
  cos: Float32Array;
  sin: Float32Array;
  still: HTMLCanvasElement;
  image: ImageData;
};

const ripple: Lab = {
  title: t.ripple.title,
  lead: t.ripple.lead,
  ratio: TANK.h / TANK.w,
  pace: 0.8,
  params: [
    {
      key: "d",
      label: t.ripple.d,
      unit: "cm",
      min: 2,
      max: 16,
      step: 0.5,
      initial: 9,
    },
    {
      key: "wavelength",
      label: t.ripple.wavelength,
      unit: "cm",
      min: 1,
      max: 5,
      step: 0.1,
      initial: 3.5,
    },
  ],
  prepare(v): Tank {
    const { w, h, cm } = TANK;
    const k = TAU / get(v, "wavelength");
    const cos = new Float32Array(w * h);
    const sin = new Float32Array(w * h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const px = ((x + 0.5) / w - 0.5) * cm;
        const py = ((y + 0.5) / h - 0.5) * cm * (h / w);
        let a = 0;
        let b = 0;
        for (const s of [-1, 1]) {
          const r = Math.hypot(px - (s * get(v, "d")) / 2, py);
          const size = 1 / Math.sqrt(1 + r * 0.22);
          a += size * Math.cos(k * r);
          b += size * Math.sin(k * r);
        }
        cos[y * w + x] = a;
        sin[y * w + x] = b;
      }
    const still = document.createElement("canvas");
    still.width = w;
    still.height = h;
    return { cos, sin, still, image: new ImageData(w, h) };
  },
  grab: {
    hint: t.ripple.grab,
    holds: ({ w, h }, v, _time, _ready, at) =>
      [-0.5, 0.5].some((s) =>
        close(at, [w / 2 + (s * get(v, "d") * w) / TANK.cm, h / 2], 30),
      ),
    pull: ({ w }, v, [x]) =>
      moved(ripple, v, "d", (2 * Math.abs(x - w / 2) * TANK.cm) / w),
  },
  draw(pen, v, time, ready) {
    const { c, w, h, color } = pen;
    const { cos, sin, still, image } = ready as Tank;
    const a = Math.cos(TAU * time);
    const b = Math.sin(TAU * time);
    const px = image.data;
    for (let i = 0; i < cos.length; i++) {
      // u = Σ cos(kr − ωt): −2 … 2, as deep to bright water.
      const u = (cos[i] as number) * a + (sin[i] as number) * b;
      const s = Math.max(0, Math.min(1, 0.5 + u * 0.32));
      const glint = s > 0.78 ? (s - 0.78) * 3 : 0;
      px[i * 4] = 10 + 40 * s + 170 * glint;
      px[i * 4 + 1] = 32 + 165 * s + 45 * glint;
      px[i * 4 + 2] = 70 + 145 * s + 35 * glint;
      px[i * 4 + 3] = 255;
    }
    still.getContext("2d")?.putImageData(image, 0, 0);
    c.imageSmoothingQuality = "high";
    c.drawImage(still, 0, 0, w, h);

    // The lamp hangs over the middle of the tank.
    const lamp = c.createRadialGradient(
      w / 2,
      h / 2,
      h * 0.3,
      w / 2,
      h / 2,
      w * 0.62,
    );
    lamp.addColorStop(0, "rgb(0 0 0 / 0)");
    lamp.addColorStop(1, "rgb(0 0 0 / 0.6)");
    c.fillStyle = lamp;
    c.fillRect(0, 0, w, h);

    const cm = w / TANK.cm;
    const d = get(v, "d");
    const lambda = get(v, "wavelength");
    const at = (x: number) => w / 2 + x * cm;
    c.globalAlpha = 0.45;
    box(pen, at(-d / 2), h / 2 - 7, d * cm, 14, 7, color.stage);
    c.globalAlpha = 1;
    line(
      pen,
      [
        [at(-d / 2), h / 2],
        [at(d / 2), h / 2],
      ],
      color.text,
      1.5,
    );
    // Maxima sit half a wavelength apart, from the middle, and beat strongly.
    const each = (maximaBetween(d, lambda) - 1) / 2;
    for (let n = -each; n <= each; n++) {
      const x = at((n * lambda) / 2);
      const beat =
        Math.cos(Math.PI * n) * Math.cos(TAU * time - (Math.PI * d) / lambda);
      glow(pen, x, h / 2, 18, color.sun, 0.35 + 0.55 * Math.max(0, beat));
      ball(pen, x, h / 2, 5.5, color.sun);
    }
    for (const s of [-1, 1]) {
      const x = at((s * d) / 2);
      glow(pen, x, h / 2, 34, color.danger, 0.9);
      ball(pen, x, h / 2, 10, color.danger);
      c.strokeStyle = color.text;
      c.lineWidth = 1.5;
      c.beginPath();
      c.arc(x, h / 2, 13, 0, TAU);
      c.stroke();
      c.shadowColor = color.stage;
      c.shadowBlur = 6;
      label(pen, s < 0 ? "S₁" : "S₂", x, h / 2 - 28, {
        align: "center",
        size: 16,
        bold: true,
        tone: color.text,
      });
      c.shadowBlur = 0;
    }
  },
  facts(v) {
    const d = get(v, "d");
    const lambda = get(v, "wavelength");
    return [
      [t.ripple.maxima, String(maximaBetween(d, lambda))],
      [t.ripple.minima, String(minimaBetween(d, lambda))],
      [t.ripple.ratio, num(d / lambda)],
    ];
  },
  missions: missions(
    t.ripple.missions,
    (v) => maximaBetween(get(v, "d"), get(v, "wavelength")) === 7,
    (v) => minimaBetween(get(v, "d"), get(v, "wavelength")) === 4,
  ),
};

// ───────────── Sóng dừng ─────────────

const STRING = 1.2;
const stringOf = (v: Values) => {
  const f = get(v, "f");
  const speed = get(v, "v");
  const n = halfWaves(STRING, speed, f);
  return { f, speed, n, ...resonance(n) };
};

const string: Lab = {
  title: t.string.title,
  lead: t.string.lead,
  ratio: 0.46,
  params: [
    {
      key: "f",
      label: t.string.f,
      unit: "Hz",
      min: 5,
      max: 80,
      step: 1,
      initial: 13,
    },
    {
      key: "v",
      label: t.string.v,
      unit: "m/s",
      min: 12,
      max: 48,
      step: 6,
      initial: 24,
    },
  ],
  draw(pen, v, time) {
    const { c, w, h, color } = pen;
    const { n, on, loops } = stringOf(v);
    const left = 30;
    const right = w - 30;
    const mid = h * 0.44;
    // Driven at one end: the closer to a whole number, the wider it swings.
    const off = Math.sin(Math.PI * n);
    const size = Math.min(1, 0.16 / Math.sqrt(off * off + 0.026 * 0.026 * 36));
    const amplitude = (on ? 1 : size * 0.55) * h * 0.31;
    const shape = (s: number) =>
      Math.sin(Math.PI * (on ? loops : n) * (1 - s)) * amplitude;
    const points = (sign: number) =>
      Array.from({ length: 161 }, (_, i): [number, number] => [
        left + (i / 160) * (right - left),
        mid + sign * shape(i / 160),
      ]);
    const at = (i: number) => left + (i / loops) * (right - left);
    // Slowed down: the eye can't follow 80 Hz.
    const swing = (ago: number) => Math.cos(TAU * (time - ago) * 0.9);
    line(
      pen,
      [
        [left, mid],
        [right, mid],
      ],
      color.line,
      1,
      [2, 6],
    );
    if (on) {
      c.beginPath();
      for (const [x, y] of [...points(1), ...points(-1).reverse()])
        c.lineTo(x, y);
      const body = c.createLinearGradient(
        0,
        mid - amplitude,
        0,
        mid + amplitude,
      );
      body.addColorStop(0, "rgb(255 255 255 / 0.16)");
      body.addColorStop(0.5, "rgb(255 255 255 / 0.02)");
      body.addColorStop(1, "rgb(255 255 255 / 0.16)");
      c.fillStyle = body;
      c.fill();
      c.globalAlpha = 0.7;
      line(pen, points(1), color.main, 1.2, [3, 5]);
      line(pen, points(-1), color.main, 1.2, [3, 5]);
      c.globalAlpha = 1;
      for (let i = 0; i < loops; i++)
        glow(
          pen,
          at(i + 0.5),
          mid + swing(0) * shape((i + 0.5) / loops),
          (right - left) / loops / 1.7,
          color.sun,
          0.4,
        );
    }
    // Where it was a moment ago: a fast string is seen as a blur.
    for (let i = 4; i > 0; i--) {
      c.globalAlpha = 0.24 - i * 0.045;
      line(pen, points(swing(i * 0.03)), on ? color.sun : color.quiet, 3);
    }
    c.globalAlpha = 1;
    line(pen, points(swing(0)), on ? color.sun : color.quiet, 3.5);
    if (on) {
      // Left out on a phone, where they would run into the line below.
      const names = (right - left) / loops > 58 && h - mid - amplitude > 50;
      for (let i = 0; i <= loops; i++) {
        glow(pen, at(i), mid, 14, color.text, 0.5);
        ball(pen, at(i), mid, 5.5, color.text);
        const y = mid + amplitude + 14;
        if (names && i > 0 && i < loops)
          label(pen, t.string.node, at(i), y, { align: "center" });
        if (names && i < loops)
          label(pen, t.string.antinode, at(i + 0.5), y, {
            align: "center",
            tone: color.sun,
          });
      }
    }
    for (const x of [left - 12, right])
      block(pen, x, mid - 26, 12, 52, 4, color.line);
    label(pen, on ? t.string.on(loops) : t.string.off, w / 2, h - 15, {
      align: "center",
      size: 15,
      bold: true,
      tone: on ? color.sun : color.quiet,
    });
  },
  facts(v) {
    const s = stringOf(v);
    return [
      [t.string.state, s.on ? t.string.on(s.loops) : t.string.off],
      [t.string.wavelength, `${num((s.speed / s.f) * 100, 1)} cm`],
      [t.string.ratio, num(s.n)],
    ];
  },
  missions: missions(
    t.string.missions,
    (v) => stringOf(v).on && stringOf(v).loops === 3,
    (v) => stringOf(v).on && stringOf(v).loops === 5,
  ),
};

// ───────────── Khe Young ─────────────

const SCREEN = 20;
/** The screen is worked out once per change, this many points across. */
const STRIP = 1200;
const spacingOf = (v: Values) =>
  fringeSpacing(get(v, "wavelength"), get(v, "distance"), get(v, "a"));
const fringesOn = (v: Values) =>
  2 * Math.floor(SCREEN / 2 / spacingOf(v) + 1e-9) + 1;

const young: Lab = {
  title: t.young.title,
  lead: t.young.lead,
  ratio: 0.58,
  still: true,
  params: [
    {
      key: "wavelength",
      label: t.young.wavelength,
      unit: "nm",
      min: 400,
      max: 750,
      step: 5,
      initial: 550,
    },
    {
      key: "a",
      label: t.young.a,
      unit: "mm",
      min: 0.3,
      max: 2,
      step: 0.1,
      initial: 0.5,
    },
    {
      key: "distance",
      label: t.young.distance,
      unit: "m",
      min: 1,
      max: 3,
      step: 0.1,
      initial: 2,
    },
  ],
  prepare(v) {
    const [r, g, b] = lightColor(get(v, "wavelength"));
    const spacing = spacingOf(v);
    const strip = document.createElement("canvas");
    strip.width = STRIP;
    strip.height = 32;
    const s = strip.getContext("2d");
    if (!s) return strip;
    for (let x = 0; x < STRIP; x++) {
      const bright = fringe(((x + 0.5) / STRIP - 0.5) * SCREEN, spacing) ** 1.2;
      s.fillStyle = `rgb(${r} ${g} ${b} / ${bright})`;
      s.fillRect(x, 0, 1, 32);
      // The brightest middle looks nearly white, as real light does.
      s.fillStyle = `rgb(255 255 255 / ${0.45 * bright ** 4})`;
      s.fillRect(x, 0, 1, 32);
    }
    const fade = s.createLinearGradient(0, 0, 0, 32);
    fade.addColorStop(0, "rgb(0 0 0 / 0)");
    fade.addColorStop(0.3, "rgb(0 0 0 / 1)");
    fade.addColorStop(0.7, "rgb(0 0 0 / 1)");
    fade.addColorStop(1, "rgb(0 0 0 / 0)");
    s.globalCompositeOperation = "destination-in";
    s.fillStyle = fade;
    s.fillRect(0, 0, STRIP, 32);
    return strip;
  },
  draw(pen, v, _time, ready) {
    const { c, w, h, color } = pen;
    const spacing = spacingOf(v);
    const [r, g, b] = lightColor(get(v, "wavelength"));
    const light = `rgb(${r} ${g} ${b})`;
    const strip = ready as HTMLCanvasElement;
    const top = h * 0.37;
    const tall = h * 0.3;
    const mm = (x: number) => (x / w - 0.5) * SCREEN;

    // From above: light passes two slits and spreads to the screen. The
    // plate stands farther off for a larger D, the slits apart for a larger a.
    const plate = top - (top - 14) * (get(v, "distance") / 3);
    const apart = 7 + get(v, "a") * 12;
    c.globalCompositeOperation = "lighter";
    const beam = c.createLinearGradient(0, plate, 0, top);
    beam.addColorStop(0, `rgb(${r} ${g} ${b} / 0.38)`);
    beam.addColorStop(1, `rgb(${r} ${g} ${b} / 0.05)`);
    for (const s of [-1, 1]) {
      c.beginPath();
      c.moveTo(w / 2 + (s * apart) / 2, plate);
      c.lineTo(0, top);
      c.lineTo(w, top);
      c.closePath();
      c.fillStyle = beam;
      c.fill();
    }
    c.fillStyle = `rgb(${r} ${g} ${b} / 0.4)`;
    c.fillRect(w / 2 - apart / 2 - 5, 0, apart + 10, plate);
    c.globalCompositeOperation = "source-over";
    const reach = Math.min(110, w * 0.2);
    for (const [a, z] of [
      [w / 2 - reach, w / 2 - apart / 2 - 2],
      [w / 2 - apart / 2 + 2, w / 2 + apart / 2 - 2],
      [w / 2 + apart / 2 + 2, w / 2 + reach],
    ] as const)
      box(pen, a, plate - 2.5, z - a, 5, 2, color.quiet);
    label(pen, t.young.slits, w / 2 + reach + 10, Math.max(12, plate), {
      tone: color.text,
    });

    c.fillStyle = "black";
    c.fillRect(0, top, w, tall);
    c.imageSmoothingQuality = "high";
    c.drawImage(strip, 0, top, w, tall);
    // Light spills a little beyond the screen's edges.
    c.globalCompositeOperation = "lighter";
    c.globalAlpha = 0.3;
    c.drawImage(strip, 0, top - tall * 0.45, w, tall * 1.9);
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";

    const base = h - 24;
    const rise = base - (top + tall) - 10;
    const curve = Array.from({ length: Math.ceil(w) + 1 }, (_, x) => [
      x,
      base - rise * fringe(mm(x), spacing),
    ]) as [number, number][];
    under(pen, curve, base, light, 0.22);
    line(pen, curve, light, 2);
    label(pen, t.young.screen, 12, top - 10, { tone: color.text });
    const px = (spacing / SCREEN) * w;
    const y = top + tall / 2;
    for (const [tone, width] of [
      [color.stage, 6],
      [color.text, 2],
    ] as const) {
      line(
        pen,
        [
          [w / 2, y],
          [w / 2 + px, y],
        ],
        tone,
        width,
      );
      for (const x of [w / 2, w / 2 + px])
        line(
          pen,
          [
            [x, y - 7],
            [x, y + 7],
          ],
          tone,
          width,
        );
    }
    c.shadowColor = color.stage;
    c.shadowBlur = 8;
    label(pen, "i", w / 2 + px / 2, y - 16, {
      align: "center",
      size: 18,
      bold: true,
      tone: color.text,
    });
    c.shadowBlur = 0;
    for (let k = -3; k <= 3; k++)
      if (Math.abs(k * px) < w / 2 - 8 && px > 18)
        label(pen, String(Math.abs(k)), w / 2 + k * px, base + 13, {
          align: "center",
        });
  },
  facts: (v) => [
    [t.young.spacing, `${num(spacingOf(v))} mm`],
    [t.young.fourth, `${num(4 * spacingOf(v), 1)} mm`],
    [t.young.count, String(fringesOn(v))],
  ],
  missions: missions(
    t.young.missions,
    (v) => near(spacingOf(v), 2, 0.05),
    (v) => get(v, "wavelength") >= 640 && fringesOn(v) >= 21,
  ),
};

// ───────────── Phóng xạ ─────────────

const decay: Lab = {
  title: t.decay.title,
  lead: t.decay.lead,
  ratio: 0.62,
  duration: (v) => get(v, "halfLife") * 5,
  params: [
    {
      key: "halfLife",
      label: t.decay.halfLife,
      unit: "s",
      min: 1,
      max: 8,
      step: 0.5,
      initial: 3,
    },
    {
      key: "count",
      label: t.decay.count,
      unit: "",
      min: 100,
      max: 600,
      step: 50,
      initial: 300,
    },
  ],
  prepare: (v) => decayTimes(get(v, "count"), get(v, "count")),
  draw(pen, v, time, ready) {
    const { c, w, h, color } = pen;
    const times = ready as number[];
    const halfLife = get(v, "halfLife");
    const n = times.length;
    const now = time / halfLife;
    const field = w * 0.5;
    const columns = Math.ceil(Math.sqrt((n * field) / (h - 44)));
    const cell = (field - 24) / columns;
    let left = 0;
    const flashes: Point[] = [];
    times.forEach((at, i) => {
      const x = 16 + ((i % columns) + 0.5) * cell;
      const y = 16 + (Math.floor(i / columns) + 0.5) * cell;
      const since = (now - at) * halfLife;
      const r = cell * 0.4;
      if (since < 0) {
        left++;
        ball(pen, x, y, r, color.sun);
        return;
      }
      c.fillStyle = color.line;
      c.globalAlpha = 0.35;
      c.beginPath();
      c.arc(x, y, r * 0.6, 0, TAU);
      c.fill();
      if (since < 0.6) {
        c.globalAlpha = 1 - since / 0.6;
        c.strokeStyle = color.text;
        c.lineWidth = 1.5;
        c.beginPath();
        c.arc(x, y, r + since * 30, 0, TAU);
        c.stroke();
        if (since < 0.3) flashes.push([x, y]);
      }
      c.globalAlpha = 1;
    });
    // Rays over the neighbours, so drawn after them.
    for (const [x, y] of flashes) glow(pen, x, y, cell * 2.2, color.text, 0.8);

    // The law (dashed) and what really happened (solid), over 5 half-lives.
    const x0 = field + 26;
    const x1 = w - 14;
    const y0 = h - 34;
    const y1 = 24;
    const gx = (halves: number) => x0 + (halves / 5) * (x1 - x0);
    const gy = (share: number) => y0 - share * (y0 - y1);
    line(
      pen,
      [
        [x0, y1],
        [x0, y0],
        [x1, y0],
      ],
      color.line,
    );
    for (let i = 1; i <= 5; i++)
      label(pen, i === 1 ? "T" : `${i}T`, gx(i), y0 + 14, { align: "center" });
    line(
      pen,
      Array.from({ length: 61 }, (_, i) => [
        gx(i / 12),
        gy(leftAfter(i / 12, 1)),
      ]),
      color.quiet,
      1.5,
      [4, 5],
    );
    // Halved after every T.
    for (let i = 1; i <= 3; i++)
      line(
        pen,
        [
          [x0, gy(2 ** -i)],
          [gx(i), gy(2 ** -i)],
          [gx(i), y0],
        ],
        color.line,
        1,
        [2, 5],
      );
    const sorted = times.filter((x) => x <= now).sort((a, b) => a - b);
    const real = [
      [gx(0), gy(1)],
      ...sorted
        .filter((x) => x <= 5)
        .map((x, i) => [gx(x), gy(1 - (i + 1) / n)] as const),
      [gx(Math.min(5, now)), gy(left / n)],
    ] as Point[];
    under(pen, real, y0, color.sun, 0.14);
    line(pen, real, color.sun, 2.5);
    glow(pen, gx(Math.min(5, now)), gy(left / n), 22, color.sun);
    ball(pen, gx(Math.min(5, now)), gy(left / n), 6, color.sun);
    label(pen, `${t.decay.remaining}: ${left}/${n}`, x1, y1 - 2, {
      align: "right",
      size: 14,
      bold: true,
      tone: color.text,
    });
    label(pen, `${t.decay.elapsed}: ${num(time, 1)} s`, 16, h - 14);
  },
  facts(v) {
    const halfLife = get(v, "halfLife");
    return [
      [
        `${t.decay.after}, ${t.decay.law.toLowerCase()}`,
        num(get(v, "count") / 8, 1),
      ],
      [t.decay.constant, `${num(Math.LN2 / halfLife, 3)} s⁻¹`],
    ];
  },
  missions: missions(
    t.decay.missions,
    (v) => get(v, "count") === 400,
    (v) => Math.LN2 / get(v, "halfLife") > 0.3,
  ),
};

// ───────────── Va chạm ─────────────

const cartsOf = (v: Values) => {
  const [m1, v1, m2, v2, e] = ["m1", "v1", "m2", "v2", "e"].map((k) =>
    get(v, k),
  ) as [number, number, number, number, number];
  const meets = v1 > v2;
  const after: [number, number] = meets ? collide(m1, v1, m2, v2, e) : [v1, v2];
  const energy = (a: number, b: number) => 0.5 * (m1 * a * a + m2 * b * b);
  return {
    m1,
    v1,
    m2,
    v2,
    meets,
    after,
    // The gap closes in this time, wherever they start.
    hit: meets ? 1.5 : Number.POSITIVE_INFINITY,
    lost: energy(v1, v2) - energy(...after),
  };
};

const cart = (key: "m1" | "m2", initial: number): Param => ({
  key,
  label: t.collision[key],
  unit: "kg",
  min: 0.5,
  max: 5,
  step: 0.5,
  initial,
});

const collision: Lab = {
  title: t.collision.title,
  lead: t.collision.lead,
  ratio: 0.56,
  duration: () => 3,
  params: [
    cart("m1", 2),
    {
      key: "v1",
      label: t.collision.v1,
      unit: "m/s",
      min: -2,
      max: 4,
      step: 0.5,
      initial: 3,
    },
    cart("m2", 1),
    {
      key: "v2",
      label: t.collision.v2,
      unit: "m/s",
      min: -4,
      max: 2,
      step: 0.5,
      initial: -1,
    },
    {
      key: "e",
      label: t.collision.e,
      unit: "",
      min: 0,
      max: 1,
      step: 0.1,
      initial: 1,
    },
  ],
  draw(pen, v, time) {
    const { w, h, color, c } = pen;
    const s = cartsOf(v);
    const floor = h * 0.58;
    const scale = w / 20;
    // On a phone the heaviest cart still leaves room for its speed.
    const wide = Math.max(1, w / 520);
    const unit = Math.min(wide, (floor - 46) / 61);
    const size = (m: number) => (30 + m * 9) * unit;
    const [w1, w2] = [size(s.m1), size(s.m2)];
    const early = Math.min(time, s.hit);
    const late = Math.max(0, time - s.hit);
    // Measured from the meeting point: the front of cart 1, the back of 2.
    const from = s.meets ? s.hit : 0;
    const gap = s.meets ? 0 : w * 0.12;
    const x1 =
      w / 2 - gap + (s.v1 * (early - from) + s.after[0] * late) * scale;
    const x2 =
      w / 2 + gap + (s.v2 * (early - from) + s.after[1] * late) * scale;
    ground(pen, 0, w, floor + 9, 14);
    // Air blown out of the rail carries the carts.
    c.fillStyle = color.main;
    for (let x = 12; x < w; x += 22) {
      const under1 = x > x1 - w1 && x < x1;
      const under2 = x > x2 && x < x2 + w2;
      c.globalAlpha = under1 || under2 ? 0.9 : 0.25;
      c.fillRect(x - 1, floor + 5, 2, 4);
    }
    c.globalAlpha = 1;
    const draw = (
      x: number,
      width: number,
      m: number,
      speed: number,
      tone: string,
      name: string,
    ) => {
      const tall = (26 + m * 7) * unit;
      const middle = x + width / 2;
      glow(pen, middle, floor - tall / 2, width * 0.95, tone, 0.4);
      shadow(pen, middle, floor + 9, width * 0.8);
      block(pen, x, floor - tall, width, tall + 3, 8, tone);
      label(pen, name, middle, floor - tall / 2 + 1, {
        align: "center",
        size: 16 * Math.min(1.4, wide),
        bold: true,
        tone: color.stage,
      });
      arrow(pen, middle, floor - tall - 14, speed * 15 * wide, 0, color.text);
      label(pen, `${num(speed, 1)} m/s`, middle, floor - tall - 32, {
        align: "center",
        size: 13,
        tone: color.text,
      });
    };
    const [a, b] = late > 0 ? s.after : [s.v1, s.v2];
    draw(x1 - w1, w1, s.m1, a, color.main, "1");
    draw(x2, w2, s.m2, b, color.sun, "2");
    if (late > 0 && late < 0.4) {
      const y = floor - 20 * unit;
      const fade = 1 - late / 0.4;
      glow(pen, w / 2, y, 70 * wide, color.text, fade);
      c.globalAlpha = fade;
      for (let i = 0; i < 10; i++) {
        const turn = (i / 10) * TAU + 0.3;
        const near = (12 + late * 90) * wide;
        const far = near + 12 * fade * wide;
        line(
          pen,
          [
            [w / 2 + near * Math.cos(turn), y + near * Math.sin(turn)],
            [w / 2 + far * Math.cos(turn), y + far * Math.sin(turn)],
          ],
          color.text,
          2.5,
        );
      }
      c.globalAlpha = 1;
    }

    // The two momenta end to end. They change; where they end does not.
    const p = [s.m1 * a, s.m2 * b] as const;
    const total = p[0] + p[1];
    const most = Math.max(
      1,
      Math.abs(s.m1 * s.v1) + Math.abs(s.m2 * s.v2),
      Math.abs(s.m1 * s.after[0]) + Math.abs(s.m2 * s.after[1]),
    );
    const long = (w / 2 - 24) / most;
    const room = h - floor;
    const zero = w / 2;
    const bar = (start: number, value: number, y: number, tone: string) => {
      const length = Math.abs(value) * long;
      if (length < 1) return;
      const x = zero + Math.min(start, start + value) * long;
      block(pen, x, y - 4, length, 8, Math.min(4, length / 2), tone);
    };
    const y1 = floor + room * 0.4;
    const y2 = floor + room * 0.58;
    bar(0, p[0], y1 - 5, color.main);
    bar(p[0], p[1], y1 + 5, color.sun);
    bar(0, total, y2 + 4, color.text);
    line(
      pen,
      [
        [zero, y1 - 14],
        [zero, y2 + 12],
      ],
      color.quiet,
      1,
    );
    line(
      pen,
      [
        [zero + total * long, y1 - 14],
        [zero + total * long, y2 + 12],
      ],
      color.quiet,
      1,
      [2, 4],
    );
    label(
      pen,
      `${t.collision.total}: ${num(total, 1)} kg·m/s`,
      zero,
      floor + room * 0.85,
      { align: "center", size: 13, tone: color.text },
    );
  },
  facts(v) {
    const s = cartsOf(v);
    if (!s.meets) return [[t.collision.never, ""]];
    const p = (a: number, b: number) => `${num(s.m1 * a + s.m2 * b, 1)} kg·m/s`;
    return [
      [t.collision.before, p(s.v1, s.v2)],
      [t.collision.after, p(...s.after)],
      [t.collision.speeds, `${num(s.after[0])}; ${num(s.after[1])} m/s`],
      [t.collision.lost, `${num(s.lost)} J`],
    ];
  },
  missions: missions(
    t.collision.missions,
    (v) => cartsOf(v).meets && near(cartsOf(v).after[0], 0, 0.001),
    (v) => cartsOf(v).meets && cartsOf(v).after.every((x) => near(x, 0, 0.001)),
  ),
};

// ───────────── Rơi tự do ─────────────

const fall: Lab = {
  title: t.fall.title,
  lead: t.fall.lead,
  ratio: 0.66,
  duration: (v) => fallTime(get(v, "h"), get(v, "g")) + 0.3,
  params: [
    {
      key: "h",
      label: t.fall.h,
      unit: "m",
      min: 5,
      max: 100,
      step: 1,
      initial: 20,
    },
    {
      key: "g",
      label: t.fall.g,
      unit: "m/s²",
      min: 1.6,
      max: 12,
      step: 0.1,
      initial: 9.8,
      hint: t.fall.places,
    },
  ],
  draw(pen, v, time) {
    const { c, w, h, color } = pen;
    const height = get(v, "h");
    const g = get(v, "g");
    const total = fallTime(height, g);
    const now = Math.min(time, total);
    const top = 26;
    const ground0 = h - 24;
    const scale = (ground0 - top) / height;
    const y = (s: number) => top + 0.5 * g * s * s * scale;
    const x = w * 0.3;
    ground(pen, 0, w, ground0, h - ground0);
    // A ruler with about five marks.
    const step = [1, 2, 5, 10, 20, 25].find((s) => height / s <= 6) ?? 25;
    line(
      pen,
      [
        [50, top],
        [50, ground0],
      ],
      color.line,
      1.5,
    );
    for (let m = 0; m <= height; m += step) {
      const at = top + m * scale;
      line(
        pen,
        [
          [43, at],
          [50, at],
        ],
        color.line,
        1.5,
      );
      label(pen, `${m} m`, 38, Math.min(at, ground0 - 9), { align: "right" });
    }
    // The strobe: every half second, or slower for a long fall.
    const flash = total > 6 ? 1 : 0.5;
    const size = Math.max(11, w * 0.02);
    let before = 0;
    c.globalAlpha = 0.35;
    ball(pen, x, top, size * 0.85, color.sun);
    for (let s = flash; s <= now + 1e-9; s += flash) {
      const fallen = 0.5 * g * s * s;
      const y0 = top + before * scale;
      const y1 = top + fallen * scale;
      // Each picture lights up as it is taken.
      const fresh = Math.max(0, 1 - (now - s) / 0.35);
      c.globalAlpha = 1;
      if (fresh && now < total) glow(pen, x, y1, size * 4, color.text, fresh);
      c.globalAlpha = 0.6;
      ball(pen, x, y1, size * 0.85, color.sun);
      c.globalAlpha = 1;
      if (y1 - y0 > 15) {
        const bx = x + size + 8;
        line(
          pen,
          [
            [bx, y0 + 2],
            [bx + 5, y0 + 2],
            [bx + 5, y1 - 2],
            [bx, y1 - 2],
          ],
          color.line,
          1.2,
        );
        label(pen, `+${num(fallen - before, 1)} m`, bx + 12, (y0 + y1) / 2, {
          tone: color.text,
        });
      }
      before = fallen;
    }
    c.globalAlpha = 1;
    // It hits the ground: a flat ring of dust, wider the faster it came.
    const landed = time - total;
    if (landed > 0) {
      const fade = Math.max(0, 1 - landed / 0.3);
      c.globalAlpha = fade;
      c.strokeStyle = color.text;
      c.lineWidth = 2;
      c.beginPath();
      const wideRing = size + landed * (120 + 8 * g * total);
      c.ellipse(x, ground0, wideRing, wideRing * 0.18, 0, 0, TAU);
      c.stroke();
      c.globalAlpha = 1;
    }
    const at = y(now);
    const tail = Math.min(at - top, g * now * scale * 0.18);
    if (tail > 4 && landed <= 0)
      trail(
        pen,
        Array.from(
          { length: 17 },
          (_, i): Point => [x, at - tail * (1 - i / 16)],
        ),
        color.sun,
        size * 0.9,
      );
    shadow(pen, x, ground0 + 3, size * (3 - (1.8 * now) / total), now / total);
    glow(pen, x, at, size * 3.2, color.sun, 0.8);
    ball(pen, x, at, size, color.sun);
    arrow(
      pen,
      x - size - 13,
      at,
      0,
      Math.min(g * now * 1.6, ground0 - at),
      color.main,
    );

    // v = gt: a straight line, steeper where g is larger.
    const right = w - 16;
    label(pen, `t = ${num(now)} s`, right, top + 2, {
      align: "right",
      size: 17,
      bold: true,
      tone: color.text,
    });
    label(pen, `v = ${num(g * now, 1)} m/s`, right, top + 26, {
      align: "right",
      size: 17,
      bold: true,
      tone: color.main,
    });
    const x0 = w * 0.62;
    const high = top + 58;
    const low = ground0 - 20;
    const vMax = Math.max(g * total, 12);
    const spot = (s: number): Point => [
      x0 + (s / total) * (right - x0),
      low - ((g * s) / vMax) * (low - high),
    ];
    line(
      pen,
      [
        [x0, high - 8],
        [x0, low],
        [right, low],
      ],
      color.line,
      1.5,
    );
    label(pen, "v", x0 - 8, high - 4, { align: "right", size: 13 });
    label(pen, "t", right, low + 11, { align: "right", size: 13 });
    line(pen, [spot(0), spot(total)], color.quiet, 1, [2, 6]);
    if (now > 0) {
      under(pen, [spot(0), spot(now)], low, color.main, 0.18);
      line(pen, [spot(0), spot(now)], color.main, 3);
    }
    glow(pen, ...spot(now), 20, color.main);
    ball(pen, ...spot(now), 6, color.main);
  },
  facts(v) {
    const height = get(v, "h");
    const g = get(v, "g");
    const total = fallTime(height, g);
    const last = total > 1 ? height - 0.5 * g * (total - 1) ** 2 : height;
    return [
      [t.fall.time, `${num(total)} s`],
      [t.fall.speed, `${num(fallSpeed(height, g), 1)} m/s`],
      [t.fall.last, `${num(last, 1)} m`],
    ];
  },
  missions: missions(
    t.fall.missions,
    (v) => near(fallTime(get(v, "h"), get(v, "g")), 3, 0.05),
    (v) => get(v, "g") < 5 && fallSpeed(get(v, "h"), get(v, "g")) > 25,
  ),
};

// ───────────── Khí lí tưởng ─────────────

/** The cylinder in units: 1 across per litre, 4.4 high. */
const TUBE = 4.4;
const MOLECULES = 80;
/** `x` is a share of the volume, so the gas always fills its cylinder. */
type Molecule = { x: number; y: number; vx: number; vy: number };
type Gas = {
  molecules: Molecule[];
  /** Places on the walls just hit, and how long ago. */
  hits: { x: number; y: number; age: number }[];
  path: { v: number; p: number }[];
};
const gasOf = (v: Values) => {
  const kelvin = get(v, "t");
  const litres = get(v, "v");
  const n = get(v, "n");
  return { kelvin, litres, n, p: gasPressure(n, kelvin, litres) };
};

const gasPlace = ({ w, h }: Size) => ({
  unit: Math.min((w * 0.54) / 10, (h - 78) / TUBE),
  x0: 18,
  y0: 30,
});

const gas: Lab = {
  title: t.gas.title,
  lead: t.gas.lead,
  ratio: 0.58,
  params: [
    {
      key: "t",
      label: t.gas.t,
      unit: "K",
      min: 200,
      max: 600,
      step: 10,
      initial: 300,
    },
    {
      key: "v",
      label: t.gas.v,
      unit: "lít",
      min: 2,
      max: 10,
      step: 0.5,
      initial: 5,
    },
    {
      key: "n",
      label: t.gas.n,
      unit: "mol",
      min: 0.1,
      max: 0.4,
      step: 0.05,
      initial: 0.2,
    },
  ],
  world: (): Gas => ({
    // Spread by the golden ratio: even, without looking like a grid.
    molecules: Array.from({ length: MOLECULES }, (_, i) => {
      const angle = i * 2.399963;
      const speed = 2.4 + 1.6 * ((i * 0.754877) % 1);
      return {
        x: 0.03 + 0.94 * ((i * 0.618034) % 1),
        y: 0.2 + (TUBE - 0.4) * ((i * 0.381966 * 1.7) % 1),
        vx: speed * Math.cos(angle),
        vy: speed * Math.sin(angle),
      };
    }),
    hits: [],
    path: [],
  }),
  step(world, v, seconds) {
    const { molecules, hits, path } = world as Gas;
    const { kelvin, litres, n, p } = gasOf(v);
    const pace = Math.sqrt(kelvin / 300) * seconds;
    for (const h of hits) h.age += seconds;
    while (hits[0] && hits[0].age > 0.4) hits.shift();
    molecules.forEach((m, i) => {
      m.x += (m.vx * pace) / litres;
      m.y += m.vy * pace;
      const hit = m.x < 0 || m.x > 1 || m.y < 0 || m.y > TUBE;
      if (!hit) return;
      if (m.x < 0) m.vx = Math.abs(m.vx);
      if (m.x > 1) m.vx = -Math.abs(m.vx);
      if (m.y < 0) m.vy = Math.abs(m.vy);
      if (m.y > TUBE) m.vy = -Math.abs(m.vy);
      m.x = Math.min(1, Math.max(0, m.x));
      m.y = Math.min(TUBE, Math.max(0, m.y));
      if (i < n * 200) hits.push({ x: m.x, y: m.y, age: 0 });
    });
    const last = path.at(-1);
    if (last?.p !== p || last.v !== litres) path.push({ v: litres, p });
    if (path.length > 200) path.shift();
  },
  grab: {
    hint: t.gas.grab,
    holds(size, v, _time, _ready, [x, y]) {
      const { unit, x0, y0 } = gasPlace(size);
      const piston = x0 + get(v, "v") * unit + 6;
      return (
        Math.abs(x - piston) < 26 && y > y0 - 14 && y < y0 + TUBE * unit + 14
      );
    },
    pull(size, v, [x]) {
      const { unit, x0 } = gasPlace(size);
      return moved(gas, v, "v", (x - 6 - x0) / unit);
    },
  },
  draw(pen, v, _time, ready) {
    const { c, w, h, color } = pen;
    const { molecules, hits, path } = ready as Gas;
    const { kelvin, litres, n, p } = gasOf(v);
    const { unit, x0, y0 } = gasPlace(pen);
    const tall = TUBE * unit;
    const inside = litres * unit;

    // The hotter the gas, the warmer its light.
    const hot = (kelvin - 200) / 400;
    c.globalAlpha = 0.12 + 0.1 * (1 - hot);
    box(pen, x0, y0, inside, tall, 0, color.main);
    c.globalAlpha = 0.34 * hot;
    box(pen, x0, y0, inside, tall, 0, color.danger);
    c.globalAlpha = 1;
    const count = Math.round(n * 200);
    const pace = Math.sqrt(kelvin / 300);
    // A streak behind each molecule, as long as it is fast.
    c.beginPath();
    for (let i = 0; i < count; i++) {
      const m = molecules[i];
      if (!m) break;
      const x = m.x * litres;
      c.moveTo(x0 + x * unit, y0 + m.y * unit);
      c.lineTo(
        x0 + Math.min(litres, Math.max(0, x - m.vx * pace * 0.13)) * unit,
        y0 + Math.min(TUBE, Math.max(0, m.y - m.vy * pace * 0.13)) * unit,
      );
    }
    c.strokeStyle = color.sun;
    c.lineWidth = Math.max(1.5, unit * 0.09);
    c.lineCap = "round";
    c.globalAlpha = 0.35;
    c.stroke();
    c.globalAlpha = 1;
    const r = Math.max(3, unit * 0.15);
    for (let i = 0; i < count; i++) {
      const m = molecules[i];
      if (!m) break;
      ball(pen, x0 + m.x * inside, y0 + m.y * unit, r, color.sun);
    }
    for (const s of hits)
      glow(
        pen,
        x0 + s.x * inside,
        y0 + s.y * unit,
        10 + s.age * 30,
        color.text,
        1 - s.age / 0.4,
      );
    // The cylinder, open on the right, and its piston.
    const mouth = x0 + 10 * unit + 6;
    for (const y of [y0 - 6, y0 + tall])
      block(pen, x0 - 6, y, mouth - x0 + 6, 6, 3, color.line);
    block(pen, x0 - 6, y0 - 6, 6, tall + 12, 3, color.line);
    block(
      pen,
      x0 + inside + 8,
      y0 + tall / 2 - 4,
      mouth + 8 - (x0 + inside + 8),
      8,
      4,
      color.quiet,
    );
    block(pen, x0 + inside, y0 + 1, 12, tall - 2, 3, color.quiet);
    for (const dy of [-8, 0, 8])
      line(
        pen,
        [
          [x0 + inside + 4, y0 + tall / 2 + dy],
          [x0 + inside + 8, y0 + tall / 2 + dy],
        ],
        color.stage,
        1.5,
      );
    const most = [250, 500, 1000].find((x) => p <= x * 0.96) ?? 1100;

    // A gauge under the cylinder: its needle turns with the pressure.
    const room = h - (y0 + tall + 6);
    const dial = Math.min(room * 0.52, 74);
    const gx = x0 + dial + 8;
    const gy = y0 + tall + 6 + room * 0.56;
    const around = (share: number, r: number): Point => {
      const turn = Math.PI * (0.8 + 1.4 * share);
      return [gx + r * Math.cos(turn), gy + r * Math.sin(turn)];
    };
    const sweep = (to: number, r: number) =>
      Array.from({ length: 41 }, (_, i) => around((i / 40) * to, r));
    c.beginPath();
    c.arc(gx, gy, dial * 0.98, 0, TAU);
    c.fillStyle = "rgb(0 0 0 / 0.25)";
    c.fill();
    line(pen, sweep(1, dial * 0.8), color.line, dial * 0.1);
    line(pen, sweep(p / most, dial * 0.8), color.sun, dial * 0.1);
    for (let i = 0; i <= 10; i++)
      line(
        pen,
        [
          around(i / 10, dial * 0.62),
          around(i / 10, dial * (i % 5 ? 0.55 : 0.48)),
        ],
        color.quiet,
        1,
      );
    glow(pen, ...around(p / most, dial * 0.8), dial * 0.4, color.sun);
    line(pen, [[gx, gy], around(p / most, dial * 0.66)], color.text, 2.5);
    ball(pen, gx, gy, Math.max(3.5, dial * 0.08), color.quiet);
    label(pen, `p = ${num(p, 0)} kPa`, gx + dial + 14, gy, {
      size: Math.min(26, Math.max(17, w * 0.036)),
      bold: true,
      tone: color.text,
    });

    // p–V: the isotherm of this temperature, and the way it came.
    const left = x0 + 10 * unit + 46;
    const right = w - 14;
    const top = 30;
    const bottom = h - 34;
    const at = (vol: number, pressure: number) =>
      [
        left + (vol / 10.5) * (right - left),
        bottom - Math.min(1, pressure / most) * (bottom - top),
      ] as const;
    line(
      pen,
      [
        [left, top - 6],
        [left, bottom],
        [right, bottom],
      ],
      color.line,
    );
    label(pen, "p", left - 6, top - 2, { align: "right", size: 13 });
    label(pen, "V", right, bottom + 15, { align: "right", size: 13 });
    const curve = Array.from({ length: 60 }, (_, i) => 1.2 + i * 0.155)
      .map((vol) => [vol, gasPressure(n, kelvin, vol)] as const)
      .filter(([, y]) => y <= most);
    const isotherm = curve.map(([a, b]) => at(a, b));
    under(pen, isotherm, bottom, color.main, 0.12);
    line(pen, isotherm, color.main, 2, [4, 5]);
    line(
      pen,
      path.map((s) => at(s.v, s.p)),
      color.sun,
      2.5,
    );
    // The present state, read off on both axes.
    const [sx, sy] = at(litres, p);
    line(
      pen,
      [
        [left, sy],
        [sx, sy],
        [sx, bottom],
      ],
      color.line,
      1,
      [2, 5],
    );
    glow(pen, sx, sy, 24, color.sun);
    ball(pen, sx, sy, 7, color.sun);
  },
  facts(v) {
    const g = gasOf(v);
    return [
      [t.gas.pressure, `${num(g.p, 1)} kPa`],
      [t.gas.constant, `${num((g.p * g.litres) / g.kelvin)} J/K`],
      [t.gas.celsius, `${num(g.kelvin - 273, 0)} °C`],
      [t.gas.energy, `${num(molecularEnergy(g.kelvin))}·10⁻²¹ J`],
    ];
  },
  missions: missions(
    t.gas.missions,
    (v) => {
      const g = gasOf(v);
      return g.kelvin === 300 && near(g.n, 0.2, 0.001) && near(g.p, 200, 2);
    },
    (v) => {
      const g = gasOf(v);
      return g.kelvin === 600 && near(g.n, 0.2, 0.001) && near(g.p, 100, 2);
    },
  ),
};

// ───────────── Sự chuyển thể ─────────────

/** The whole run, from ice to steam, in this many real seconds. */
const BOIL_SHOW = 24;
const heatingOf = (v: Values) => heatWater(get(v, "m"), get(v, "power"));

const phase: Lab = {
  title: t.phase.title,
  lead: t.phase.lead,
  ratio: 0.62,
  duration: (v) => heatingOf(v).gone,
  pace: (v) => heatingOf(v).gone / BOIL_SHOW,
  params: [
    {
      key: "m",
      label: t.phase.m,
      unit: "kg",
      min: 0.1,
      max: 1,
      step: 0.1,
      initial: 0.5,
    },
    {
      key: "power",
      label: t.phase.power,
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
        ? t.phase.vapour
        : now.celsius >= 100
          ? t.phase.boilingNow
          : now.melt >= 1
            ? t.phase.liquid
            : now.melt > 0
              ? t.phase.melting
              : t.phase.solid;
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
    label(pen, t.phase.time(time), right, low + 16, { align: "right" });
  },
  facts(v) {
    const x = heatingOf(v);
    return [
      [t.phase.melted, t.phase.time(x.melted)],
      [t.phase.boiling, t.phase.time(x.boiling)],
      [t.phase.gone, t.phase.time(x.gone)],
      [t.phase.heat, `${num(x.heat / 1e6)} MJ`],
    ];
  },
  missions: missions(
    t.phase.missions,
    (v) => near(heatingOf(v).melted, 180, 5),
    (v) => get(v, "m") === 1 && heatingOf(v).gone < 1200,
  ),
};

export const LABS: Record<LabId, Lab> = {
  spring,
  pendulum,
  ripple,
  string,
  young,
  decay,
  collision,
  fall,
  gas,
  phase,
};
