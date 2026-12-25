import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { cardClass } from "@/components/ui/card";
import { formatScore } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  type ClassReport,
  type ReportCell,
  type ReportColumn,
  type ReportParams,
  type ReportRow,
  scoreBand,
  slipsHref,
  submitRate,
} from "../../domain/report";
import { reportCopy as t } from "../../report-copy";

/** The tint of a cell (`.report-tint` in teacher.css); the text says it too. */
const tint = (c: ReportCell) =>
  c.kind === "score" ? scoreBand(c.score) : c.kind;

const GLYPH = { done: "✓", missing: "–", upcoming: "·" } as const;
const glyph = (c: ReportCell) =>
  c.kind === "score" ? formatScore(c.score) : GLYPH[c.kind];
const words = { done: t.done, missing: t.missing, upcoming: t.upcoming };

const triesHref = (lessonId: number, userId: string) =>
  `/admin/lessons/${lessonId}/results/${userId}`;

const average = (x: number | null) => (x === null ? "–" : formatScore(x));

export function ReportSummary({ report }: { report: ClassReport }) {
  const rate = submitRate(report);
  const items: [string, string][] = [
    [t.classAverage, average(report.average)],
    [t.submitRate, rate === null ? "–" : `${rate}%`],
    [t.complete, t.completeOf(report.complete, report.rows.length)],
    [t.missingTotal, String(report.missing)],
  ];
  return (
    <dl
      aria-label={t.summaryLabel}
      className={cn(
        cardClass,
        "report-summary grid grid-cols-2 gap-px overflow-hidden bg-border/70 lg:grid-cols-4 dark:bg-border",
      )}
    >
      {items.map(([label, value]) => (
        <div
          key={label}
          className="flex flex-col justify-between gap-2 bg-surface px-4 py-4 sm:px-5"
        >
          <dt className="text-muted-foreground text-sm leading-snug">
            {label}
          </dt>
          <dd className="num font-semibold text-2xl leading-none tracking-tight sm:text-3xl">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function ReportLegend({ scoreNote }: { scoreNote: string }) {
  const keys = [
    ["high", "8,5", t.bands.high],
    ["mid", "6,5", t.bands.mid],
    ["low", "3,5", t.bands.low],
    ["missing", GLYPH.missing, t.missing],
  ] as const;
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm print:hidden">
      <ul aria-label={t.legendLabel} className="flex flex-wrap gap-x-5 gap-y-2">
        {keys.map(([band, sample, label]) => (
          <li key={band} className="flex items-center gap-2">
            <span
              aria-hidden
              data-tint={band}
              className="report-tint num h-6 w-9 text-xs"
            >
              {sample}
            </span>
            {label}
          </li>
        ))}
      </ul>
      <p className="text-muted-foreground">
        {scoreNote}. {t.averageNote}
      </p>
    </div>
  );
}

type Props = {
  classId: number;
  params: ReportParams;
  report: ClassReport;
};

function Cell({ cell, row, column }: CellProps) {
  if (cell.kind !== "score" && cell.kind !== "done")
    return (
      <td className="teacher-cross">
        <span data-tint={cell.kind} className="report-tint">
          <span aria-hidden>{glyph(cell)}</span>
          <span className="sr-only">{words[cell.kind]}</span>
        </span>
      </td>
    );
  return (
    <td className="teacher-cross">
      {/* A plain link: hundreds of them need no client code. Out of the tab
          order; the slip and the lesson page list the same links. */}
      <a
        href={triesHref(column.id, row.id)}
        tabIndex={-1}
        title={t.cellLink(column.title, cell.tries)}
        data-tint={tint(cell)}
        className="report-tint"
      >
        {glyph(cell)}
        {cell.kind === "done" && <span className="sr-only">{words.done}</span>}
      </a>
    </td>
  );
}
type CellProps = { cell: ReportCell; row: ReportRow; column: ReportColumn };

/**
 * Students down, lessons across. Names and lesson titles stay in place while
 * it scrolls; many lessons turn their titles upright so twenty fit a laptop.
 */
export function ReportTable({
  classId,
  className,
  params,
  report,
}: Props & {
  /** The class's name. */
  className: string;
}) {
  const { columns, rows } = report;
  return (
    <section
      aria-label={t.tableLabel}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: a scroll area must be reachable by keyboard
      tabIndex={0}
      data-upright={columns.length > 6 || undefined}
      data-dense={columns.length > 24 || undefined}
      className={cn(cardClass, "report-grid teacher-matrix hidden md:block")}
    >
      <table>
        <thead>
          <tr>
            <th scope="col">
              {/* Every printed page says whose it is. */}
              <span className="hidden print:block">{className}</span>
              {t.student}
            </th>
            <th scope="col">
              <abbr title={t.averageFull}>{t.average}</abbr>
            </th>
            <th scope="col">
              <abbr title={t.missingFull}>{t.missingShort}</abbr>
            </th>
            {columns.map((c) => (
              <th key={c.id} scope="col" data-lesson>
                <Link
                  href={`/admin/lessons/${c.id}/results`}
                  prefetch={false}
                  title={c.title}
                  aria-label={t.lessonLink(c.title)}
                >
                  <span>{c.title}</span>
                </Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <th scope="row">
                <Link
                  href={slipsHref(classId, params, row.id)}
                  prefetch={false}
                  title={t.slipLink(row.fullName)}
                >
                  {row.fullName}
                </Link>
              </th>
              <td className="font-semibold">{average(row.average)}</td>
              <td
                className={
                  row.missing ? "font-semibold" : "text-muted-foreground"
                }
              >
                {row.missing}
              </td>
              {row.cells.map((cell, i) => {
                const column = columns[i];
                return (
                  column && (
                    <Cell
                      key={column.id}
                      cell={cell}
                      row={row}
                      column={column}
                    />
                  )
                );
              })}
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">{t.lessonAverage}</th>
            <td>{average(report.average)}</td>
            <td />
            {columns.map((c) => (
              <td key={c.id}>{average(c.average)}</td>
            ))}
          </tr>
          <tr>
            <th scope="row">{t.lessonMissing}</th>
            <td />
            <td>{report.missing}</td>
            {columns.map((c) => (
              <td key={c.id}>{c.upcoming ? "·" : c.missing}</td>
            ))}
          </tr>
        </tfoot>
      </table>
    </section>
  );
}

/** The phone's form of the grid: a card per student, then the lessons. */
export function ReportCards({ classId, params, report }: Props) {
  const { columns, rows } = report;
  return (
    <div className="report-cards flex flex-col gap-6 md:hidden">
      <ul aria-label={t.tableLabel} className="flex flex-col gap-3">
        {rows.map((row) => (
          <li key={row.id}>
            <details className={cn(cardClass, "group")}>
              <summary className="flex cursor-pointer list-none flex-col gap-3 rounded-lg p-4 [&::-webkit-details-marker]:hidden">
                <span className="flex items-center gap-3">
                  <span className="min-w-0 flex-1">
                    <span className="block break-words font-semibold">
                      {row.fullName}
                    </span>
                    <span
                      className={cn(
                        "text-sm",
                        row.missing
                          ? "font-medium text-foreground"
                          : "text-muted-foreground",
                      )}
                    >
                      {t.cardMissing(row.missing)}
                    </span>
                  </span>
                  <span className="text-right">
                    <span className="sr-only">{t.averageFull}: </span>
                    <span className="num block font-semibold text-2xl leading-none tracking-tight">
                      {average(row.average)}
                    </span>
                    <span aria-hidden className="text-muted-foreground text-xs">
                      {t.average}
                    </span>
                  </span>
                  <ChevronDown
                    aria-hidden
                    className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
                  />
                </span>
                <span aria-hidden className="report-strip flex gap-0.5">
                  {row.cells.map((cell, i) => (
                    <span
                      key={columns[i]?.id ?? i}
                      data-tint={tint(cell)}
                      className="report-tint h-3 min-w-0 flex-1"
                    />
                  ))}
                </span>
              </summary>
              <ul className="flex flex-col divide-y divide-border/70 border-border/70 border-t px-4 dark:divide-border">
                {row.cells.map((cell, i) => {
                  const c = columns[i];
                  if (!c) return null;
                  const text = (
                    <>
                      <span className="min-w-0 flex-1 break-words text-sm">
                        {c.title}
                      </span>
                      <span
                        data-tint={tint(cell)}
                        className="report-tint num h-8 w-fit min-w-11 shrink-0 px-2 text-sm"
                      >
                        {cell.kind === "score"
                          ? formatScore(cell.score)
                          : cell.kind === "done"
                            ? GLYPH.done
                            : words[cell.kind]}
                      </span>
                    </>
                  );
                  const line = "flex min-h-12 items-center gap-3 py-2";
                  return (
                    <li key={c.id}>
                      {cell.kind === "score" || cell.kind === "done" ? (
                        <a href={triesHref(c.id, row.id)} className={line}>
                          {text}
                        </a>
                      ) : (
                        <div className={line}>{text}</div>
                      )}
                    </li>
                  );
                })}
                <li>
                  <Link
                    href={slipsHref(classId, params, row.id)}
                    prefetch={false}
                    aria-label={t.slipLink(row.fullName)}
                    className="flex min-h-12 items-center font-medium text-primary text-sm"
                  >
                    {t.slips}
                  </Link>
                </li>
              </ul>
            </details>
          </li>
        ))}
      </ul>
      <section
        aria-labelledby="report-lessons"
        className={cn(cardClass, "flex flex-col gap-2 p-4")}
      >
        <h2 id="report-lessons" className="heading-section">
          {t.lessonsHeading}
        </h2>
        <ul className="flex flex-col divide-y divide-border/70 dark:divide-border">
          {columns.map((c) => (
            <li key={c.id}>
              <Link
                href={`/admin/lessons/${c.id}/results`}
                prefetch={false}
                aria-label={t.lessonLink(c.title)}
                className="flex min-h-14 items-center gap-3 py-2"
              >
                <span className="min-w-0 flex-1">
                  <span className="block break-words text-sm">{c.title}</span>
                  <span className="num text-muted-foreground text-xs">
                    {c.upcoming
                      ? t.upcoming
                      : t.lessonLine(c.submitted, rows.length)}
                  </span>
                </span>
                <span className="num font-semibold">{average(c.average)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
