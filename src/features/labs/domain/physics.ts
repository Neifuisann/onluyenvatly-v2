/**
 * The physics behind the experiments on the theory pages (B-17). Pure, SI
 * units unless a name says otherwise; the drawings only place what these
 * functions return.
 */

export const TAU = 2 * Math.PI;

// ───────────── Oscillators ─────────────

export const springPeriod = (m: number, k: number) => TAU * Math.sqrt(m / k);

/** x(t) = A·cos(2πt/T): let go at the amplitude. */
export const shm = (amplitude: number, period: number, t: number) =>
  amplitude * Math.cos((TAU * t) / period);

/** T = 2π√(l/g), the school formula, for small angles. */
export const pendulumPeriod = (l: number, g: number) => TAU * Math.sqrt(l / g);

/** The real period at any angle: Gauss's arithmetic–geometric mean. */
export function pendulumTruePeriod(l: number, g: number, angle: number) {
  let a = 1;
  let b = Math.cos(angle / 2);
  for (let i = 0; i < 6; i++) [a, b] = [(a + b) / 2, Math.sqrt(a * b)];
  return pendulumPeriod(l, g) / a;
}

export type Swing = { period: number; at: (t: number) => number };

/** θ″ = −(g/l)·sin θ over one period, by Runge–Kutta; then it repeats. */
export function pendulumSwing(l: number, g: number, angle: number): Swing {
  const period = pendulumTruePeriod(l, g, angle);
  const steps = 240;
  const h = period / steps;
  const pull = (x: number) => -(g / l) * Math.sin(x);
  const table = [angle];
  let x = angle;
  let v = 0;
  for (let i = 0; i < steps; i++) {
    const k1 = pull(x);
    const k2 = pull(x + (h / 2) * v);
    const k3 = pull(x + (h / 2) * v + (h * h * k1) / 4);
    const k4 = pull(x + h * v + (h * h * k2) / 2);
    x += h * v + (h * h * (k1 + k2 + k3)) / 6;
    v += (h * (k1 + 2 * k2 + 2 * k3 + k4)) / 6;
    table.push(x);
  }
  return {
    period,
    at: (t) => {
      const s = ((((t % period) + period) % period) / period) * steps;
      const i = Math.min(steps - 1, Math.floor(s));
      const a = table[i] ?? angle;
      return a + ((table[i + 1] ?? angle) - a) * (s - i);
    },
  };
}

// ───────────── Falling and collisions ─────────────

export const fallTime = (h: number, g: number) => Math.sqrt((2 * h) / g);
export const fallSpeed = (h: number, g: number) => Math.sqrt(2 * g * h);

/** Speeds after a head-on collision; `e` = 1 elastic, 0 they stick. */
export function collide(
  m1: number,
  v1: number,
  m2: number,
  v2: number,
  e: number,
): [number, number] {
  const common = (m1 * v1 + m2 * v2) / (m1 + m2);
  const push = (e * (v1 - v2)) / (m1 + m2);
  return [common - m2 * push, common + m1 * push];
}

// ───────────── Waves ─────────────

/** A whisker, so 6 / 1.5 counts as exactly 4. */
const EPS = 1e-9;

/** Points of strongest vibration between two in-phase sources `d` apart. */
export const maximaBetween = (d: number, wavelength: number) =>
  2 * Math.max(0, Math.ceil(d / wavelength - EPS) - 1) + 1;

/** Points that stay still between them. */
export const minimaBetween = (d: number, wavelength: number) =>
  2 * Math.max(0, Math.ceil(d / wavelength - 0.5 - EPS));

/** i = λD/a in mm, from nm, m and mm. */
export const fringeSpacing = (nm: number, metres: number, mm: number) =>
  (nm * metres) / mm / 1000;

/** Brightness 0–1 at `x` mm from the middle of the screen. */
export const fringe = (x: number, spacing: number) =>
  Math.cos((Math.PI * x) / spacing) ** 2;

/** How many half waves fit on a string fixed at both ends; not rounded. */
export const halfWaves = (length: number, speed: number, f: number) =>
  (2 * length * f) / speed;

