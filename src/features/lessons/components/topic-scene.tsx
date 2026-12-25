import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { Topic } from "../domain/topic";

/**
 * One small physics experiment per topic, 320 × 120, so a list of lessons
 * reads as a collection (07 §3.4). Drawn on the server, moved by CSS only
 * (styles/student.css): still on a card until it is hovered or focused,
 * always moving with `live`. `seed` varies the drawing and the tone, so
 * neighbouring lessons of one chapter do not look the same.
 */

/** Numbers for CSS custom properties. */
const vars = (v: Record<`--${string}`, string | number>) => v as CSSProperties;
const n = (x: number) => Math.round(x * 10) / 10;

const line = "st-line";
const quiet = "st-quiet";
const hot = "st-hot";

function points(
  count: number,
  at: (u: number) => readonly [number, number],
): string {
  return Array.from({ length: count + 1 }, (_, i) => {
    const [x, y] = at(i / count);
    return `${n(x)} ${n(y)}`;
  }).join(" ");
}

/** A mass on a spring writes its own x(t) graph on moving paper. */
function Oscillation({ v }: { v: number }) {
  const a = 30;
  const wave = [84, 62, 110][v] as number;
  // The paper moves right one wavelength per period; the pen sits at x = 70.
  const graph = points(96, (u) => {
    const d = -wave + u * (260 + wave);
    return [d, 64 + a * Math.cos((2 * Math.PI * d) / wave)];
  });
  return (
    <>
      <path d="M44 4H96" className={quiet} strokeWidth={4} />
      <path d="M70 64H320" className={quiet} strokeDasharray="2 6" />
      <svg
        x={70}
        width={250}
        height={120}
        overflow="hidden"
        role="presentation"
      >
        <polyline
          points={graph}
          className={cn(line, "st-paper")}
          strokeWidth={3}
          style={vars({ "--d": `${wave}px` })}
        />
      </svg>
      <g className="st-spring">
        <path
          d="M70 4V10L58 15L82 23L58 31L82 39L58 47L82 55L58 63L70 68V94"
          className={line}
          strokeWidth={2.5}
        />
      </g>
      <circle
        cx={70}
        cy={64}
        r={12}
        className={cn(hot, "st-bob")}
        style={vars({ "--a": `${a}px` })}
      />
    </>
  );
}

/** Two sources in step: ripples, and the lines where crests always meet. */
function Wave({ v }: { v: number }) {
  const gap = [48, 36, 60][v] as number;
  const step = 24;
  const sources = [160 - gap, 160 + gap];
  // |d1 − d2| = kλ: hyperbolas with the sources as foci.
  const maxima = [-1, 0, 1].map((k) => {
    const a = (k * step) / 2;
    const b = Math.sqrt(gap * gap - a * a);
    return points(10, (u) => {
      const y = u * 116;
      return [160 + a * Math.sqrt(1 + (y / b) ** 2), 116 - y];
    });
  });
  return (
    <>
      {sources.map((x) =>
        [0, 1, 2, 3, 4, 5].map((i) => (
          <circle
            key={`${x}-${i}`}
            cx={x}
            cy={116}
            r={i * step + 12}
            className={cn(line, "st-ripple")}
            strokeWidth={2}
            opacity={0.85 - i * 0.13}
            style={vars({
              "--r": `${i * step}px`,
              "--r2": `${(i + 1) * step}px`,
            })}
          />
        )),
      )}
      {maxima.map((p) => (
        <polyline
          key={p}
          points={p}
          className="st-hot-line"
          strokeWidth={3}
          strokeDasharray="0.1 8"
        />
      ))}
      {sources.map((x) => (
        <circle key={x} cx={x} cy={116} r={6} className={hot} />
      ))}
    </>
  );
}

