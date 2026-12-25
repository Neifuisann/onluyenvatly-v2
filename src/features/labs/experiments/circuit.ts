import { circuitCopy as t } from "../copy/circuit";
import { outerPower, solveCircuit } from "../domain/circuit";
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
import { ball, block, box, glow, label, line, type Pen, under } from "../pen";

const of = (v: Values) => {
  const given = {
    emf: get(v, "emf"),
    r: get(v, "r"),
    r1: get(v, "r1"),
    r2: get(v, "r2"),
    parallel: get(v, "mode") === 1,
    closed: get(v, "open") === 0,
  };
  return { ...given, ...solveCircuit(given) };
};

/** How far the electrons of each wire have come, in stage widths. */
type Drift = { main: number; one: number; two: number };
/** Stage widths a second for each ampere: far faster than real ones. */
const PACE = 0.03;

/** The point `s` along a line of straight pieces. */
function along(points: readonly Point[], s: number): Point {
  let left = s;
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1] as Point;
    const [x1, y1] = points[i] as Point;
    const long = Math.hypot(x1 - x0, y1 - y0);
    if (left <= long && long > 0)
      return [x0 + ((x1 - x0) * left) / long, y0 + ((y1 - y0) * left) / long];
    left -= long;
  }
  return points.at(-1) ?? [0, 0];
}

/** Electrons on a wire drawn the way the current goes: they go against it. */
function electrons(pen: Pen, wire: readonly Point[], drift: number, r: number) {
  const long = wire.reduce((sum, [x, y], i) => {
    const before = wire[i - 1];
    return before ? sum + Math.hypot(x - before[0], y - before[1]) : 0;
  }, 0);
  const count = Math.max(1, Math.round(long / (pen.w * 0.042)));
  const each = long / count;
  const moved = (drift * pen.w) % each;
  for (let i = 0; i < count; i++) {
    const [x, y] = along(wire, (i + 1) * each - moved);
    ball(pen, x, y, r, pen.color.main);
  }
}

const resistor = (
  key: "r1" | "r2",
  initial: number,
): Lab["params"][number] => ({
  key,
  label: t[key],
  unit: "Ω",
  min: 1,
  max: 20,
  step: 1,
  initial,
});

