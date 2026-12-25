/** A canvas in CSS pixels with the stage's colours (the dark theme's). */
export type Pen = {
  c: CanvasRenderingContext2D;
  w: number;
  h: number;
  color: Record<
    "main" | "sun" | "text" | "quiet" | "line" | "stage" | "danger",
    string
  >;
  font: string;
};

const TOKENS = {
  main: "--primary",
  sun: "--accent",
  text: "--ink-foreground",
  quiet: "--ink-muted",
  line: "--input",
  stage: "--ink",
  danger: "--danger",
} as const;

export function penColors(el: Element): Pen["color"] {
  const style = getComputedStyle(el);
  return Object.fromEntries(
    Object.entries(TOKENS).map(([k, v]) => [k, style.getPropertyValue(v)]),
  ) as Pen["color"];
}

export function line(
  { c }: Pen,
  points: readonly (readonly [number, number])[],
  color: string,
  width = 2,
  dash: number[] = [],
) {
  c.beginPath();
  points.forEach(([x, y], i) => {
    if (i) c.lineTo(x, y);
    else c.moveTo(x, y);
  });
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineJoin = "round";
  c.lineCap = "round";
  c.setLineDash(dash);
  c.stroke();
  c.setLineDash([]);
}

/**
 * Light is painted once per colour and size and then stamped: shadows and
 * gradients made anew on every frame would not hold 60 fps on a weak phone.
 */
const stamps = new Map<string, HTMLCanvasElement>();

function stamp(kind: "ball" | "glow", color: string, size: number) {
  const key = `${kind} ${size} ${color}`;
  const known = stamps.get(key);
  if (known) return known;
  const el = document.createElement("canvas");
  el.width = size;
  el.height = size;
  const g = el.getContext("2d");
  const half = size / 2;
  if (g) {
    g.fillStyle = color;
    if (kind === "glow") {
      g.fillRect(0, 0, size, size);
      const fade = g.createRadialGradient(half, half, 0, half, half, half);
      fade.addColorStop(0, "rgb(0 0 0 / 0.75)");
      fade.addColorStop(0.3, "rgb(0 0 0 / 0.3)");
      fade.addColorStop(0.65, "rgb(0 0 0 / 0.07)");
      fade.addColorStop(1, "rgb(0 0 0 / 0)");
      g.globalCompositeOperation = "destination-in";
      g.fillStyle = fade;
    } else {
      g.beginPath();
      g.arc(half, half, half - 0.5, 0, 2 * Math.PI);
      g.fill();
      // Lit from the upper left, darker towards the rim away from it.
      const at = half * 0.66;
      const light = g.createRadialGradient(at, at, 0, at, at, size * 0.68);
      light.addColorStop(0, "rgb(255 255 255 / 0.85)");
      light.addColorStop(0.18, "rgb(255 255 255 / 0.4)");
      light.addColorStop(0.45, "rgb(255 255 255 / 0)");
      light.addColorStop(0.6, "rgb(0 0 0 / 0)");
      light.addColorStop(1, "rgb(0 0 0 / 0.5)");
      g.globalCompositeOperation = "source-atop";
      g.fillStyle = light;
    }
    g.fillRect(0, 0, size, size);
  }
  // The colours are the stage's few; young's spectrum never comes here.
  stamps.set(key, el);
  return el;
}

/** Light around something bright, added to what is behind it. */
export function glow(
  { c }: Pen,
  x: number,
  y: number,
  r: number,
  color: string,
  strength = 1,
) {
  const before = c.globalAlpha;
  c.globalAlpha = before * strength;
  c.globalCompositeOperation = "lighter";
  c.drawImage(stamp("glow", color, 64), x - r, y - r, 2 * r, 2 * r);
  c.globalCompositeOperation = "source-over";
  c.globalAlpha = before;
}

/** A ball lit from the upper left. */
export function ball(
  { c }: Pen,
  x: number,
  y: number,
  r: number,
  color: string,
) {
  const size = r > 10 ? 96 : r > 4 ? 40 : 20;
  c.drawImage(stamp("ball", color, size), x - r, y - r, 2 * r, 2 * r);
}

/** A line that comes out of the dark: its far end is the past. */
export function trail(
  pen: Pen,
  points: readonly (readonly [number, number])[],
  color: string,
  width = 3,
) {
  const { c } = pen;
  const parts = 16;
  const each = (points.length - 1) / parts;
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineJoin = "round";
  c.lineCap = "butt";
  for (let i = 0; i < parts; i++) {
    c.beginPath();
    for (let k = Math.floor(i * each); k <= Math.ceil((i + 1) * each); k++) {
      const p = points[k];
      if (p) c.lineTo(p[0], p[1]);
    }
    c.globalAlpha = ((i + 1) / parts) ** 1.5;
    c.stroke();
  }
  c.globalAlpha = 1;
}