/** Electrons leave the short (−) plate, cross the resistor, return to +. */
function Current({ v }: { v: number }) {
  const x = [118, 160, 202][v] as number;
  const loop = "M168 96H270V26H50V96H152";
  return (
    <>
      <path d={loop} className={line} strokeWidth={3} />
      <path
        d={loop}
        className="st-hot-line st-flow"
        strokeWidth={8}
        strokeDasharray="0.1 23.9"
      />
      <rect
        x={x - 32}
        y={14}
        width={64}
        height={24}
        rx={3}
        className={cn(line, "st-block")}
        strokeWidth={3}
      />
      {/* + long plate on the left, − short plate on the right */}
      <path d="M152 76V116" className={line} strokeWidth={3} />
      <path d="M168 86V106" className={line} strokeWidth={7} />
      <circle cx={270} cy={62} r={17} className="st-lamp" />
      <path d="M258 50L282 74M282 50L258 74" className={line} strokeWidth={3} />
    </>
  );
}

/** Field lines leave + and end on −: in the plane, arcs through both. */
function Electric({ v }: { v: number }) {
  const h = [66, 78, 54][v] as number;
  const arcs = [70, 90, 150].flatMap((r) =>
    r < h ? [] : [0, 1].map((sweep) => ({ r, sweep })),
  );
  return (
    <>
      {arcs.map(({ r, sweep }) => (
        <path
          key={`${r}-${sweep}`}
          d={`M${160 - h} 60A${r} ${r} 0 0 ${sweep} ${160 + h} 60`}
          className={cn(line, "st-flow")}
          strokeWidth={2.5}
          strokeDasharray="14 10"
        />
      ))}
      <path
        d={`M${160 - h} 60H${160 + h}`}
        className={cn(line, "st-flow")}
        strokeWidth={2.5}
        strokeDasharray="14 10"
      />
      <path
        d={`M${160 - h} 60H0M${160 + h} 60H320M${160 - h} 60L${60 - h} 4M${160 - h} 60L${60 - h} 116M${160 + h} 60L${260 + h} 4M${160 + h} 60L${260 + h} 116`}
        className={quiet}
        strokeWidth={2}
        strokeDasharray="14 10"
      />
      <circle cx={160 - h} cy={60} r={17} className={hot} />
      <circle cx={160 + h} cy={60} r={17} className="st-solid" />
      <path
        d={`M${152 - h} 60H${168 - h}M${160 - h} 52V68`}
        className="st-on-hot"
        strokeWidth={3.5}
      />
      <path
        d={`M${152 + h} 60H${168 + h}`}
        className="st-on-solid"
        strokeWidth={3.5}
      />
    </>
  );
}

/** A bar magnet: lines go from N to S outside it. */
function Magnetic({ v }: { v: number }) {
  const h = [52, 44, 60][v] as number;
  return (
    <>
      {[0.7, 1.15, 1.7].flatMap((k) =>
        [-1, 1].map((side) => {
          const [dx, y] = [n(44 * k), n(60 + side * 58 * k)];
          return (
            <path
              key={`${k}-${side}`}
              // From N (left) round to S (right).
              d={`M${160 - h} 60C${n(160 - h - dx)} ${y} ${n(160 + h + dx)} ${y} ${160 + h} 60`}
              className={cn(line, "st-flow")}
              strokeWidth={2.5}
              strokeDasharray="14 10"
            />
          );
        }),
      )}
      <path
        d={`M${160 - h} 54C${110 - h} 40 ${70 - h} 20 ${50 - h} 0M${160 - h} 66C${110 - h} 80 ${70 - h} 100 ${50 - h} 120M${160 + h} 54C${210 + h} 40 ${250 + h} 20 ${270 + h} 0M${160 + h} 66C${210 + h} 80 ${250 + h} 100 ${270 + h} 120`}
        className={quiet}
        strokeWidth={2}
        strokeDasharray="14 10"
      />
      <rect x={160 - h} y={46} width={h} height={28} className={hot} />
      <rect x={160} y={46} width={h} height={28} className="st-solid" />
      <path
        d={`M${154 - h / 2} 67V53L${166 - h / 2} 67V53`}
        className="st-on-hot"
        strokeWidth={3}
      />
      <path
        d={`M${166 + h / 2} 55C${162 + h / 2} 51 ${154 + h / 2} 52 ${154 + h / 2} 56C${154 + h / 2} 61 ${166 + h / 2} 59 ${166 + h / 2} 64C${166 + h / 2} 69 ${157 + h / 2} 69 ${154 + h / 2} 65`}
        className="st-on-solid"
        strokeWidth={3}
      />
    </>
  );
}

