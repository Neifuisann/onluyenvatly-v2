import { fieldCopy as t } from "../copy/field";
import {
  type Charge,
  CORE,
  type FieldLine,
  fieldAt,
  fieldLines,
  fieldOf,
  potentialAt,
  type Vector,
} from "../domain/field";
import {
  close,
  get,
  type Lab,
  missions,
  moved,
  num,
  type Point,
  type Size,
  type Values,
  whole,
} from "../kit";
import { arrow, ball, box, glow, label, line, type Pen, vector } from "../pen";

/** The stage is this many cm across. */
const WIDE = 30;
const RATIO = 0.6;
/** The potential is painted on this grid and smoothed up to the stage. */
const GRID = { w: 120, h: 72 };

const chargesOf = (v: Values): [Charge, Charge] => [
  { q: get(v, "q1"), x: -get(v, "d") / 2, y: 0 },
  { q: get(v, "q2"), x: get(v, "d") / 2, y: 0 },
];

/** What is measured at M; null when M sits on a charge. */
function at(v: Values) {
  const [a, b] = chargesOf(v);
  const [x, y] = [get(v, "x"), get(v, "y")];
  if ([a, b].some((c) => Math.hypot(x - c.x, y - c.y) < CORE)) return null;
  const size = (e: Vector) => Math.hypot(e.x, e.y);
  const [first, second] = [fieldOf(a, x, y), fieldOf(b, x, y)];
  const sum = fieldAt([a, b], x, y);
  return {
    a,
    b,
    first,
    second,
    sum,
    e1: size(first),
    e2: size(second),
    e: size(sum),
    potential: potentialAt([a, b], x, y),
  };
}
type Here = NonNullable<ReturnType<typeof at>>;
/** The two fields cancel to within one part in a hundred. */
const balanced = (m: Here) => m.e1 > 0 && m.e <= m.e1 * 0.01;

type Sheet = {
  lines: FieldLine[];
  glow: HTMLCanvasElement;
  /** Everything but M, drawn once for the size of the stage. */
  picture?: HTMLCanvasElement;
};
/** M alone moves most of the time: the lines stay as they are. */
let last: { key: string; sheet: Sheet } | undefined;

function sheetOf(v: Values): Sheet {
  const [a, b] = chargesOf(v);
  const key = `${a.q} ${b.q} ${b.x}`;
  if (last?.key === key) return last.sheet;
  const canvas = document.createElement("canvas");
  canvas.width = GRID.w;
  canvas.height = GRID.h;
  const c = canvas.getContext("2d");
  if (c) {
    const image = c.createImageData(GRID.w, GRID.h);
    for (let i = 0; i < GRID.w * GRID.h; i++) {
      const x = (((i % GRID.w) + 0.5) / GRID.w - 0.5) * WIDE;
      const y = (0.5 - (Math.floor(i / GRID.w) + 0.5) / GRID.h) * WIDE * RATIO;
      const potential = potentialAt([a, b], x, y);
      // Warm where V > 0, cool where V < 0.
      const tone = potential > 0 ? [255, 110, 90] : [60, 200, 215];
      const strength = Math.abs(potential) / (Math.abs(potential) + 1400);
      image.data.set([...tone, 190 * strength], i * 4);
    }
    c.putImageData(image, 0, 0);
  }
  const sheet = { lines: fieldLines(a, b), glow: canvas };
  last = { key, sheet };
  return sheet;
}

const place = ({ w, h }: Size) => {
  const cm = w / WIDE;
  return {
    cm,
    at: (x: number, y: number): Point => [w / 2 + x * cm, h / 2 - y * cm],
  };
};

const toneOf = (color: Pen["color"]) => (q: number) =>
  q > 0 ? color.danger : q < 0 ? color.main : color.quiet;

