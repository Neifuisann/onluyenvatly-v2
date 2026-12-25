import { stringCopy as t } from "../copy/string";
import { halfWaves, resonance, TAU } from "../domain/physics";
import { get, type Lab, missions, num, type Values } from "../kit";
import { ball, block, glow, label, line } from "../pen";

const STRING = 1.2;
const stringOf = (v: Values) => {
  const f = get(v, "f");
  const speed = get(v, "v");
  const n = halfWaves(STRING, speed, f);
  return { f, speed, n, ...resonance(n) };
};

const string: Lab = {
  title: t.title,
  lead: t.lead,
  ratio: 0.46,
  params: [
    {
      key: "f",
      label: t.f,
      unit: "Hz",
      min: 5,
      max: 80,
      step: 1,
      initial: 13,
    },
    {
      key: "v",
      label: t.v,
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
          label(pen, t.node, at(i), y, { align: "center" });
        if (names && i < loops)
          label(pen, t.antinode, at(i + 0.5), y, {
            align: "center",
            tone: color.sun,
          });
      }
    }
    for (const x of [left - 12, right])
      block(pen, x, mid - 26, 12, 52, 4, color.line);
    label(pen, on ? t.on(loops) : t.off, w / 2, h - 15, {
      align: "center",
      size: 15,
      bold: true,
      tone: on ? color.sun : color.quiet,
    });
  },
  facts(v) {
    const s = stringOf(v);
    return [
      [t.state, s.on ? t.on(s.loops) : t.off],
      [t.wavelength, `${num((s.speed / s.f) * 100, 1)} cm`],
      [t.ratio, num(s.n)],
    ];
  },
  missions: missions(
    t.missions,
    (v) => stringOf(v).on && stringOf(v).loops === 3,
    (v) => stringOf(v).on && stringOf(v).loops === 5,
  ),
};

export default string;
