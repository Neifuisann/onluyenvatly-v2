import { springCopy as t } from "../copy/spring";
import { shm, springPeriod, TAU } from "../domain/physics";
import {
  close,
  get,
  type Lab,
  missions,
  moved,
  near,
  num,
  type Size,
  sideOf,
  type Values,
} from "../kit";
import {
  arrow,
  ball,
  block,
  box,
  glow,
  ground,
  label,
  line,
  shadow,
  trail,
  under,
} from "../pen";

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
  title: t.title,
  lead: t.lead,
  ratio: 0.58,
  params: [
    {
      key: "m",
      label: t.m,
      unit: "kg",
      min: 0.1,
      max: 2,
      step: 0.05,
      initial: 0.4,
    },
    {
      key: "k",
      label: t.k,
      unit: "N/m",
      min: 10,
      max: 100,
      step: 5,
      initial: 40,
    },
    {
      key: "a",
      label: t.a,
      unit: "cm",
      min: 2,
      max: 12,
      step: 1,
      initial: 8,
    },
  ],
  grab: {
    hint: t.grab,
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
      [t.period, `${num(s.period)} s`],
      [t.omega, `${num(TAU / s.period, 1)} rad/s`],
      [t.speed, `${num((s.a * TAU) / s.period)} m/s`],
      [t.energy, `${num(s.energy, 3)} J`],
    ];
  },
  missions: missions(
    t.missions,
    (v) => near(springOf(v).period, 1, 0.02),
    (v) => near(springOf(v).energy, 0.5, 0.0005),
  ),
};

export default spring;
