import { youngCopy as t } from "../copy/young";
import { fringe, fringeSpacing, lightColor } from "../domain/physics";
import { get, type Lab, missions, near, num, type Values } from "../kit";
import { box, label, line, under } from "../pen";

const SCREEN = 20;
/** The screen is worked out once per change, this many points across. */
const STRIP = 1200;
const spacingOf = (v: Values) =>
  fringeSpacing(get(v, "wavelength"), get(v, "distance"), get(v, "a"));
const fringesOn = (v: Values) =>
  2 * Math.floor(SCREEN / 2 / spacingOf(v) + 1e-9) + 1;

const young: Lab = {
  title: t.title,
  lead: t.lead,
  ratio: 0.58,
  still: true,
  params: [
    {
      key: "wavelength",
      label: t.wavelength,
      unit: "nm",
      min: 400,
      max: 750,
      step: 5,
      initial: 550,
    },
    {
      key: "a",
      label: t.a,
      unit: "mm",
      min: 0.3,
      max: 2,
      step: 0.1,
      initial: 0.5,
    },
    {
      key: "distance",
      label: t.distance,
      unit: "m",
      min: 1,
      max: 3,
      step: 0.1,
      initial: 2,
    },
  ],
  prepare(v) {
    const [r, g, b] = lightColor(get(v, "wavelength"));
    const spacing = spacingOf(v);
    const strip = document.createElement("canvas");
    strip.width = STRIP;
    strip.height = 32;
    const s = strip.getContext("2d");
    if (!s) return strip;
    for (let x = 0; x < STRIP; x++) {
      const bright = fringe(((x + 0.5) / STRIP - 0.5) * SCREEN, spacing) ** 1.2;
      s.fillStyle = `rgb(${r} ${g} ${b} / ${bright})`;
      s.fillRect(x, 0, 1, 32);
      // The brightest middle looks nearly white, as real light does.
      s.fillStyle = `rgb(255 255 255 / ${0.45 * bright ** 4})`;
      s.fillRect(x, 0, 1, 32);
    }
    const fade = s.createLinearGradient(0, 0, 0, 32);
    fade.addColorStop(0, "rgb(0 0 0 / 0)");
    fade.addColorStop(0.3, "rgb(0 0 0 / 1)");
    fade.addColorStop(0.7, "rgb(0 0 0 / 1)");
    fade.addColorStop(1, "rgb(0 0 0 / 0)");
    s.globalCompositeOperation = "destination-in";
    s.fillStyle = fade;
    s.fillRect(0, 0, STRIP, 32);
    return strip;
  },
  draw(pen, v, _time, ready) {
    const { c, w, h, color } = pen;
    const spacing = spacingOf(v);
    const [r, g, b] = lightColor(get(v, "wavelength"));
    const light = `rgb(${r} ${g} ${b})`;
    const strip = ready as HTMLCanvasElement;
    const top = h * 0.37;
    const tall = h * 0.3;
    const mm = (x: number) => (x / w - 0.5) * SCREEN;

    // From above: light passes two slits and spreads to the screen. The
    // plate stands farther off for a larger D, the slits apart for a larger a.
    const plate = top - (top - 14) * (get(v, "distance") / 3);
    const apart = 7 + get(v, "a") * 12;
    c.globalCompositeOperation = "lighter";
    const beam = c.createLinearGradient(0, plate, 0, top);
    beam.addColorStop(0, `rgb(${r} ${g} ${b} / 0.38)`);
    beam.addColorStop(1, `rgb(${r} ${g} ${b} / 0.05)`);
    for (const s of [-1, 1]) {
      c.beginPath();
      c.moveTo(w / 2 + (s * apart) / 2, plate);
      c.lineTo(0, top);
      c.lineTo(w, top);
      c.closePath();
      c.fillStyle = beam;
      c.fill();
    }
    c.fillStyle = `rgb(${r} ${g} ${b} / 0.4)`;
    c.fillRect(w / 2 - apart / 2 - 5, 0, apart + 10, plate);
    c.globalCompositeOperation = "source-over";
    const reach = Math.min(110, w * 0.2);
    for (const [a, z] of [
      [w / 2 - reach, w / 2 - apart / 2 - 2],
      [w / 2 - apart / 2 + 2, w / 2 + apart / 2 - 2],
      [w / 2 + apart / 2 + 2, w / 2 + reach],
    ] as const)
      box(pen, a, plate - 2.5, z - a, 5, 2, color.quiet);
    label(pen, t.slits, w / 2 + reach + 10, Math.max(12, plate), {
      tone: color.text,
    });

    c.fillStyle = "black";
    c.fillRect(0, top, w, tall);
    c.imageSmoothingQuality = "high";
    c.drawImage(strip, 0, top, w, tall);
    // Light spills a little beyond the screen's edges.
    c.globalCompositeOperation = "lighter";
    c.globalAlpha = 0.3;
    c.drawImage(strip, 0, top - tall * 0.45, w, tall * 1.9);
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";

    const base = h - 24;
    const rise = base - (top + tall) - 10;
    const curve = Array.from({ length: Math.ceil(w) + 1 }, (_, x) => [
      x,
      base - rise * fringe(mm(x), spacing),
    ]) as [number, number][];
    under(pen, curve, base, light, 0.22);
    line(pen, curve, light, 2);
    label(pen, t.screen, 12, top - 10, { tone: color.text });
    const px = (spacing / SCREEN) * w;
    const y = top + tall / 2;
    for (const [tone, width] of [
      [color.stage, 6],
      [color.text, 2],
    ] as const) {
      line(
        pen,
        [
          [w / 2, y],
          [w / 2 + px, y],
        ],
        tone,
        width,
      );
      for (const x of [w / 2, w / 2 + px])
        line(
          pen,
          [
            [x, y - 7],
            [x, y + 7],
          ],
          tone,
          width,
        );
    }
    c.shadowColor = color.stage;
    c.shadowBlur = 8;
    label(pen, "i", w / 2 + px / 2, y - 16, {
      align: "center",
      size: 18,
      bold: true,
      tone: color.text,
    });
    c.shadowBlur = 0;
    for (let k = -3; k <= 3; k++)
      if (Math.abs(k * px) < w / 2 - 8 && px > 18)
        label(pen, String(Math.abs(k)), w / 2 + k * px, base + 13, {
          align: "center",
        });
  },
  facts: (v) => [
    [t.spacing, `${num(spacingOf(v))} mm`],
    [t.fourth, `${num(4 * spacingOf(v), 1)} mm`],
    [t.count, String(fringesOn(v))],
  ],
  missions: missions(
    t.missions,
    (v) => near(spacingOf(v), 2, 0.05),
    (v) => get(v, "wavelength") >= 640 && fringesOn(v) >= 21,
  ),
};

export default young;