/** White light through a prism: red bends least, violet most. */
const SPECTRUM = [
  "stroke-racer-0",
  "stroke-racer-1",
  "stroke-racer-2",
  "stroke-racer-3",
  "stroke-racer-5",
  "stroke-racer-6",
];
function Optics({ v }: { v: number }) {
  const spread = [7, 9, 5][v] as number;
  return (
    <g transform={v === 1 ? "matrix(-1 0 0 1 320 0)" : undefined}>
      <path d="M0 96L133 62" className="st-white" strokeWidth={4} />
      {SPECTRUM.map((c, i) => (
        <path
          key={c}
          d={`M133 62L${n(181 + i * 0.9)} ${n(55 + i * 2.2)}L330 ${n(76 + i * (spread + 2))}`}
          className={cn(c, "st-ray")}
          strokeWidth={n(4 + spread * 0.35)}
          strokeLinecap="butt"
          style={vars({ "--i": i })}
        />
      ))}
      <path
        d="M160 14L212 104H108Z"
        className={cn(line, "st-glass")}
        strokeWidth={3}
        strokeLinejoin="round"
      />
    </g>
  );
}

/** Isotherms of an ideal gas, pV = const: the hotter, the further out. */
function Thermal({ v }: { v: number }) {
  const k = [900, 2200, 4200];
  const isotherm = (c: number) =>
    points(24, (u) => {
      const x = c / 92 + (190 - c / 92) * u ** 1.6;
      return [70 + x, 106 - c / x];
    });
  const c = k[v] as number;
  const x = Math.sqrt(c * 2);
  return (
    <>
      <path d="M70 8V106H270" className={quiet} strokeWidth={3} />
      {k.map((c, i) => (
        <polyline
          key={c}
          points={isotherm(c)}
          pathLength={1}
          className={cn(line, "st-draw")}
          strokeWidth={i === v ? 4 : 2.5}
          opacity={0.4 + i * 0.25}
          style={vars({ "--i": i })}
        />
      ))}
      <path
        d={`M70 ${n(106 - c / x)}H${n(70 + x)}V106`}
        className={quiet}
        strokeWidth={2}
        strokeDasharray="3 5"
      />
      <circle cx={n(70 + x)} cy={n(106 - c / x)} r={7} className={hot} />
    </>
  );
}

/** Alpha decay: two protons and two neutrons leave a heavy nucleus. */
function Nuclear({ v }: { v: number }) {
  const spots = Array.from({ length: 19 }, (_, i) => {
    const r = 8.6 * Math.sqrt(i);
    const t = i * 2.4 + v;
    return [n(112 + r * Math.cos(t)), n(60 + r * Math.sin(t)), i] as const;
  });
  const angle = [-12, 0, 12][v] as number;
  return (
    <>
      <g transform={`rotate(${angle} 112 60)`}>
        <path
          d="M160 60H300"
          className={quiet}
          strokeWidth={2.5}
          strokeDasharray="3 8"
        />
        <g className="st-alpha">
          <circle cx={222} cy={54} r={8.5} className={hot} />
          <circle cx={236} cy={66} r={8.5} className={hot} />
          <circle cx={236} cy={52} r={8.5} className="st-solid" />
          <circle cx={222} cy={67} r={8.5} className="st-solid" />
        </g>
      </g>
      <g className="st-nucleus">
        {spots.map(([x, y, i]) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={8.5}
            className={i % 5 < 2 ? hot : "st-solid"}
          />
        ))}
      </g>
    </>
  );
}

