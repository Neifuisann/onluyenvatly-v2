import { fallCopy as t } from "../copy/fall";
import { fallSpeed, fallTime, TAU } from "../domain/physics";
import { get, type Lab, missions, near, num, type Point } from "../kit";
import {
  arrow,
  ball,
  glow,
  ground,
  label,
  line,
  shadow,
  trail,
  under,
} from "../pen";

const fall: Lab = {
  title: t.title,
  lead: t.lead,
  ratio: 0.66,
  duration: (v) => fallTime(get(v, "h"), get(v, "g")) + 0.3,
  params: [
    {
      key: "h",
      label: t.h,
      unit: "m",
      min: 5,
      max: 100,
      step: 1,
      initial: 20,
    },
    {
      key: "g",
      label: t.g,
      unit: "m/s²",
      min: 1.6,
      max: 12,
      step: 0.1,
      initial: 9.8,
      hint: t.places,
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
      [t.time, `${num(total)} s`],
      [t.speed, `${num(fallSpeed(height, g), 1)} m/s`],
      [t.last, `${num(last, 1)} m`],
    ];
  },
  missions: missions(
    t.missions,
    (v) => near(fallTime(get(v, "h"), get(v, "g")), 3, 0.05),
    (v) => get(v, "g") < 5 && fallSpeed(get(v, "h"), get(v, "g")) > 25,
  ),
};

export default fall;