/** The potential, the lines of force and the two charges. */
function backdrop(pen: Pen, v: Values, { lines, glow: heat }: Sheet) {
  const { c, w, h, color } = pen;
  const p = place(pen);
  const big = w > 480;
  c.imageSmoothingQuality = "high";
  c.drawImage(heat, 0, 0, w, h);

  // Lines of force, with an arrow the way E points.
  c.globalAlpha = 0.62;
  for (const { points } of lines)
    line(
      pen,
      points.map(([x, y]) => p.at(x, y)),
      color.text,
      big ? 1.3 : 1,
    );
  c.globalAlpha = 0.95;
  const s = big ? 5.5 : 4;
  for (const { points, along } of lines) {
    let gone = 0;
    let next = 2.6;
    for (let i = 1; i < points.length; i++) {
      const [x0, y0] = points[i - 1] as [number, number];
      const [x1, y1] = points[i] as [number, number];
      const step = Math.hypot(x1 - x0, y1 - y0);
      gone += step;
      if (gone < next) continue;
      next += 7;
      const [ux, uy] = [
        (along * (x1 - x0)) / step,
        (-along * (y1 - y0)) / step,
      ];
      const [px, py] = p.at(x1, y1);
      c.beginPath();
      c.moveTo(px + s * ux, py + s * uy);
      c.lineTo(px - s * ux - s * 0.8 * uy, py - s * uy + s * 0.8 * ux);
      c.lineTo(px - s * ux + s * 0.8 * uy, py - s * uy - s * 0.8 * ux);
      c.fillStyle = color.text;
      c.fill();
    }
  }
  c.globalAlpha = 1;

  const tone = toneOf(color);
  const r = big ? 17 : 12;
  chargesOf(v).forEach(({ q, x, y }, i) => {
    const [cx, cy] = p.at(x, y);
    glow(pen, cx, cy, r * (1.6 + Math.abs(q) * 0.35), tone(q), 0.8);
    ball(pen, cx, cy, r, tone(q));
    if (q) {
      const arm = r * 0.45;
      line(
        pen,
        [
          [cx - arm, cy],
          [cx + arm, cy],
        ],
        color.stage,
        r * 0.2,
      );
      if (q > 0)
        line(
          pen,
          [
            [cx, cy - arm],
            [cx, cy + arm],
          ],
          color.stage,
          r * 0.2,
        );
    }
    c.shadowColor = color.stage;
    c.shadowBlur = 5;
    for (let n = 0; n < 2; n++)
      label(pen, i ? "q_2" : "q_1", cx, cy + r + (big ? 14 : 11), {
        align: "center",
        bold: true,
        size: big ? 17 : 13,
        tone: color.text,
      });
    c.shadowBlur = 0;
  });
}

const charge = (key: "q1" | "q2", initial: number) => ({
  key,
  label: t[key],
  unit: "nC",
  min: -6,
  max: 6,
  step: 1,
  initial,
});

