import { decayCopy as t } from "../copy/decay";
import { decayTimes, leftAfter, TAU } from "../domain/physics";
import { get, type Lab, missions, num, type Point } from "../kit";
import { ball, glow, label, line, under } from "../pen";

const decay: Lab = {
  title: t.title,
  lead: t.lead,
  ratio: 0.62,
  duration: (v) => get(v, "halfLife") * 5,
  params: [
    {
      key: "halfLife",
      label: t.halfLife,
      unit: "s",
      min: 1,
      max: 8,
      step: 0.5,
      initial: 3,
    },
    {
      key: "count",
      label: t.count,
      unit: "",
      min: 100,
      max: 600,
      step: 50,
      initial: 300,
    },
  ],
  prepare: (v) => decayTimes(get(v, "count"), get(v, "count")),
  draw(pen, v, time, ready) {
    const { c, w, h, color } = pen;
    const times = ready as number[];
    const halfLife = get(v, "halfLife");
    const n = times.length;
    const now = time / halfLife;
    const field = w * 0.5;
    const columns = Math.ceil(Math.sqrt((n * field) / (h - 44)));
    const cell = (field - 24) / columns;
    let left = 0;
    const flashes: Point[] = [];
    times.forEach((at, i) => {
      const x = 16 + ((i % columns) + 0.5) * cell;
      const y = 16 + (Math.floor(i / columns) + 0.5) * cell;
      const since = (now - at) * halfLife;
      const r = cell * 0.4;
      if (since < 0) {
        left++;
        ball(pen, x, y, r, color.sun);
        return;
      }
      c.fillStyle = color.line;
      c.globalAlpha = 0.35;
      c.beginPath();
      c.arc(x, y, r * 0.6, 0, TAU);
      c.fill();
      if (since < 0.6) {
        c.globalAlpha = 1 - since / 0.6;
        c.strokeStyle = color.text;
        c.lineWidth = 1.5;
        c.beginPath();
        c.arc(x, y, r + since * 30, 0, TAU);
        c.stroke();
        if (since < 0.3) flashes.push([x, y]);
      }
      c.globalAlpha = 1;
    });
    // Rays over the neighbours, so drawn after them.
    for (const [x, y] of flashes) glow(pen, x, y, cell * 2.2, color.text, 0.8);

    // The law (dashed) and what really happened (solid), over 5 half-lives.
    const x0 = field + 26;
    const x1 = w - 14;
    const y0 = h - 34;
    const y1 = 24;
    const gx = (halves: number) => x0 + (halves / 5) * (x1 - x0);
    const gy = (share: number) => y0 - share * (y0 - y1);
    line(
      pen,
      [
        [x0, y1],
        [x0, y0],
        [x1, y0],
      ],
      color.line,
    );
    for (let i = 1; i <= 5; i++)
      label(pen, i === 1 ? "T" : `${i}T`, gx(i), y0 + 14, { align: "center" });
    line(
      pen,
      Array.from({ length: 61 }, (_, i) => [
        gx(i / 12),
        gy(leftAfter(i / 12, 1)),
      ]),
      color.quiet,
      1.5,
      [4, 5],
    );
    // Halved after every T.
    for (let i = 1; i <= 3; i++)
      line(
        pen,
        [
          [x0, gy(2 ** -i)],
          [gx(i), gy(2 ** -i)],
          [gx(i), y0],
        ],
        color.line,
        1,
        [2, 5],
      );
    const sorted = times.filter((x) => x <= now).sort((a, b) => a - b);
    const real = [
      [gx(0), gy(1)],
      ...sorted
        .filter((x) => x <= 5)
        .map((x, i) => [gx(x), gy(1 - (i + 1) / n)] as const),
      [gx(Math.min(5, now)), gy(left / n)],
    ] as Point[];
    under(pen, real, y0, color.sun, 0.14);
    line(pen, real, color.sun, 2.5);
    glow(pen, gx(Math.min(5, now)), gy(left / n), 22, color.sun);
    ball(pen, gx(Math.min(5, now)), gy(left / n), 6, color.sun);
    label(pen, `${t.remaining}: ${left}/${n}`, x1, y1 - 2, {
      align: "right",
      size: 14,
      bold: true,
      tone: color.text,
    });
    label(pen, `${t.elapsed}: ${num(time, 1)} s`, 16, h - 14);
  },
  facts(v) {
    const halfLife = get(v, "halfLife");
    return [
      [`${t.after}, ${t.law.toLowerCase()}`, num(get(v, "count") / 8, 1)],
      [t.constant, `${num(Math.LN2 / halfLife, 3)} s⁻¹`],
    ];
  },
  missions: missions(
    t.missions,
    (v) => get(v, "count") === 400,
    (v) => Math.LN2 / get(v, "halfLife") > 0.3,
  ),
};

export default decay;
