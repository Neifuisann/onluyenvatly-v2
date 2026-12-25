import { inductionCopy as t } from "../copy/induction";
import {
  COIL,
  emfAt,
  type Facing,
  fluxAt,
  MAGNET,
  magnetAt,
  peakEmf,
  SWING,
} from "../domain/induction";
import { TAU } from "../domain/physics";
import {
  get,
  type Lab,
  missions,
  near,
  num,
  type Point,
  type Size,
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
  type Pen,
  shadow,
  under,
  vector,
} from "../pen";

/** The stage is this many cm across. */
const WIDE = 36;
/** The graphs show the latest seconds. */
const SPAN = 4;
const TURNS = 8;

type Sample = { t: number; flux: number; e: number };
type Bench = {
  clock: number;
  phase: number;
  z: number;
  /** cm/s, to the right. */
  v: number;
  /** Where a hand holds the magnet, cm; null while it moves by itself. */
  hand: number | null;
  /** How far from its middle the hand took it, cm. */
  grip: number;
  trace: Sample[];
};

const of = (v: Values) => {
  const turns = get(v, "n");
  const f = get(v, "f");
  const facing: Facing = get(v, "pole") === 1 ? -1 : 1;
  return { turns, f, facing };
};
/** NΦ in mWb and e in V. */
const measure = (v: Values, z: number, speed: number) => {
  const { turns, facing } = of(v);
  return {
    flux: turns * fluxAt(z, facing) * 1000,
    e: emfAt(turns, z, speed, facing),
  };
};

/** What the graphs would show had it been moving by itself all along. */
const history = (v: Values, bench: Bench): Sample[] => {
  const { f } = of(v);
  return Array.from({ length: 241 }, (_, i) => {
    const ago = SPAN * (1 - i / 240);
    const m = magnetAt(bench.phase - TAU * f * ago, f);
    return { t: bench.clock - ago, ...measure(v, m.z, m.v) };
  });
};

const place = ({ w, h }: Size) => {
  const cm = w / WIDE;
  return { cm, y: h * 0.31, x: (z: number) => w / 2 + z * cm };
};

/** The magnet: red north, teal south. */
function magnet(pen: Pen, x: number, y: number, facing: Facing) {
  const { color, w } = pen;
  const cm = w / WIDE;
  const half = (MAGNET.length / 2) * cm;
  const tall = 1.05 * cm * 2;
  const [left, right] =
    facing === 1 ? [color.main, color.danger] : [color.danger, color.main];
  glow(pen, x - half, y, tall * 1.4, left, 0.45);
  glow(pen, x + half, y, tall * 1.4, right, 0.45);
  block(pen, x - half, y - tall / 2, half + 1, tall, 3, left);
  block(pen, x, y - tall / 2, half, tall, 3, right);
  for (const s of [-1, 1])
    label(pen, s === facing ? "N" : "S", x + s * half * 0.6, y + 1, {
      align: "center",
      bold: true,
      size: Math.max(12, cm * 1.25),
      tone: color.stage,
    });
}