/** A projectile photographed at equal time steps, with vx and vy. */
function Kinematics({ v }: { v: number }) {
  const h = [84, 66, 96][v] as number;
  const at = (u: number) => [40 + 240 * u, 108 - 4 * h * u * (1 - u)] as const;
  return (
    <>
      <path d="M16 116H304" className={quiet} strokeWidth={3} />
      <polyline
        points={points(32, at)}
        className={quiet}
        strokeWidth={2}
        strokeDasharray="2 6"
      />
      {[0, 1, 2, 3, 5, 6, 7, 8].map((i) => {
        const [x, y] = at(i / 8);
        return (
          <circle
            key={i}
            cx={n(x)}
            cy={n(y)}
            r={6}
            className="st-solid"
            opacity={0.45}
          />
        );
      })}
      {/* At the top only the horizontal velocity is left. */}
      <path
        d={`M160 ${108 - h}H206M197 ${101 - h}L206 ${108 - h}L197 ${115 - h}`}
        className={cn(line, "st-still-only")}
        strokeWidth={3}
      />
      <g className="st-fly-x">
        <circle
          cx={160}
          cy={108 - h}
          r={9}
          className={cn(hot, "st-fly-y")}
          style={vars({ "--h": `${h}px` })}
        />
      </g>
    </>
  );
}

/** A block at rest on a slope: P straight down, N normal, friction up it. */
function Dynamics({ v }: { v: number }) {
  const deg = [24, 29, 20][v] as number;
  const a = (deg * Math.PI) / 180;
  const p = 56;
  // Slope from (60,110) rising to the right; block centre 14 above it.
  const cx = 60 + 104 * Math.cos(a) - 14 * Math.sin(a);
  const cy = 110 - 104 * Math.sin(a) - 14 * Math.cos(a);
  const force = (dx: number, dy: number, i: number, c: string) => {
    const len = Math.hypot(dx, dy);
    const [ux, uy] = [dx / len, dy / len];
    const [x, y] = [cx + dx, cy + dy];
    return (
      <path
        d={`M${n(cx)} ${n(cy)}L${n(x)} ${n(y)}M${n(x - 9 * ux - 6 * uy)} ${n(y - 9 * uy + 6 * ux)}L${n(x)} ${n(y)}L${n(x - 9 * ux + 6 * uy)} ${n(y - 9 * uy - 6 * ux)}`}
        className={cn(c, "st-force")}
        strokeWidth={3.5}
        strokeLinejoin="round"
        style={{
          ...vars({ "--i": i }),
          transformOrigin: `${n(cx)}px ${n(cy)}px`,
        }}
      />
    );
  };
  const [sin, cos] = [Math.sin(a), Math.cos(a)];
  return (
    <>
      <path
        d={`M60 110H250V${n(110 - 190 * Math.tan(a))}Z`}
        className={cn(quiet, "st-glass")}
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <rect
        x={n(cx - 20)}
        y={n(cy - 14)}
        width={40}
        height={28}
        rx={5}
        className={cn(line, "st-block")}
        strokeWidth={3}
        transform={`rotate(${-deg} ${n(cx)} ${n(cy)})`}
      />
      {force(0, p, 0, "st-hot-line")}
      {force(-p * cos * sin, -p * cos * cos, 1, line)}
      {force(p * sin * cos, -p * sin * sin, 2, line)}
      <circle cx={n(cx)} cy={n(cy)} r={4} className={hot} />
    </>
  );
}

/** A ball in a bowl: potential and kinetic energy trade, the sum stays. */
function Energy({ v }: { v: number }) {
  const b = [72, 58, 80][v] as number;
  const bowl = points(28, (u) => {
    const x = u * 2.3 - 1.15;
    return [118 + 78 * x, 104 - b * x * x];
  });
  const bar = (x: number, c: string) => (
    <>
      <rect
        x={x}
        y={16}
        width={22}
        height={92}
        rx={6}
        className="st-well"
        stroke="none"
      />
      <rect x={x} y={16} width={22} height={92} rx={6} className={c} />
    </>
  );
  return (
    <>
      <polyline points={bowl} className={line} strokeWidth={3.5} />
      <path
        d={`M40 ${104 - b}H196`}
        className={quiet}
        strokeWidth={2}
        strokeDasharray="3 6"
      />
      <g className="st-roll-x">
        <circle
          cx={118}
          cy={94}
          r={10}
          className={cn(hot, "st-roll-y")}
          style={vars({ "--h": `${-b}px` })}
        />
      </g>
      {bar(236, "st-hot st-potential")}
      {bar(268, "st-solid st-kinetic")}
    </>
  );
}

