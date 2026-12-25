import { FileText } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { buttonVariants } from "@/components/ui/button";
import { formatDateOnly, vnDateKey } from "@/lib/dates";
import {
  buildReport,
  type ClassReportData,
  hasDates,
  REPORT_STUDENT_CAP,
  type ReportParams,
  reportHref,
  slipsHref,
} from "../../domain/report";
import { reportPeriod, reportCopy as t } from "../../report-copy";
import { PrintButton } from "./print-button";
import { ReportControls } from "./report-controls";
import {
  ReportCards,
  ReportLegend,
  ReportSummary,
  ReportTable,
} from "./report-grid";

/** The report page (B-04): on screen, and on A4 landscape when printed. */
export function ReportView({
  data,
  params: p,
  now,
}: {
  data: ClassReportData;
  params: ReportParams;
  now: Date;
}) {
  const report = buildReport(data, { score: p.score, sort: p.sort, now });
  const period = reportPeriod(p, data);
  const ready = data.students.length > 0 && data.lessons.length > 0;
  const facts = [
    [t.printClass, data.name],
    [t.printTeacher, data.teacherName],
    [t.printDate, formatDateOnly(vnDateKey(now))],
  ] as const;

  return (
    <div className="teacher-report report-page mx-auto flex max-w-7xl flex-col gap-6">
      <PageHeader
        className="print:hidden"
        back={{ href: `/admin/classes/${data.id}`, label: t.back }}
        title={t.title(data.name)}
        lead={`${t.students(data.students.length)} · ${period}`}
        actions={
          ready && (
            <>
              <Link
                href={slipsHref(data.id, p)}
                prefetch={false}
                className={buttonVariants({ variant: "secondary" })}
              >
                <FileText aria-hidden />
                {t.slips}
              </Link>
              <PrintButton label={t.print} />
            </>
          )
        }
      />
      {ready && <ReportSummary report={report} />}
      {/* Nothing assigned yet: there is nothing to choose from. */}
      {(ready || hasDates(p)) && (
        <ReportControls classId={data.id} params={p} />
      )}

      {ready ? (
        <>
          <div className="report-print-head hidden print:block">
            <p className="font-bold font-display text-xl">{t.printTitle}</p>
            <dl className="flex flex-wrap gap-x-8 gap-y-1 text-sm">
              {facts.map(([label, value]) => (
                <div key={label} className="flex gap-1.5">
                  <dt>{label}:</dt>
                  <dd className="font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="text-xs">
              {period}. {t.scoreNote[p.score]}. {t.averageNote} {t.printKey}
            </p>
          </div>
          {data.lessonsInRange > data.lessons.length &&
            (hasDates(p) || p.range === "all") && (
              <p
                role="note"
                className="rounded-md bg-muted p-3 text-sm print:hidden"
              >
                {t.capped(data.lessons.length)}
              </p>
            )}
          {data.students.length >= REPORT_STUDENT_CAP && (
            <p role="note" className="rounded-md bg-muted p-3 text-sm">
              {t.studentsCapped(REPORT_STUDENT_CAP)}
            </p>
          )}
          <ReportLegend scoreNote={t.scoreNote[p.score]} />
          <ReportTable
            classId={data.id}
            className={data.name}
            params={p}
            report={report}
          />
          <ReportCards classId={data.id} params={p} report={report} />
        </>
      ) : data.students.length === 0 ? (
        <EmptyState
          mascot="teacher"
          title={t.noStudentsTitle}
          description={t.noStudentsBody}
        />
      ) : hasDates(p) ? (
        <EmptyState
          mascot="telescope"
          title={t.noRangeTitle}
          description={t.noRangeBody}
          action={
            <Link
              href={reportHref(data.id, p, { range: "20" })}
              prefetch={false}
              className={buttonVariants({ variant: "secondary" })}
            >
              {t.showNewest}
            </Link>
          }
        />
      ) : (
        <EmptyState
          mascot="laptop"
          title={t.noLessonsTitle}
          description={t.noLessonsBody}
        />
      )}
    </div>
  );
}