const field: Lab = {
  title: t.title,
  lead: t.lead,
  ratio: RATIO,
  still: true,
  params: [
    charge("q1", 4),
    charge("q2", -4),
    { key: "d", label: t.d, unit: "cm", min: 4, max: 16, step: 1, initial: 10 },
    {
      key: "x",
      label: t.x,
      unit: "cm",
      min: -14,
      max: 14,
      step: 0.5,
      initial: -2,
    },
    {
      key: "y",
      label: t.y,
      unit: "cm",
      min: -8,
      max: 8,
      step: 0.5,
      initial: 4,
    },
  ],
  prepare: sheetOf,
  grab: {
    hint: t.grab,
    holds(size, v, _time, _ready, point) {
      const p = place(size);
      if (close(point, p.at(get(v, "x"), get(v, "y")), 26)) return "m";
      return chargesOf(v).some((c) => close(point, p.at(c.x, c.y), 28))
        ? "q"
        : false;
    },
    pull({ w, h }, v, [x, y], part) {
      const cm = w / WIDE;
      if (part === "q")
        return moved(field, v, "d", (2 * Math.abs(x - w / 2)) / cm);
      return moved(
        field,
        moved(field, v, "x", (x - w / 2) / cm),
        "y",
        (h / 2 - y) / cm,
      );
    },
  },
  draw(pen, v, _time, ready) {
    const { c, w, h, color } = pen;
    const sheet = ready as Sheet;
    const p = place(pen);
    const big = w > 480;
    const tone = toneOf(color);
    const { width, height } = c.canvas;
    let { picture } = sheet;
    if (picture?.width !== width || picture.height !== height) {
      picture = document.createElement("canvas");
      picture.width = width;
      picture.height = height;
      const under = picture.getContext("2d");
      if (under) {
        under.setTransform(c.getTransform());
        backdrop({ ...pen, c: under }, v, sheet);
      }
      sheet.picture = picture;
    }
    c.drawImage(picture, 0, 0, w, h);

    const [mx, my] = p.at(get(v, "x"), get(v, "y"));
    const m = at(v);
    if (m) {
      // One scale for the three, so the parallelogram is a true one.
      const most = Math.max(m.e1, m.e2, m.e, 1);
      const longest = (w * 0.24 * most) / (most + 9000);
      const px = (e: Vector): Point => [
        (e.x / most) * longest,
        (-e.y / most) * longest,
      ];
      const [ax, ay] = px(m.first);
      const [bx, by] = px(m.second);
      const [ex, ey] = px(m.sum);
      line(
        pen,
        [
          [mx + ax, my + ay],
          [mx + ex, my + ey],
          [mx + bx, my + by],
        ],
        color.quiet,
        1,
        [3, 4],
      );
      arrow(pen, mx, my, ax, ay, tone(m.a.q));
      arrow(pen, mx, my, bx, by, tone(m.b.q));
      const zero = balanced(m);
      if (!zero) arrow(pen, mx, my, ex, ey, color.sun);
      const name = (text: string, [x, y]: Point, shade: string) => {
        const long = Math.hypot(x, y);
        if (long > 18)
          vector(
            pen,
            text,
            Math.min(w - 12, Math.max(12, mx + x + (x / long) * 14)),
            Math.min(h - 12, Math.max(16, my + y + (y / long) * 13)),
            shade,
            big ? 15 : 12,
          );
      };
      c.shadowColor = color.stage;
      c.shadowBlur = 6;
      name("E_1", [ax, ay], tone(m.a.q));
      name("E_2", [bx, by], tone(m.b.q));
      if (!zero) name("E", [ex, ey], color.sun);
      else
        label(pen, t.zero, mx, my - 24, {
          align: "center",
          bold: true,
          size: big ? 18 : 15,
          tone: color.sun,
        });
      c.shadowBlur = 0;
    }
    glow(pen, mx, my, 22, color.sun, 0.9);
    ball(pen, mx, my, big ? 8 : 6.5, color.sun);
    // Its name stands behind it, out of the way of the arrows.
    const back = m && !balanced(m) ? 20 / m.e : 0;
    label(
      pen,
      "M",
      mx - (back ? (m?.sum.x ?? 0) : 0) * back,
      my + (back ? (m?.sum.y ?? 0) * back : 20),
      { align: "center", bold: true, size: big ? 16 : 13, tone: color.text },
    );
    const read = m ? `E = ${whole(m.e)} V/m` : t.on;
    const size = big ? 20 : 14;
    c.font = `700 ${size}px ${pen.font}`;
    c.globalAlpha = 0.75;
    box(
      pen,
      8,
      h - size * 1.7 - 8,
      c.measureText(read).width + 20,
      size * 1.7,
      8,
      color.stage,
    );
    c.globalAlpha = 1;
    label(pen, read, 18, h - 8 - size * 0.83, {
      bold: true,
      size,
      tone: color.sun,
    });
  },
  facts(v) {
    const m = at(v);
    const say = (x: number | undefined, unit: string) =>
      x === undefined ? "—" : `${whole(x)} ${unit}`;
    return [
      [t.total, say(m?.e, "V/m")],
      [t.first, say(m?.e1, "V/m")],
      [t.second, say(m?.e2, "V/m")],
      [t.potential, say(m?.potential, "V")],
      // F = q₀E with q₀ = 1 nC, in µN.
      [t.force, m ? `${num(m.e / 1000, 1)} µN` : "—"],
    ];
  },
  missions: missions(
    t.missions,
    (v) => {
      const m = at(v);
      return !!m && m.a.q * m.b.q > 0 && balanced(m);
    },
    (v) => {
      const m = at(v);
      return (
        !!m && m.a.q * m.b.q < 0 && Math.abs(m.potential) < 1 && !balanced(m)
      );
    },
    (v) => {
      const m = at(v);
      return !!m && m.a.q * m.b.q < 0 && balanced(m);
    },
  ),
};

export default field;
