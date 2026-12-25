import { collisionCopy as t } from "../copy/collision";
import { collide, TAU } from "../domain/physics";
import {
  get,
  type Lab,
  missions,
  near,
  num,
  type Param,
  type Values,
} from "../kit";
import { arrow, block, glow, ground, label, line, shadow } from "../pen";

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
  label: t[key],
  unit: "kg",
  min: 0.5,
  max: 5,
  step: 0.5,
  initial,
});

const collision: Lab = {
  title: t.title,
  lead: t.lead,
  ratio: 0.56,
  duration: () => 3,
  params: [
    cart("m1", 2),
    {
      key: "v1",
      label: t.v1,
      unit: "m/s",
      min: -2,
      max: 4,
      step: 0.5,
      initial: 3,
    },
    cart("m2", 1),
    {
      key: "v2",
      label: t.v2,
      unit: "m/s",
      min: -4,
      max: 2,
      step: 0.5,
      initial: -1,
    },
    {
      key: "e",
      label: t.e,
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
      `${t.total}: ${num(total, 1)} kg·m/s`,
      zero,
      floor + room * 0.85,
      { align: "center", size: 13, tone: color.text },
    );
  },
  facts(v) {
    const s = cartsOf(v);
    if (!s.meets) return [[t.never, ""]];
    const p = (a: number, b: number) => `${num(s.m1 * a + s.m2 * b, 1)} kg·m/s`;
    return [
      [t.before, p(s.v1, s.v2)],
      [t.after, p(...s.after)],
      [t.speeds, `${num(s.after[0])}; ${num(s.after[1])} m/s`],
      [t.lost, `${num(s.lost)} J`],
    ];
  },
  missions: missions(
    t.missions,
    (v) => cartsOf(v).meets && near(cartsOf(v).after[0], 0, 0.001),
    (v) => cartsOf(v).meets && cartsOf(v).after.every((x) => near(x, 0, 0.001)),
  ),
};

export default collision;
