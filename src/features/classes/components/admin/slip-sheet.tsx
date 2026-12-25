import { formatDateOnly, formatScore, vnDateKey } from "@/lib/dates";
import type { ReportScore, Slip, SlipLine } from "../../domain/report";
import { reportCopy, slipCopy as t } from "../../report-copy";

/** The score on a 0–10 scale, the class average as a tick. SVG, so it prints. */
function Scale({ line }: { line: SlipLine }) {
  if (line.cell.kind !== "score") return null;
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 10"
      preserveAspectRatio="none"
      className="h-2.5 w-full"
    >
      <rect y="2" width="100" height="6" className="fill-muted" />
      <rect
        y="2"
        width={line.cell.score * 10}
        height="6"
        className="fill-primary"
      />
      {line.classAverage !== null && (
        <line
          x1={line.classAverage * 10}
          x2={line.classAverage * 10}
          y1="0"
          y2="10"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
          className="stroke-foreground"
        />
      )}
    </svg>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-1.5">
      <dt className="text-muted-foreground">{label}:</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}

/**
 * "Phiếu kết quả" (B-04): one student, one A4 page, to hand to the parents.
 * Names no other student and carries no phone or date of birth.
 */
export function SlipSheet({
  slip,
  className,
  teacherName,
  period,
  score,
  now,
}: {
  slip: Slip;
  /** The class's name. */
  className: string;
  teacherName: string;
  period: string;
  score: ReportScore;
  now: Date;
}) {
  const [year = "", month = "", day = ""] = vnDateKey(now).split("-");
  return (
    <article aria-label={t.sheetLabel(slip.fullName)} className="report-slip">
      <header className="flex flex-col gap-3 border-foreground border-b-2 pb-4">
        <p className="eyebrow text-muted-foreground">{t.heading}</p>
        <h2 className="break-words font-bold font-display text-3xl leading-tight tracking-tight">
          {slip.fullName}
        </h2>
        <dl className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
          <Fact label={t.className} value={className} />
          {slip.schoolClass && (
            <Fact label={t.schoolClass} value={slip.schoolClass} />
          )}
          <Fact label={t.teacher} value={teacherName} />
        </dl>
        <p className="text-muted-foreground text-sm">{period}</p>
      </header>

      <dl className="flex flex-wrap gap-x-12 gap-y-4 py-5">
        <div>
          <dt className="text-muted-foreground text-sm">{t.average}</dt>
          <dd className="num font-bold font-display text-4xl leading-tight tracking-tight">
            {slip.average === null ? (
              <span className="font-sans font-semibold text-xl tracking-normal">
                {t.noScore}
              </span>
            ) : (
              <>
                {formatScore(slip.average)}
                <span className="ml-2 font-medium font-sans text-base text-muted-foreground tracking-normal">
                  {t.outOf}
                </span>
              </>
            )}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground text-sm">{t.submitted}</dt>
          <dd className="num font-bold font-display text-4xl leading-tight tracking-tight">
            {t.submittedOf(slip.submitted, slip.expected)}
          </dd>
        </div>
      </dl>

      {slip.lines.length ? (
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th scope="col">{t.lesson}</th>
              <th scope="col" className="report-slip-date">
                {t.submittedOn}
              </th>
              <th scope="col" data-num>
                {t.score}
              </th>
              <th scope="col" data-num>
                {t.classAverage}
              </th>
              <th scope="col" className="report-slip-scale">
                {t.scale}
              </th>
            </tr>
          </thead>
          <tbody>
            {slip.lines.map((line) => {
              const { cell } = line;
              return (
                <tr key={line.lessonId}>
                  <th scope="row">{line.title}</th>
                  <td className="report-slip-date num">
                    {"at" in cell && formatDateOnly(vnDateKey(cell.at))}
                  </td>
                  <td data-num className="font-semibold">
                    {cell.kind === "score"
                      ? formatScore(cell.score)
                      : cell.kind === "done"
                        ? t.done
                        : t.missing}
                  </td>
                  <td data-num>
                    {line.classAverage === null
                      ? "–"
                      : formatScore(line.classAverage)}
                  </td>
                  <td className="report-slip-scale">
                    <Scale line={line} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      ) : (
        <p>{t.empty}</p>
      )}
      <p className="pt-3 text-muted-foreground text-xs">
        {t.footnote(reportCopy.scoreNote[score])}{" "}
        {slip.omitted > 0 && t.omitted(slip.omitted)}
      </p>

      <div className="report-slip-remark">
        <p className="font-semibold text-sm">{t.remark}</p>
        <div aria-hidden>
          <div className="report-slip-line" />
          <div className="report-slip-line" />
          <div className="report-slip-line" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-6 pt-5 text-center text-sm">
        {[
          ["", t.parent, ""],
          [t.today(day, month, year), t.teacher, teacherName],
        ].map(([date, role, name]) => (
          <div key={role} className="flex flex-col">
            <span className="min-h-5 text-muted-foreground italic">{date}</span>
            <span className="font-semibold">{role}</span>
            <span className="text-muted-foreground text-xs">{t.sign}</span>
            <span className="report-slip-sign min-h-5 font-medium">{name}</span>
          </div>
        ))}
      </div>
    </article>
  );
}