/** A standing wave forms only when a whole number of half waves fits. */
export function resonance(n: number): { loops: number; on: boolean } {
  const loops = Math.max(1, Math.round(n));
  return { loops, on: Math.abs(n - loops) < 0.03 };
}

/** The colour of visible light, 0–255 each (Bruton's approximation). */
export function lightColor(nm: number): [number, number, number] {
  const ramp = (from: number, to: number) => (nm - from) / (to - from);
  let rgb: [number, number, number] = [0, 0, 0];
  if (nm < 440) rgb = [1 - ramp(380, 440), 0, 1];
  else if (nm < 490) rgb = [0, ramp(440, 490), 1];
  else if (nm < 510) rgb = [0, 1, 1 - ramp(490, 510)];
  else if (nm < 580) rgb = [ramp(510, 580), 1, 0];
  else if (nm < 645) rgb = [1, 1 - ramp(580, 645), 0];
  else rgb = [1, 0, 0];
  // The eye fades at both ends of the spectrum.
  const fade =
    nm < 420
      ? 0.4 + 0.6 * ramp(380, 420)
      : nm > 700
        ? 0.4 + 0.6 * (1 - ramp(700, 780))
        : 1;
  return rgb.map((c) => Math.round(255 * (c * fade) ** 0.8)) as [
    number,
    number,
    number,
  ];
}

// ───────────── Decay ─────────────

/** N = N₀·2^(−t/T), as a share of N₀. */
export const leftAfter = (t: number, halfLife: number) => 2 ** (-t / halfLife);

/**
 * When each of `count` nuclei decays, in half-lives: random like the real
 * thing, but the same for a given `seed`.
 */
export function decayTimes(count: number, seed: number): number[] {
  let s = seed >>> 0;
  return Array.from({ length: count }, () => {
    // mulberry32
    s = (s + 0x6d2b79f5) >>> 0;
    let r = Math.imul(s ^ (s >>> 15), 1 | s);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    const u = ((r ^ (r >>> 14)) >>> 0) / 2 ** 32;
    return -Math.log2(1 - u);
  });
}

// ───────────── Khí lí tưởng ─────────────

export const GAS_R = 8.31;
const BOLTZMANN = 1.38e-23;

/** pV = nRT, with V in litres: the pressure in kPa. */
export const gasPressure = (n: number, kelvin: number, litres: number) =>
  (n * GAS_R * kelvin) / litres;

/** Mean kinetic energy of a molecule, 3/2 kT, in 10⁻²¹ J. */
export const molecularEnergy = (kelvin: number) =>
  1.5 * BOLTZMANN * kelvin * 1e21;

// ───────────── Sự chuyển thể ─────────────

/** Water, in J/(kg·K) and J/kg, as in the grade 12 textbook. */
export const WATER = {
  start: -20,
  ice: 2100,
  liquid: 4200,
  fusion: 3.34e5,
  vapour: 2.26e6,
} as const;

export type Heating = {
  /** Seconds until: 0 °C, all melted, boiling, all vapour. */
  warm: number;
  melted: number;
  boiling: number;
  gone: number;
  /** J, from the start to the last drop. */
  heat: number;
  at: (seconds: number) => {
    celsius: number;
    /** 0…1 of the ice that has melted, of the water that has boiled away. */
    melt: number;
    boil: number;
  };
};

/** `mass` kg of ice at −20 °C on a heater of `power` W, nothing lost. */
export function heatWater(mass: number, power: number): Heating {
  const time = (joulesPerKg: number) => (mass * joulesPerKg) / power;
  const warm = time(-WATER.start * WATER.ice);
  const melted = warm + time(WATER.fusion);
  const boiling = melted + time(100 * WATER.liquid);
  const gone = boiling + time(WATER.vapour);
  const part = (s: number, from: number, to: number) =>
    Math.min(1, Math.max(0, (s - from) / (to - from)));
  return {
    warm,
    melted,
    boiling,
    gone,
    heat: gone * power,
    at: (s) => ({
      celsius:
        WATER.start * (1 - part(s, 0, warm)) + 100 * part(s, melted, boiling),
      melt: part(s, warm, melted),
      boil: part(s, boiling, gone),
    }),
  };
}
