import { gasCopy as t } from "../copy/gas";
import { gasPressure, molecularEnergy, TAU } from "../domain/physics";
import {
  get,
  type Lab,
  missions,
  moved,
  near,
  num,
  type Point,
  type Size,
  type Values,
} from "../kit";
import { ball, block, box, glow, label, line, under } from "../pen";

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
  title: t.title,
  lead: t.lead,
  ratio: 0.58,
  params: [
    {
      key: "t",
      label: t.t,
      unit: "K",
      min: 200,
      max: 600,
      step: 10,
      initial: 300,
    },
    {
      key: "v",
      label: t.v,
      unit: "lít",
      min: 2,
      max: 10,
      step: 0.5,
      initial: 5,
    },
    {
      key: "n",
      label: t.n,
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
    hint: t.grab,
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
      [t.pressure, `${num(g.p, 1)} kPa`],
      [t.constant, `${num((g.p * g.litres) / g.kelvin)} J/K`],
      [t.celsius, `${num(g.kelvin - 273, 0)} °C`],
      [t.energy, `${num(molecularEnergy(g.kelvin))}·10⁻²¹ J`],
    ];
  },
  missions: missions(
    t.missions,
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

export default gas;