const circuit: Lab = {
  title: t.title,
  lead: t.lead,
  ratio: 0.64,
  params: [
    {
      key: "mode",
      label: t.mode,
      unit: "",
      min: 0,
      max: 1,
      step: 1,
      initial: 0,
      options: [t.series, t.parallel],
    },
    {
      key: "open",
      label: t.key,
      unit: "",
      min: 0,
      max: 1,
      step: 1,
      initial: 0,
      options: [t.closed, t.open],
    },
    resistor("r1", 8),
    resistor("r2", 4),
    {
      key: "emf",
      label: t.emf,
      unit: "V",
      min: 1.5,
      max: 12,
      step: 1.5,
      initial: 12,
    },
    {
      key: "r",
      label: t.r,
      unit: "Ω",
      min: 0.5,
      max: 5,
      step: 0.5,
      initial: 2,
    },
  ],
  world: (): Drift => ({ main: 0, one: 0, two: 0 }),
  step(world, v, seconds) {
    const drift = world as Drift;
    const s = of(v);
    drift.main += s.current * PACE * seconds;
    drift.one += s.i1 * PACE * seconds;
    drift.two += s.i2 * PACE * seconds;
  },
  draw(pen, v, _time, ready) {
    const { c, w, h, color } = pen;
    const drift = ready as Drift;
    const s = of(v);
    const big = w > 480;
    const small = big ? 14 : 11;
    const [left, inner, right] = [w * 0.09, w * 0.76, w * 0.93];
    const [top, bottom] = [h * 0.15, h * 0.81];
    const middle = (top + bottom) / 2;
    const split = s.parallel ? inner : right;

    // Wires, the way the current goes: out of + and back into −.
    const main: Point[] = [
      [split, bottom],
      [left, bottom],
      [left, top],
      [split, top],
    ];
    const one: Point[] = [
      [split, top],
      [split, bottom],
    ];
    const two: Point[] = [
      [inner, top],
      [right, top],
      [right, bottom],
      [inner, bottom],
    ];
    const gap: [number, number] = [w * 0.42, w * 0.5];
    const wire = big ? 5 : 4;
    line(
      pen,
      [
        [split, bottom],
        [gap[1], bottom],
      ],
      color.line,
      wire,
    );
    line(pen, [[gap[0], bottom], ...main.slice(1)], color.line, wire);
    line(pen, one, color.line, wire);
    if (s.parallel) line(pen, two, color.line, wire);
    const r = big ? 4 : 2.8;
    if (s.closed) {
      electrons(pen, main, drift.main, r);
      electrons(pen, one, drift.one, r);
      if (s.parallel) electrons(pen, two, drift.two, r);
    } else {
      // Still there, going nowhere; none hangs in the gap.
      electrons(pen, [[gap[0], bottom], ...main.slice(1)], drift.main, r);
      electrons(
        pen,
        [
          [split, bottom],
          [gap[1], bottom],
        ],
        0,
        r,
      );
      electrons(pen, one, drift.one, r);
      if (s.parallel) electrons(pen, two, drift.two, r);
    }
    if (s.parallel)
      for (const y of [top, bottom])
        ball(pen, inner, y, big ? 6 : 4.5, color.text);

    // The switch.
    const lift = s.closed ? 0 : 0.55;
    const arm = gap[1] - gap[0];
    line(
      pen,
      [
        [gap[0], bottom],
        [gap[0] + arm * Math.cos(lift), bottom - arm * Math.sin(lift)],
      ],
      color.text,
      wire - 1,
    );
    for (const x of gap) ball(pen, x, bottom, big ? 6 : 4.5, color.text);
    label(pen, "K", (gap[0] + gap[1]) / 2, bottom + (big ? 18 : 12), {
      align: "center",
      size: small,
      bold: true,
      tone: color.text,
    });

    // The way of the current, on the wires.
    const heads = (x: number, y: number, dx: number, dy: number) => {
      const a = big ? 9 : 6.5;
      c.beginPath();
      c.moveTo(x + a * dx, y + a * dy);
      c.lineTo(x - a * dx - a * dy, y - a * dy + a * dx);
      c.lineTo(x - a * dx + a * dy, y - a * dy - a * dx);
      c.fillStyle = color.sun;
      c.fill();
    };
    if (s.closed) {
      heads(w * 0.19, top, 1, 0);
      heads(w * 0.62, bottom, -1, 0);
      if (s.parallel) {
        heads((inner + right) / 2, top, 1, 0);
        heads(inner, top + (bottom - top) * 0.2, 0, 1);
      }
    }

    // The source: a cell and the resistance it cannot get rid of.
    const cell = big ? 24 : 15;
    const own = middle + cell * 1.5;
    box(
      pen,
      left - cell * 1.15,
      middle - cell * 1.7,
      cell * 2.3,
      cell * 4.5,
      8,
      color.stage,
    );
    c.strokeStyle = color.quiet;
    c.setLineDash([4, 4]);
    c.lineWidth = 1.2;
    c.stroke();
    c.setLineDash([]);
    line(
      pen,
      [
        [left, middle - cell * 1.7],
        [left, middle - cell * 0.5],
      ],
      color.line,
      wire,
    );
    line(
      pen,
      [
        [left, middle],
        [left, middle + cell * 2.8],
      ],
      color.line,
      wire,
    );
    line(
      pen,
      [
        [left - cell * 0.85, middle - cell * 0.5],
        [left + cell * 0.85, middle - cell * 0.5],
      ],
      color.danger,
      big ? 4 : 3,
    );
    line(
      pen,
      [
        [left - cell * 0.4, middle],
        [left + cell * 0.4, middle],
      ],
      color.main,
      big ? 8 : 6,
    );
    label(pen, "+", left + cell * 0.72, middle - cell * 1.1, {
      align: "center",
      bold: true,
      size: big ? 18 : 13,
      tone: color.danger,
    });
    const lost = s.current * s.current * s.r;
    glow(
      pen,
      left,
      own + cell * 0.3,
      cell * 1.6,
      color.danger,
      lost / (lost + 8),
    );
    block(
      pen,
      left - cell * 0.35,
      own - cell * 0.35,
      cell * 0.7,
      cell * 1.3,
      3,
      color.quiet,
    );
    label(pen, "ℰ", left + cell * 1.4, middle - cell * 0.5, {
      size: big ? 17 : 13,
      bold: true,
      tone: color.text,
    });
    label(pen, "r", left + cell * 1.4, own + cell * 0.3, {
      size: big ? 16 : 13,
      bold: true,
      tone: color.text,
    });

    // The two resistors glow with the power they turn into heat.
    const tall = (bottom - top) * (s.parallel ? 0.34 : 0.27);
    const wide = big ? 26 : 16;
    const load = (
      x: number,
      y: number,
      name: string,
      power: number,
      reading: string,
    ) => {
      glow(pen, x, y, tall * 1.1, color.danger, power / (power + 10));
      block(pen, x - wide / 2, y - tall / 2, wide, tall, 5, color.sun);
      const lx = x - wide / 2 - (big ? 9 : 5);
      label(pen, name, lx, y - (big ? 10 : 7), {
        align: "right",
        bold: true,
        size: big ? 16 : 12,
        tone: color.text,
      });
      label(pen, reading, lx, y + (big ? 11 : 8), {
        align: "right",
        size: small,
        tone: color.sun,
      });
    };
    if (s.parallel) {
      load(inner, middle, "R_1", s.u1 * s.i1, `${num(s.i1)} A`);
      load(right, middle, "R_2", s.u2 * s.i2, `${num(s.i2)} A`);
    } else {
      const off = (bottom - top) * 0.23;
      load(right, middle - off, "R_1", s.u1 * s.i1, `${num(s.u1)} V`);
      load(right, middle + off, "R_2", s.u2 * s.i2, `${num(s.u2)} V`);
    }

    // The meters. An ideal voltmeter takes no current: a thin wire will do.
    const vx = w * 0.28;
    line(
      pen,
      [
        [vx, top],
        [vx, bottom],
      ],
      color.quiet,
      1.4,
    );
    const meter = (
      x: number,
      y: number,
      name: string,
      reading: string,
      tone: string,
      under1: boolean,
    ) => {
      const m = big ? 19 : 12.5;
      glow(pen, x, y, m * 2, tone, 0.5);
      c.beginPath();
      c.arc(x, y, m, 0, TAU);
      c.fillStyle = color.stage;
      c.fill();
      c.strokeStyle = tone;
      c.lineWidth = big ? 3 : 2;
      c.stroke();
      label(pen, name, x, y + 0.5, {
        align: "center",
        bold: true,
        size: big ? 18 : 13,
        tone,
      });
      const size = big ? 20 : 13;
      c.font = `700 ${size}px ${pen.font}`;
      const long = c.measureText(reading).width + 12;
      const [bx, by] = under1
        ? [x - long / 2, y + m + 4]
        : [x + m + 5, y - size * 0.8];
      box(pen, bx, by, long, size * 1.6, 6, color.stage);
      label(pen, reading, bx + long / 2, by + size * 0.83, {
        align: "center",
        bold: true,
        size,
        tone: color.text,
      });
    };
    meter(vx, middle - h * 0.04, "V", `${num(s.voltage)} V`, color.main, true);
    meter(w * 0.44, top, "A", `${num(s.current)} A`, color.sun, false);

    // Power against the outer resistance: greatest where R = r.
    const x0 = w * 0.4;
    const x1 = s.parallel ? w * (big ? 0.62 : 0.59) : w * 0.74;
    const y0 = bottom - h * (big ? 0.12 : 0.13);
    const y1 = top + h * (big ? 0.19 : 0.22);
    const far = Math.max(5 * s.r, s.outer * 1.15);
    const most = outerPower(s.emf, s.r, s.r);
    const at = (outer: number, power: number): Point => [
      x0 + (outer / far) * (x1 - x0),
      y0 - (power / (most * 1.12)) * (y0 - y1),
    ];
    const curve = Array.from({ length: 81 }, (_, i) => {
      // Closer together where it climbs.
      const outer = far * (i / 80) ** 2;
      return at(outer, outerPower(s.emf, s.r, outer));
    });
    line(
      pen,
      [
        [x0, y1 - 6],
        [x0, y0],
        [x1, y0],
      ],
      color.line,
      1.5,
    );
    under(pen, curve, y0, color.main, 0.14);
    line(pen, curve, color.main, 2);
    const [peak, high] = at(s.r, most);
    line(
      pen,
      [
        [peak, high],
        [peak, y0],
      ],
      color.quiet,
      1,
      [2, 4],
    );
    label(pen, "R = r", peak, y0 + (big ? 12 : 9), {
      align: "center",
      size: big ? 12 : 10,
    });
    label(pen, "P", x0 - 5, y1 - 2, { align: "right", size: small });
    label(pen, "R", x1, y0 + (big ? 12 : 9), { align: "right", size: small });
    const now = at(s.outer, s.power);
    if (s.closed) line(pen, [now, [now[0], y0]], color.sun, 1, [2, 4]);
    glow(pen, ...now, big ? 24 : 16, color.sun);
    ball(pen, ...now, big ? 7 : 5, color.sun);

    // What moves, and what is only said to move.
    const base = h - (big ? 16 : 10);
    ball(pen, 14, base, r, color.main);
    label(pen, t.electron, 14 + r + 6, base, { size: small });
    const lx = big ? 116 : 84;
    heads(lx, base, 1, 0);
    label(pen, t.flow, lx + 13, base, { size: small });
  },
  facts(v) {
    const s = of(v);
    return [
      [t.current, `${num(s.current)} A`],
      [t.voltage, `${num(s.voltage)} V`],
      [t.outer, `${num(s.outer)} Ω`],
      [t.power, `${num(s.power)} W`],
      [
        t.efficiency,
        s.efficiency === null ? "—" : `${num(s.efficiency * 100, 0)}%`,
      ],
      s.parallel
        ? [t.currents, `${num(s.i1)}; ${num(s.i2)} A`]
        : [t.voltages, `${num(s.u1)}; ${num(s.u2)} V`],
    ];
  },
  missions: missions(
    t.missions,
    (v) => get(v, "emf") === 12 && near(of(v).voltage, 9, 0.005),
    (v) => of(v).closed && near(of(v).outer, of(v).r, 0.05),
    (v) => {
      const s = of(v);
      return (
        s.parallel && near(s.current, 3, 0.005) && near(s.i1, 2 * s.i2, 0.005)
      );
    },
  ),
};

export default circuit;
