import { cn } from "@/lib/utils";
import { sparklinePoints } from "../domain/sparkline";
import { formatRating, ratingCopy } from "../messages";

const W = 160;
const H = 40;

/**
 * Server-rendered SVG line of the latest ratings (07 §5.1): no chart JS on
 * the dashboard. Screen readers get the values as text.
 */
export function RatingSparkline({
  values,
  className,
}: {
  values: readonly number[];
  className?: string;
}) {
  if (values.length < 2) return null;
  const points = sparklinePoints(values, W, H, 4);
  const pairs = points.split(" ");
  const last = pairs.at(-1)?.split(",");
  const first = pairs[0]?.split(",");
  // The area under the line, closed along the bottom edge.
  const area =
    first && last ? `${first[0]},${H} ${points} ${last[0]},${H}` : null;
  return (
    <svg
      role="img"
      aria-label={ratingCopy.sparkline(values.map(formatRating).join(", "))}
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      className={cn("st-trace h-10 w-full text-primary", className)}
    >
      {[0.25, 0.5, 0.75].map((y) => (
        <path
          key={y}
          d={`M0 ${H * y}H${W}`}
          className="stroke-border"
          strokeWidth="1"
          strokeDasharray="2 5"
          vectorEffect="non-scaling-stroke"
        />
      ))}
      {area && <polygon points={area} fill="currentColor" opacity="0.14" />}
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      {last && (
        // A round-capped dot that stays round under preserveAspectRatio="none".
        <line
          x1={last[0]}
          y1={last[1]}
          x2={last[0]}
          y2={last[1]}
          strokeWidth="11"
          className="stroke-accent"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      )}
    </svg>
  );
}