/** The answer sheet of the exam, a few bubbles filled in. */
function Review({ v }: { v: number }) {
  const picks = [2, 0, 3, 1, 1, 3, 0, 2, 1, 2, 3, 0].map((p) => (p + v) % 4);
  return picks.map((pick, q) => {
    const x = 40 + Math.floor(q / 4) * 88;
    const y = 21 + (q % 4) * 26;
    return (
      // biome-ignore lint/suspicious/noArrayIndexKey: a fixed drawing
      <g key={q}>
        {[0, 1, 2, 3].map((o) => (
          <circle
            key={o}
            cx={x + o * 19}
            cy={y}
            r={7}
            className={quiet}
            strokeWidth={2}
          />
        ))}
        {q < 9 && (
          <circle
            cx={x + pick * 19}
            cy={y}
            r={8}
            className={cn(hot, "st-fill")}
            style={vars({ "--i": q })}
          />
        )}
      </g>
    );
  });
}

/** Planets: the further out, the slower (T² ∝ r³). */
function General({ v }: { v: number }) {
  return (
    <>
      {[30, 52, 90, 140].map((r, i) => (
        <g key={r}>
          <circle cx={160} cy={60} r={r} className={quiet} strokeWidth={2} />
          <g
            className="st-orbit"
            style={vars({
              "--t": `${n(4 * (r / 30) ** 1.5)}s`,
              "--from": `${(i * 100 + v * 60 + 200) % 360}deg`,
            })}
          >
            <circle
              cx={160 + r}
              cy={60}
              r={5 + (i % 3) * 2}
              className="st-solid"
            />
          </g>
        </g>
      ))}
      <circle cx={160} cy={60} r={14} className={hot} />
    </>
  );
}

type Tone = "ink" | "teal" | "sun" | "peach" | "green";

/** Drawing and tones per topic; the first tone is the topic's own. */
const SCENES: Record<
  Topic,
  { Art: (p: { v: number }) => ReactNode; tones: readonly [Tone, Tone, Tone] }
> = {
  oscillation: { Art: Oscillation, tones: ["teal", "ink", "sun"] },
  wave: { Art: Wave, tones: ["ink", "teal", "green"] },
  current: { Art: Current, tones: ["sun", "ink", "teal"] },
  electric: { Art: Electric, tones: ["sun", "teal", "ink"] },
  magnetic: { Art: Magnetic, tones: ["peach", "ink", "teal"] },
  // Only the dark room shows a spectrum.
  optics: { Art: Optics, tones: ["ink", "ink", "ink"] },
  thermal: { Art: Thermal, tones: ["peach", "sun", "ink"] },
  nuclear: { Art: Nuclear, tones: ["green", "ink", "peach"] },
  kinematics: { Art: Kinematics, tones: ["green", "teal", "ink"] },
  dynamics: { Art: Dynamics, tones: ["teal", "sun", "green"] },
  energy: { Art: Energy, tones: ["sun", "green", "ink"] },
  review: { Art: Review, tones: ["ink", "teal", "peach"] },
  general: { Art: General, tones: ["ink", "teal", "sun"] },
};

export function TopicScene({
  topic,
  seed = 0,
  live = false,
  bare = false,
  className,
}: {
  topic: Topic;
  /** Usually the lesson id. */
  seed?: number;
  /** Always moving: one per screen, on the hero. */
  live?: boolean;
  /** No surface of its own: drawn straight on an ink hero. */
  bare?: boolean;
  className?: string;
}) {
  const { Art, tones } = SCENES[topic];
  const v = Math.abs(seed) % 3;
  const tone = bare ? "ink" : (tones[v] as Tone);
  return (
    <span
      aria-hidden
      className={cn(
        "st-scene block overflow-hidden",
        `st-tone-${tone}`,
        // Ink is a night scene in both themes.
        tone === "ink" && "dark",
        !bare && "st-paper-bg",
        live && "st-live",
        className,
      )}
    >
      <svg
        viewBox="0 0 320 120"
        fill="none"
        strokeLinecap="round"
        preserveAspectRatio="xMidYMid slice"
        role="presentation"
        className="block size-full"
      >
        <Art v={v} />
      </svg>
    </span>
  );
}