const induction: Lab = {
  title: t.title,
  lead: t.lead,
  ratio: 0.76,
  params: [
    {
      key: "n",
      label: t.turns,
      unit: "vòng",
      min: 100,
      max: 1000,
      step: 50,
      initial: 400,
    },
    {
      key: "f",
      label: t.f,
      unit: "Hz",
      min: 0.2,
      max: 2,
      step: 0.1,
      initial: 0.5,
    },
    {
      key: "pole",
      label: t.pole,
      unit: "",
      min: 0,
      max: 1,
      step: 1,
      initial: 0,
      options: [t.north, t.south],
    },
  ],
  world: (): Bench => ({
    clock: 0,
    phase: 1.15,
    ...magnetAt(1.15, 0),
    hand: null,
    grip: 0,
    trace: [],
  }),
  step(world, v, seconds) {
    const bench = world as Bench;
    const { f } = of(v);
    if (!bench.trace.length) bench.trace = history(v, bench);
    if (seconds <= 0) return;
    bench.clock += seconds;
    if (bench.hand === null) {
      bench.phase = (bench.phase + TAU * f * seconds) % TAU;
      Object.assign(bench, magnetAt(bench.phase, f));
    } else {
      // Close behind the finger, without its jitter.
      const before = bench.z;
      bench.z += (bench.hand - before) * (1 - Math.exp(-22 * seconds));
      bench.v = (bench.z - before) / seconds;
    }
    bench.trace.push({ t: bench.clock, ...measure(v, bench.z, bench.v) });
    while (
      (bench.trace[1]?.t ?? 0) < bench.clock - SPAN &&
      bench.trace.length > 2
    )
      bench.trace.shift();
  },
  grab: {
    hint: t.grab,
    live: true,
    holds(size, _v, _time, ready, [x, y]) {
      const p = place(size);
      const half = (MAGNET.length / 2) * p.cm;
      return (
        Math.abs(x - p.x((ready as Bench).z)) < half + 10 &&
        Math.abs(y - p.y) < Math.max(24, 2 * p.cm)
      );
    },
    pull(size, v, [x], _part, world) {
      if (world) {
        const bench = world as Bench;
        const z = (x - size.w / 2) / place(size).cm;
        if (bench.hand === null) bench.grip = z - bench.z;
        bench.hand = Math.min(SWING, Math.max(-SWING, z - bench.grip));
      }
      return v;
    },
    drop(world) {
      const bench = world as Bench;
      bench.hand = null;
      // It goes on from where it was left, to the right first.
      bench.phase = Math.acos(Math.min(1, Math.max(-1, -bench.z / SWING)));
      bench.v = 0;
    },
  },
  draw(pen, v, _time, ready) {
    const { c, w, h, color } = pen;
    const bench = ready as Bench;
    const { turns, facing, f } = of(v);
    const { cm, x, y } = place(pen);
    const big = w > 480;
    // Before its first step it is about to move as the sliders say.
    const speed = bench.trace.length ? bench.v : magnetAt(bench.phase, f).v;
    const { flux, e } = measure(v, bench.z, speed);
    const most = [0.5, 1, 2, 4].find((s) => peakEmf(turns, f) <= s * 0.97) ?? 4;
    const share = Math.max(-1, Math.min(1, e / most));
    const live = Math.min(1, Math.abs(e) / (0.12 * most));

    const half = (COIL.length / 2) * cm;
    const tall = COIL.radius * cm * 1.25;
    line(
      pen,
      [
        [x(-17), y],
        [x(17), y],
      ],
      color.line,
      1,
      [3, 7],
    );

    // The galvanometer over the coil, wired to its two ends.
    const pivot = y - tall - (big ? 20 : 12);
    const dial = pivot - (big ? 12 : 6);
    for (const s of [-1, 1])
      line(
        pen,
        [
          [x(0) + s * half, y - tall],
          [x(0) + s * half, pivot],
          [x(0) + s * dial * 0.25, pivot],
        ],
        color.sun,
        big ? 2.5 : 1.8,
      );
    c.beginPath();
    c.arc(x(0), pivot, dial, Math.PI, TAU);
    c.closePath();
    c.fillStyle = "rgb(0 0 0 / 0.4)";
    c.fill();
    c.strokeStyle = color.quiet;
    c.lineWidth = 1.5;
    c.stroke();
    const around = (turn: number, r: number): Point => [
      x(0) + r * Math.sin(turn),
      pivot - r * Math.cos(turn),
    ];
    for (let i = -5; i <= 5; i++)
      line(
        pen,
        [
          around((i / 5) * 1.15, dial * 0.9),
          around((i / 5) * 1.15, dial * (i ? 0.8 : 0.72)),
        ],
        color.quiet,
        1.2,
      );
    label(pen, "−", x(0) - dial * 0.62, pivot - dial * 0.16, {
      align: "center",
      bold: true,
      tone: color.text,
    });
    label(pen, "+", x(0) + dial * 0.62, pivot - dial * 0.16, {
      align: "center",
      bold: true,
      tone: color.text,
    });
    const tip = around(share * 1.15, dial * 0.78);
    glow(pen, ...tip, dial * 0.35, color.sun, live);
    line(pen, [[x(0), pivot], tip], color.sun, big ? 3 : 2);
    ball(pen, x(0), pivot, big ? 6 : 4, color.text);

    // Each turn: its far half, the magnet, its near half.
    const at = (i: number) => x(0) - half + ((i + 0.5) / TURNS) * 2 * half;
    const loop = cm * 0.42;
    const thick = big ? 4 : 2.6;
    const winding = (nearSide: boolean) => {
      c.strokeStyle = color.sun;
      c.lineWidth = thick;
      c.lineCap = "round";
      c.globalAlpha = nearSide ? 1 : 0.4;
      c.beginPath();
      for (let i = 0; i < TURNS; i++) {
        c.moveTo(at(i), nearSide ? y - tall : y + tall);
        c.ellipse(
          at(i),
          y,
          loop,
          tall,
          0,
          nearSide ? -Math.PI / 2 : Math.PI / 2,
          nearSide ? Math.PI / 2 : (3 * Math.PI) / 2,
        );
      }
      c.stroke();
      c.globalAlpha = 1;
    };
    winding(false);
    shadow(pen, x(bench.z), y + tall + 4, MAGNET.length * cm * 0.55, 0.8);
    magnet(pen, x(bench.z), y, facing);
    winding(true);

    // Seen from the front, a current whose own field points right (e > 0)
    // runs down the near side of every turn: the right-hand rule.
    if (live > 0.05) {
      const way = Math.sign(e);
      c.globalAlpha = live;
      const a = big ? 7 : 4.5;
      for (let i = 0; i < TURNS; i += 2) {
        const px = at(i) + loop;
        c.beginPath();
        c.moveTo(px, y + way * a);
        c.lineTo(px - a, y - way * a);
        c.lineTo(px + a, y - way * a);
        c.fillStyle = color.text;
        c.fill();
      }
      // The coil is a magnet too: north where its field comes out.
      for (const s of [-1, 1])
        label(
          pen,
          s === way ? "N" : "S",
          x(0) + s * (half + (big ? 18 : 11)),
          y - tall - 1,
          {
            align: "center",
            bold: true,
            size: big ? 20 : 14,
            tone: s === way ? color.danger : color.main,
          },
        );
      c.globalAlpha = 1;
    }

    // The magnet's field through the coil, and the one the coil answers with.
    const row = big ? 22 : 13;
    const low = y + tall + (big ? 22 : 12);
    const fluxMost = turns * fluxAt(0, 1) * 1000;
    const long = w * 0.13;
    const pair = (
      at0: number,
      part: number,
      name: string,
      side: 1 | -1,
      tone: string,
    ) => {
      const dx = part * long;
      if (Math.abs(dx) < 4) return;
      arrow(pen, x(0) - dx / 2, at0, dx, 0, tone);
      const away = long / 2 + (big ? 22 : 14);
      vector(pen, name, x(0) + side * away, at0 + 2, tone, big ? 14 : 12);
    };
    pair(low, flux / fluxMost, "B", -1, color.main);
    pair(low + row, share, "B′", 1, color.sun);

    const calm = Math.abs(e) < 0.04 * most;
    const growing = bench.z * speed < 0;
    label(
      pen,
      calm ? t.steady : growing ? t.growing : t.shrinking,
      w / 2,
      low + row * 2 + (big ? 4 : 3),
      {
        align: "center",
        bold: true,
        size: big ? 15 : 11.5,
        tone: calm ? color.quiet : color.text,
      },
    );

    // Φ and e over the last seconds: e is how fast Φ falls.
    const trace = bench.trace.length ? bench.trace : history(v, bench);
    const x0 = big ? 44 : 26;
    const x1 = w - (big ? 118 : 74);
    const first = low + row * 3 + (big ? 6 : 4);
    const strip = (h - first - 8) / 2;
    const graph = (
      n: number,
      key: "flux" | "e",
      full: number,
      name: string,
      tone: string,
      reading: string,
    ) => {
      const mid = first + strip * (n + 0.5);
      const room = strip * 0.4;
      box(
        pen,
        x0,
        mid - strip * 0.45,
        x1 - x0,
        strip * 0.9,
        6,
        "rgb(0 0 0 / 0.22)",
      );
      line(
        pen,
        [
          [x0, mid],
          [x1, mid],
        ],
        color.line,
        1,
      );
      const points = trace.map(
        (p): Point => [
          Math.max(x0, x1 - ((bench.clock - p.t) / SPAN) * (x1 - x0)),
          mid - Math.max(-1.1, Math.min(1.1, p[key] / full)) * room,
        ],
      );
      under(pen, points, mid, tone, 0.2);
      line(pen, points, tone, big ? 2.5 : 1.8);
      const end = points.at(-1);
      if (end) {
        glow(pen, ...end, big ? 18 : 12, tone);
        ball(pen, ...end, big ? 6 : 4, tone);
      }
      label(pen, name, x0 - (big ? 18 : 12), mid, {
        align: "center",
        bold: true,
        size: big ? 17 : 13,
        tone,
      });
      label(pen, reading, w - (big ? 14 : 8), mid, {
        align: "right",
        bold: true,
        size: big ? 16 : 11.5,
        tone: color.text,
      });
    };
    graph(
      0,
      "flux",
      fluxMost,
      "Φ",
      color.main,
      `${num(flux, big ? 1 : 0)} mWb`,
    );
    graph(1, "e", most, "e", color.sun, `${num(e)} V`);
  },
  facts(v) {
    const { turns, f, facing } = of(v);
    return [
      [t.peak, `${num(peakEmf(turns, f))} V`],
      [t.flux, `${num(turns * fluxAt(0, 1) * 1000, 1)} mWb`],
      [t.speed, `${num((SWING * TAU * f) / 100)} m/s`],
      [t.sign, facing === 1 ? t.negative : t.positive],
    ];
  },
  missions: missions(
    t.missions,
    (v) => near(peakEmf(of(v).turns, of(v).f), 2, 0.05),
    (v) => of(v).turns === 200 && peakEmf(of(v).turns, of(v).f) >= 0.5,
    (v) => of(v).facing === -1,
  ),
};

export default induction;
