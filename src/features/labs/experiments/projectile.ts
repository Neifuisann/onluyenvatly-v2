import { projectileCopy as t } from "../copy/projectile";
import { TAU } from "../domain/physics";
import {
  flightTime,
  landingSpeed,
  type Throw,
  throwAt,
  throwPeak,
  throwRange,
} from "../domain/projectile";
import {
  close,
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
import {
  arrow,
  ball,
  block,
  glow,
  ground,
  label,
  line,
  type Pen,
  shadow,
  trail,
  vector,
} from "../pen";

const G = 9.8;
/** The middle of the target and half its width, metres. */
const TARGET = 40;
const HALF = 1.5;
/** The stage shows this much, metres; the strongest throw stays inside. */
const VIEW = { w: 83, h: 51 };
const FASTEST = 25;
/** A picture is taken this often, seconds. */
const FLASH = 0.5;

const throwOf = (v: Values): Throw => ({
  v0: get(v, "v0"),
  angle: (get(v, "angle") * Math.PI) / 180,
  h: get(v, "h"),
  g: G,
});
const hits = (v: Values) => near(throwRange(throwOf(v)), TARGET, HALF);

const place = ({ w, h }: Size) => {
  const x0 = Math.max(24, w * 0.045);
  const floor = h - 30;
  const scale = Math.min((w - x0 - 8) / VIEW.w, (floor - 8) / VIEW.h);
  return {
    x0,
    floor,
    scale,
    /** Pixels of the aiming arrow for each m/s. */
    aim: (w * 0.19) / FASTEST,
    at: (x: number, y: number): Point => [x0 + x * scale, floor - y * scale],
  };
};

/** The end of the aiming arrow, where a finger takes hold. */
const handle = (size: Size, s: Throw): Point => {
  const { at, aim } = place(size);
  const [x, y] = at(0, s.h);
  const long = 16 + s.v0 * aim;
  return [x + long * Math.cos(s.angle), y - long * Math.sin(s.angle)];
};

const path = (pen: Pen, s: Throw, until: number, n = 60) => {
  const { at } = place(pen);
  return Array.from({ length: n + 1 }, (_, i) => {
    const p = throwAt(s, (until * i) / n);
    return at(p.x, p.y);
  });
};

const projectile: Lab = {
  title: t.title,
  lead: t.lead,
  ratio: 0.66,
  duration: (v) => flightTime(throwOf(v)) + 0.5,
  params: [
    {
      key: "v0",
      label: t.v0,
      unit: "m/s",
      min: 5,
      max: FASTEST,
      step: 0.5,
      initial: 20,
    },
    {
      key: "angle",
      label: t.angle,
      unit: "°",
      min: 0,
      max: 75,
      step: 1,
      initial: 55,
    },
    { key: "h", label: t.h, unit: "m", min: 0, max: 20, step: 1, initial: 10 },
  ],
  grab: {
    hint: t.grab,
    release: true,
    holds: (size, v, _time, _ready, at) =>
      close(at, handle(size, throwOf(v)), 30),
    pull(size, v, [x, y]) {
      const { at, aim } = place(size);
      const [x0, y0] = at(0, get(v, "h"));
      const [dx, dy] = [Math.max(0, x - x0), Math.max(0, y0 - y)];
      const degrees = (Math.atan2(dy, dx) * 180) / Math.PI;
      const aimed = moved(projectile, v, "angle", degrees);
      return moved(projectile, aimed, "v0", (Math.hypot(dx, dy) - 16) / aim);
    },
  },
  draw(pen, v, time) {
    const { c, w, color } = pen;
    const s = throwOf(v);
    const { x0, floor, scale, aim, at } = place(pen);
    const total = flightTime(s);
    const now = Math.min(time, total);
    const p = throwAt(s, now);
    const [x, y] = at(p.x, Math.max(0, p.y));
    const size = Math.max(6, w * 0.012);
    const landed = time >= total;
    const hit = landed && hits(v);
    const big = w > 480;

    ground(pen, 0, w, floor + size, 18);
    for (let m = 0; m <= 80; m += 10) {
      const [mx] = at(m, 0);
      line(
        pen,
        [
          [mx, floor + size],
          [mx, floor + size + (m % 20 ? 3 : 6)],
        ],
        color.quiet,
        1,
      );
      if (m % 20 === 0)
        label(pen, m ? `${m}` : "0", mx, floor + size + 14, {
          align: "center",
          size: 11,
        });
    }
    label(pen, "m", at(80, 0)[0] + 14, floor + size + 14, { size: 11 });

    // The target lies flat on the ground, seen from a little above.
    const [tx] = at(TARGET, 0);
    const wide = HALF * scale;
    if (hit) glow(pen, tx, floor, 70, color.sun, 0.9);
    for (const [part, tone] of [
      [1, color.danger],
      [0.66, color.text],
      [0.33, color.danger],
    ] as const) {
      c.beginPath();
      c.ellipse(tx, floor + size, wide * part, 5 * part, 0, 0, TAU);
      c.fillStyle = tone;
      c.fill();
    }
    line(
      pen,
      [
        [tx, floor + size],
        [tx, floor - 24],
      ],
      color.quiet,
      1.5,
    );
    c.beginPath();
    c.moveTo(tx, floor - 24);
    c.lineTo(tx + 13, floor - 18.5);
    c.lineTo(tx, floor - 13);
    c.fillStyle = hit ? color.sun : color.danger;
    c.fill();
    label(pen, hit ? t.hit : t.target, tx, floor - 35, {
      align: "center",
      size: hit ? 16 : 12,
      bold: true,
      tone: hit ? color.sun : color.text,
    });

    // The cliff it is thrown from.
    const top = at(0, s.h)[1];
    if (s.h > 0)
      block(
        pen,
        0,
        top + size,
        x0 + size + 3,
        floor - top,
        Math.min(4, s.h),
        color.line,
      );

    // From the ground, α and 90° − α reach the same place.
    const twin = 90 - get(v, "angle");
    if (s.h === 0 && twin <= 75 && Math.abs(twin - 45) >= 4) {
      const other = { ...s, angle: (twin * Math.PI) / 180 };
      c.globalAlpha = 0.55;
      line(pen, path(pen, other, flightTime(other)), color.main, 1.4, [2, 6]);
      c.globalAlpha = 1;
      const peak = throwAt(other, flightTime(other) / 2);
      const [px, py] = at(peak.x, peak.y);
      label(pen, t.twin(twin), px, py + (py < 40 ? 16 : -12), {
        align: "center",
        tone: color.main,
      });
    }

    // Where it will go, and where it has been.
    line(pen, path(pen, s, total), color.quiet, 1.3, [2, 6]);
    if (now > 0) line(pen, path(pen, s, now), color.sun, 2.5);

    // Equal times: even steps along the ground, t² down the side.
    for (let shot = 0; shot <= now + 1e-9; shot += FLASH) {
      const q = throwAt(s, shot);
      const [qx, qy] = at(q.x, Math.max(0, q.y));
      c.globalAlpha = 0.5;
      ball(pen, qx, qy, size * 0.8, color.sun);
      c.globalAlpha = 1;
      ball(pen, qx, floor + size, 3, color.main);
      ball(pen, 7, qy, 3, color.danger);
    }
    if (!landed) {
      c.globalAlpha = 0.7;
      line(
        pen,
        [
          [x, y],
          [x, floor + size],
        ],
        color.main,
        1,
        [2, 5],
      );
      line(
        pen,
        [
          [x, y],
          [7, y],
        ],
        color.danger,
        1,
        [2, 5],
      );
      c.globalAlpha = 1;
    }
    glow(pen, x, floor + size, 12, color.main, 0.8);
    ball(pen, x, floor + size, 4.5, color.main);
    glow(pen, 7, y, 12, color.danger, 0.8);
    ball(pen, 7, y, 4.5, color.danger);

    if (now > 0 && !landed)
      trail(
        pen,
        Array.from({ length: 17 }, (_, i) => {
          const q = throwAt(s, Math.max(0, now - 0.22 * (1 - i / 16)));
          return at(q.x, q.y);
        }),
        color.sun,
        size * 1.2,
      );
    shadow(pen, x, floor + size + 1, size * 2, 0.9);
    glow(pen, x, y, size * 3.4, color.sun, 0.8);
    ball(pen, x, y, size, color.sun);

    // v_x never changes; v_y loses 9.8 m/s every second.
    const flying = time > 0 && !landed;
    if (flying) {
      const [vx, vy] = [p.vx * aim, -p.vy * aim];
      c.globalAlpha = 0.45;
      line(
        pen,
        [
          [x + vx, y],
          [x + vx, y + vy],
          [x, y + vy],
        ],
        color.quiet,
        1,
        [2, 4],
      );
      c.globalAlpha = 1;
      arrow(pen, x, y, vx, 0, color.main);
      arrow(pen, x, y, 0, vy, color.danger);
      arrow(pen, x, y, vx, vy, color.text);
      if (big) {
        vector(
          pen,
          "v_x",
          x + vx + 6,
          y + 18 * (vy > 0 ? -1 : 1),
          color.main,
          13,
        );
        if (Math.abs(vy) > 14)
          vector(pen, "v_y", x - 13, y + vy, color.danger, 13);
        vector(
          pen,
          "v",
          x + vx + 13,
          y + vy + (vy > 0 ? 10 : -6),
          color.text,
          14,
        );
      }
    } else if (!landed) {
      const [hx, hy] = handle(pen, s);
      arrow(pen, x, y, hx - x, hy - y, color.text);
      c.beginPath();
      c.arc(hx, hy, 13, 0, TAU);
      c.strokeStyle = color.text;
      c.globalAlpha = 0.7;
      c.lineWidth = 1.5;
      c.stroke();
      c.globalAlpha = 1;
    } else {
      // Dust where it came down.
      const age = Math.min(1, (time - total) / 0.5);
      c.globalAlpha = 1 - age;
      c.beginPath();
      c.ellipse(x, floor + size, 8 + 50 * age, 2 + 8 * age, 0, 0, TAU);
      c.strokeStyle = color.text;
      c.lineWidth = 2;
      c.stroke();
      c.globalAlpha = 1;
      label(
        pen,
        `L = ${num(throwRange(s), 1)} m`,
        Math.min(x, w - 50),
        floor - (Math.abs(x - tx) < 80 ? 56 : 24),
        { align: "center", size: 15, bold: true, tone: color.text },
      );
    }

    const right = w - 14;
    const read = (
      row: number,
      text: string,
      tone: string,
      each = big ? 24 : 18,
    ) =>
      label(pen, text, right, 18 + row * each, {
        align: "right",
        size: big ? 17 : 13,
        bold: true,
        tone,
      });
    read(0, `t = ${num(now)} s`, color.text);
    read(1, `v_x = ${num(p.vx, 1)} m/s`, color.main);
    read(2, `v_y = ${num(p.vy, 1)} m/s`, color.danger);
  },
  facts(v) {
    const s = throwOf(v);
    return [
      [t.range, `${num(throwRange(s), 1)} m`],
      [t.time, `${num(flightTime(s))} s`],
      [t.peak, `${num(throwPeak(s), 1)} m`],
      [t.landing, `${num(landingSpeed(s), 1)} m/s`],
    ];
  },
  missions: missions(
    t.missions,
    (v) => get(v, "angle") === 0 && hits(v),
    (v) => get(v, "h") === 0 && get(v, "angle") > 60 && hits(v),
    (v) => get(v, "h") === 0 && get(v, "v0") <= 20 && hits(v),
  ),
};

export default projectile;
