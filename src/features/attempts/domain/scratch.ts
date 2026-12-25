/**
 * The runner's scratch paper ("Nháp"): strokes as plain numbers, so drawing,
 * erasing, undo and the stored copy are testable without a screen. Pure,
 * apart from `addPoint`, which grows the stroke being drawn.
 */

/** x0, y0, x1, y1… in CSS pixels of the paper, on a half-pixel grid. */
export type Stroke = readonly number[];
export type Sheet = {
  strokes: readonly Stroke[];
  /** Earlier states, the latest last. */
  past: readonly (readonly Stroke[])[];
};
/** One sheet per question, by its position in the test. */
export type Sheets = Readonly<Record<number, Sheet>>;

export const EMPTY_SHEET: Sheet = { strokes: [], past: [] };
const MAX_UNDO = 50;
/** Points nearer than this add size, not shape. */
const MIN_STEP = 1.5;
/** One stroke's points; the pen goes on in a new stroke. */
export const MAX_STROKE_POINTS = 1500;

const snap = (v: number) => Math.round(v * 2) / 2;

/** Adds a point to the stroke being drawn, unless the pen has hardly moved. */
export function addPoint(stroke: number[], x: number, y: number): void {
  const n = stroke.length;
  if (
    n > 0 &&
    Math.hypot(x - (stroke[n - 2] as number), y - (stroke[n - 1] as number)) <
      MIN_STEP
  )
    return;
  stroke.push(snap(x), snap(y));
}

/**
 * SVG path through the stroke: a quadratic between the midpoints of
 * neighbouring points, so handwriting has no corners. A tap is a dot.
 */
export function strokePath(s: Stroke): string {
  const at = (i: number) => s[i] as number;
  const n = s.length;
  if (n < 2) return "";
  const start = `M${at(0)} ${at(1)}`;
  if (n === 2) return `${start}h.01`;
  let d = start;
  for (let i = 2; i < n - 2; i += 2)
    d += `Q${at(i)} ${at(i + 1)} ${(at(i) + at(i + 2)) / 2} ${(at(i + 1) + at(i + 3)) / 2}`;
  return `${d}L${at(n - 2)} ${at(n - 1)}`;
}

type Point = { x: number; y: number };

/** Distance from `p` to the segment `a`–`b`. */
function toSegment(p: Point, a: Point, b: Point): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  const t = len2
    ? Math.min(1, Math.max(0, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2))
    : 0;
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
}

function touches(s: Stroke, p: Point, radius: number): boolean {
  const at = (i: number): Point => ({
    x: s[i] as number,
    y: s[i + 1] as number,
  });
  for (let i = 0; i < s.length; i += 2)
    if (toSegment(p, at(i), at(Math.min(i + 2, s.length - 2))) <= radius)
      return true;
  return false;
}

/**
 * The strokes left after the eraser moved from `from` to `to`. It takes whole
 * strokes. The same array comes back when nothing was touched.
 */
export function eraseAlong(
  strokes: readonly Stroke[],
  from: Point,
  to: Point,
  radius: number,
): readonly Stroke[] {
  // A fast move skips pixels: look at every step of its way.
  const steps = Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / radius);
  const way = Array.from({ length: steps + 1 }, (_, i) => {
    const t = steps ? i / steps : 1;
    return { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t };
  });
  const left = strokes.filter((s) => !way.some((p) => touches(s, p, radius)));
  return left.length === strokes.length ? strokes : left;
}

/** A change that "Hoàn tác" can take back; no change, no step. */
export function edit(sheet: Sheet, strokes: readonly Stroke[]): Sheet {
  if (strokes === sheet.strokes) return sheet;
  return {
    strokes,
    past: [...sheet.past, sheet.strokes].slice(-MAX_UNDO),
  };
}

export function undo(sheet: Sheet): Sheet {
  const strokes = sheet.past.at(-1);
  return strokes ? { strokes, past: sheet.past.slice(0, -1) } : sheet;
}

/**
 * How much to shrink a drawing so all of it shows on paper of this size:
 * after turning the phone or making the paper smaller. Never enlarges.
 */
export function fitScale(
  strokes: readonly Stroke[],
  width: number,
  height: number,
): number {
  let right = 0;
  let bottom = 0;
  for (const s of strokes)
    for (let i = 0; i < s.length; i += 2) {
      right = Math.max(right, s[i] as number);
      bottom = Math.max(bottom, s[i + 1] as number);
    }
  if (width <= 0 || height <= 0) return 1;
  const margin = 4;
  return Math.min(
    1,
    right ? width / (right + margin) : 1,
    bottom ? height / (bottom + margin) : 1,
  );
}

/** Stored size per attempt, in characters; answers need the space more. */
export const MAX_STORED_CHARS = 400_000;
/** Copies of tests nobody submitted here go after two weeks. */
const KEEP_MS = 14 * 24 * 3600 * 1000;

/** The stored text, steps between points in half pixels; null if too big. */
export function encodeSheets(sheets: Sheets, now: number): string | null {
  const packed: Record<string, number[][]> = {};
  for (const [index, { strokes }] of Object.entries(sheets))
    if (strokes.length > 0)
      packed[index] = strokes.map((s) =>
        s.map((v, i) => Math.round((v - (i < 2 ? 0 : (s[i - 2] ?? 0))) * 2)),
      );
  const text = JSON.stringify({ at: now, sheets: packed });
  return text.length > MAX_STORED_CHARS ? null : text;
}

function parse(raw: string): Record<string, unknown> | null {
  try {
    const value: unknown = JSON.parse(raw);
    return value && typeof value === "object"
      ? (value as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

const isPacked = (s: unknown): s is number[] =>
  Array.isArray(s) &&
  s.length >= 2 &&
  s.length % 2 === 0 &&
  s.every((v) => Number.isSafeInteger(v));

/** Reads a stored copy; anything odd in it is left out. */
export function decodeSheets(raw: string | null, count: number): Sheets {
  const packed = raw ? parse(raw)?.sheets : null;
  if (!packed || typeof packed !== "object") return {};
  const out: Record<number, Sheet> = {};
  for (const [key, strokes] of Object.entries(packed)) {
    const index = Number(key);
    if (!Number.isInteger(index) || index < 0 || index >= count) continue;
    if (!Array.isArray(strokes)) continue;
    out[index] = {
      strokes: strokes.filter(isPacked).map((s) => {
        const points: number[] = [];
        s.forEach((v, i) => {
          points.push(v / 2 + (i < 2 ? 0 : (points[i - 2] as number)));
        });
        return points;
      }),
      past: [],
    };
  }
  return out;
}

export function isStale(raw: string, now: number): boolean {
  const at = parse(raw)?.at;
  return typeof at !== "number" || now - at > KEEP_MS;
}