/** The area between a line and `floor`, fading downwards. */
export function under(
  { c }: Pen,
  points: readonly (readonly [number, number])[],
  floor: number,
  color: string,
  strength = 0.16,
) {
  const first = points[0];
  const last = points.at(-1);
  if (!first || !last) return;
  c.beginPath();
  c.moveTo(first[0], floor);
  for (const [x, y] of points) c.lineTo(x, y);
  c.lineTo(last[0], floor);
  c.closePath();
  c.globalAlpha = strength;
  c.fillStyle = color;
  c.fill();
  c.globalAlpha = 1;
}

/** A solid block: light on its upper edge, shade on its lower half. */
export function block(
  pen: Pen,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  color: string,
) {
  const { c } = pen;
  box(pen, x, y, w, h, r, color);
  const shade = c.createLinearGradient(0, y, 0, y + h);
  shade.addColorStop(0, "rgb(255 255 255 / 0.38)");
  shade.addColorStop(0.35, "rgb(255 255 255 / 0)");
  shade.addColorStop(0.55, "rgb(0 0 0 / 0)");
  shade.addColorStop(1, "rgb(0 0 0 / 0.32)");
  c.fillStyle = shade;
  c.fill();
}

/** Ground or a rail: a bright edge over a fading body. */
export function ground(pen: Pen, x0: number, x1: number, y: number, deep = 16) {
  const { c, color } = pen;
  const body = c.createLinearGradient(0, y, 0, y + deep);
  body.addColorStop(0, "rgb(255 255 255 / 0.14)");
  body.addColorStop(1, "rgb(255 255 255 / 0)");
  c.fillStyle = body;
  c.fillRect(x0, y, x1 - x0, deep);
  line(
    pen,
    [
      [x0, y],
      [x1, y],
    ],
    color.quiet,
    1.5,
  );
}

/** A soft shadow lying on the ground under something. */
export function shadow({ c }: Pen, x: number, y: number, r: number, dark = 1) {
  c.save();
  c.translate(x, y);
  c.scale(1, 0.16);
  c.globalAlpha = 0.5 * dark;
  c.drawImage(stamp("glow", "black", 64), -r, -r, 2 * r, 2 * r);
  c.restore();
}

/** Text; "v_x" sets the letter after "_" as a subscript. */
export function label(
  { c, font, color }: Pen,
  text: string,
  x: number,
  y: number,
  {
    align = "left",
    size = 12,
    tone = color.quiet,
    bold = false,
  }: {
    align?: CanvasTextAlign;
    size?: number;
    tone?: string;
    bold?: boolean;
  } = {},
) {
  const face = (px: number) => `${bold ? 700 : 500} ${px}px ${font}`;
  c.font = face(size);
  c.textAlign = align;
  c.textBaseline = "middle";
  c.fillStyle = tone;
  if (!text.includes("_")) {
    c.fillText(text, x, y);
    return;
  }
  const parts = text.split(/_(.)/).map((part, i) => {
    c.font = face(i % 2 ? size * 0.72 : size);
    return { part, low: i % 2 === 1, wide: c.measureText(part).width };
  });
  const wide = parts.reduce((sum, p) => sum + p.wide, 0);
  let left =
    align === "right" ? x - wide : align === "center" ? x - wide / 2 : x;
  c.textAlign = "left";
  for (const p of parts) {
    c.font = face(p.low ? size * 0.72 : size);
    c.fillText(p.part, left, p.low ? y + size * 0.26 : y);
    left += p.wide;
  }
}

export function box(
  { c }: Pen,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number | number[],
  color: string,
) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = color;
  c.fill();
}

/** An arrow from (x, y), for velocities; nothing when it has no length. */
export function arrow(
  pen: Pen,
  x: number,
  y: number,
  dx: number,
  dy: number,
  color: string,
) {
  const length = Math.hypot(dx, dy);
  if (length < 3) return;
  const [ux, uy] = [dx / length, dy / length];
  const [tx, ty] = [x + dx, y + dy];
  line(
    pen,
    [
      [x, y],
      [tx, ty],
    ],
    color,
    3,
  );
  const s = 7;
  line(
    pen,
    [
      [tx - s * ux - s * 0.7 * uy, ty - s * uy + s * 0.7 * ux],
      [tx, ty],
      [tx - s * ux + s * 0.7 * uy, ty - s * uy - s * 0.7 * ux],
    ],
    color,
    3,
  );
}

/** A vector's name: a letter with a small arrow above it. */
export function vector(
  pen: Pen,
  name: string,
  x: number,
  y: number,
  tone: string,
  size = 14,
) {
  label(pen, name, x, y, { align: "center", size, tone, bold: true });
  const top = y - size * 0.68;
  const half = size * 0.36;
  line(
    pen,
    [
      [x - half, top],
      [x + half, top],
    ],
    tone,
    1.3,
  );
  line(
    pen,
    [
      [x + half - 2.6, top - 2.2],
      [x + half, top],
      [x + half - 2.6, top + 2.2],
    ],
    tone,
    1.3,
  );
}
