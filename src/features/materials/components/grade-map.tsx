import type * as React from "react";
import { chapterAnchor, gradeAnchor } from "../domain/materials";
import type { MaterialGrade } from "../domain/types";
import { materialsCopy as t } from "../messages";

/**
 * Each grade's chapters stand on a curve from that grade's own physics, one
 * column each. Heights are shares of the plot, 0 at the top; `x` runs over
 * the plot's width, 0 to 1, with `n` columns.
 */
const CURVES: Record<
  MaterialGrade["grade"],
  { y: (x: number, n: number) => number; from: (n: number) => number }
> = {
  // Thrown at an angle: even steps across, t² up and down.
  10: { y: (x) => 0.12 + 0.76 * (2 * x - 1) ** 2, from: () => 0 },
  // Half a wavelength per column, so neighbours are crest and trough.
  11: { y: (x, n) => 0.5 - 0.36 * Math.sin(Math.PI * n * x), from: () => 0 },
  // One half-life per column.
  12: {
    y: (x, n) => 0.9 - 0.78 * 2 ** -(x * n - 0.5),
    from: (n) => 0.5 / n,
  },
};

export function GradeMap({ grade }: { grade: MaterialGrade }) {
  const n = grade.chapters.length;
  const { y, from } = CURVES[grade.grade];
  // The wave runs past both edges, a wavelength more on the left to travel in.
  const [start, end] = grade.grade === 11 ? [-0.1 - 2 / n, 1.1] : [from(n), 1];
  const points = Array.from({ length: 161 }, (_, i) => {
    const x = start + ((end - start) * i) / 160;
    return `${(x * 100).toFixed(2)},${(y(x, n) * 100).toFixed(2)}`;
  }).join(" ");
  const topics = grade.chapters.reduce((sum, c) => sum + c.topics.length, 0);
  const title = `${gradeAnchor(grade.grade)}-title`;
  return (
    <div className="dark study-map" data-grade={grade.grade}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 id={title} className="study-title">
          {t.grade(grade.grade)}
        </h2>
        <p className="font-medium text-ink-muted text-sm">
          {t.gradeCount(n, topics)}
        </p>
      </div>
      <nav aria-label={t.mapNav(grade.grade)} className="study-plot">
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
          style={{ "--wave": `${200 / n}px` } as React.CSSProperties}
        >
          <polyline points={points} />
          <polyline points={points} className="study-plot-lit" />
        </svg>
        {grade.grade !== 11 && (
          <span aria-hidden className="study-runner">
            <span>
              <i />
            </span>
          </span>
        )}
        <ol style={{ "--n": n } as React.CSSProperties}>
          {grade.chapters.map((c, i) => (
            <li key={c.slug}>
              <a href={`#${chapterAnchor(grade.grade, c.slug)}`}>
                <span className="study-stop-lane">
                  <span
                    className="study-stop"
                    style={
                      {
                        "--y": `${(y((i + 0.5) / n, n) * 100).toFixed(2)}%`,
                        "--away": `${(100 - y((i + 0.5) / n, n) * 100).toFixed(2)}%`,
                      } as React.CSSProperties
                    }
                  >
                    <span className="num">{i + 1}</span>
                  </span>
                </span>
                <span className="study-stop-name">{c.title}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <p className="text-ink-muted text-xs">{t.mapCaption[grade.grade]}</p>
    </div>
  );
}
