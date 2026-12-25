import { rippleCopy as t } from "../copy/ripple";
import { maximaBetween, minimaBetween, TAU } from "../domain/physics";
import { close, get, type Lab, missions, moved, num } from "../kit";
import { ball, box, glow, label, line } from "../pen";

/** The field is worked out on this grid and smoothed up to the stage. */
const TANK = { w: 210, h: 126, cm: 30 };
type Tank = {
  cos: Float32Array;
  sin: Float32Array;
  still: HTMLCanvasElement;
  image: ImageData;
};

const ripple: Lab = {
  title: t.title,
  lead: t.lead,
  ratio: TANK.h / TANK.w,
  pace: 0.8,
  params: [
    {
      key: "d",
      label: t.d,
      unit: "cm",
      min: 2,
      max: 16,
      step: 0.5,
      initial: 9,
    },
    {
      key: "wavelength",
      label: t.wavelength,
      unit: "cm",
      min: 1,
      max: 5,
      step: 0.1,
      initial: 3.5,
    },
  ],
  prepare(v): Tank {
    const { w, h, cm } = TANK;
    const k = TAU / get(v, "wavelength");
    const cos = new Float32Array(w * h);
    const sin = new Float32Array(w * h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const px = ((x + 0.5) / w - 0.5) * cm;
        const py = ((y + 0.5) / h - 0.5) * cm * (h / w);
        let a = 0;
        let b = 0;
        for (const s of [-1, 1]) {
          const r = Math.hypot(px - (s * get(v, "d")) / 2, py);
          const size = 1 / Math.sqrt(1 + r * 0.22);
          a += size * Math.cos(k * r);
          b += size * Math.sin(k * r);
        }
        cos[y * w + x] = a;
        sin[y * w + x] = b;
      }
    const still = document.createElement("canvas");
    still.width = w;
    still.height = h;
    return { cos, sin, still, image: new ImageData(w, h) };
  },
  grab: {
    hint: t.grab,
    holds: ({ w, h }, v, _time, _ready, at) =>
      [-0.5, 0.5].some((s) =>
        close(at, [w / 2 + (s * get(v, "d") * w) / TANK.cm, h / 2], 30),
      ),
    pull: ({ w }, v, [x]) =>
      moved(ripple, v, "d", (2 * Math.abs(x - w / 2) * TANK.cm) / w),
  },
  draw(pen, v, time, ready) {
    const { c, w, h, color } = pen;
    const { cos, sin, still, image } = ready as Tank;
    const a = Math.cos(TAU * time);
    const b = Math.sin(TAU * time);
    const px = image.data;
    for (let i = 0; i < cos.length; i++) {
      // u = Σ cos(kr − ωt): −2 … 2, as deep to bright water.
      const u = (cos[i] as number) * a + (sin[i] as number) * b;
      const s = Math.max(0, Math.min(1, 0.5 + u * 0.32));
      const glint = s > 0.78 ? (s - 0.78) * 3 : 0;
      px[i * 4] = 10 + 40 * s + 170 * glint;
      px[i * 4 + 1] = 32 + 165 * s + 45 * glint;
      px[i * 4 + 2] = 70 + 145 * s + 35 * glint;
      px[i * 4 + 3] = 255;
    }
    still.getContext("2d")?.putImageData(image, 0, 0);
    c.imageSmoothingQuality = "high";
    c.drawImage(still, 0, 0, w, h);

    // The lamp hangs over the middle of the tank.
    const lamp = c.createRadialGradient(
      w / 2,
      h / 2,
      h * 0.3,
      w / 2,
      h / 2,
      w * 0.62,
    );
    lamp.addColorStop(0, "rgb(0 0 0 / 0)");
    lamp.addColorStop(1, "rgb(0 0 0 / 0.6)");
    c.fillStyle = lamp;
    c.fillRect(0, 0, w, h);

    const cm = w / TANK.cm;
    const d = get(v, "d");
    const lambda = get(v, "wavelength");
    const at = (x: number) => w / 2 + x * cm;
    c.globalAlpha = 0.45;
    box(pen, at(-d / 2), h / 2 - 7, d * cm, 14, 7, color.stage);
    c.globalAlpha = 1;
    line(
      pen,
      [
        [at(-d / 2), h / 2],
        [at(d / 2), h / 2],
      ],
      color.text,
      1.5,
    );
    // Maxima sit half a wavelength apart, from the middle, and beat strongly.
    const each = (maximaBetween(d, lambda) - 1) / 2;
    for (let n = -each; n <= each; n++) {
      const x = at((n * lambda) / 2);
      const beat =
        Math.cos(Math.PI * n) * Math.cos(TAU * time - (Math.PI * d) / lambda);
      glow(pen, x, h / 2, 18, color.sun, 0.35 + 0.55 * Math.max(0, beat));
      ball(pen, x, h / 2, 5.5, color.sun);
    }
    for (const s of [-1, 1]) {
      const x = at((s * d) / 2);
      glow(pen, x, h / 2, 34, color.danger, 0.9);
      ball(pen, x, h / 2, 10, color.danger);
      c.strokeStyle = color.text;
      c.lineWidth = 1.5;
      c.beginPath();
      c.arc(x, h / 2, 13, 0, TAU);
      c.stroke();
      c.shadowColor = color.stage;
      c.shadowBlur = 6;
      label(pen, s < 0 ? "S₁" : "S₂", x, h / 2 - 28, {
        align: "center",
        size: 16,
        bold: true,
        tone: color.text,
      });
      c.shadowBlur = 0;
    }
  },
  facts(v) {
    const d = get(v, "d");
    const lambda = get(v, "wavelength");
    return [
      [t.maxima, String(maximaBetween(d, lambda))],
      [t.minima, String(minimaBetween(d, lambda))],
      [t.ratio, num(d / lambda)],
    ];
  },
  missions: missions(
    t.missions,
    (v) => maximaBetween(get(v, "d"), get(v, "wavelength")) === 7,
    (v) => minimaBetween(get(v, "d"), get(v, "wavelength")) === 4,
  ),
};

export default ripple;
