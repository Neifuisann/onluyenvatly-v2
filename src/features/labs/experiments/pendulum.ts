import { pendulumCopy as t } from "../copy/pendulum";
import {
  pendulumPeriod,
  pendulumSwing,
  type Swing,
  shm,
  TAU,
} from "../domain/physics";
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
import { ball, block, glow, label, line, trail } from "../pen";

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
  title: t.title,
  lead: t.lead,
  ratio: 0.6,
  params: [
    {
      key: "l",
      label: t.l,
      unit: "m",
      min: 0.2,
      max: 2,
      step: 0.05,
      initial: 1.2,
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
    {
      key: "angle",
      label: t.angle,
      unit: "°",
      min: 5,
      max: 85,
      step: 1,
      initial: 20,
    },
  ],
  prepare: (v) => pendulumOf(v).swing,
  grab: {
    hint: t.grab,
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
    label(pen, t.real, 38, h - 40, { tone: color.text, size: 13 });
    hollow(22, h - 18, 6);
    label(pen, t.formula, 38, h - 18, { size: 13 });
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
      [t.formula, `${num(p.formula)} s`],
      [t.real, `${num(p.swing.period)} s`],
      [t.error, `${num(p.error * 100, 1)}%`],
      [
        t.speed,
        `${num(Math.sqrt(2 * p.g * p.l * (1 - Math.cos(p.angle))))} m/s`,
      ],
    ];
  },
  missions: missions(
    t.missions,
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

export default pendulum;
