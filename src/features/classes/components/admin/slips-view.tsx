import Form from "next/form";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  buildReport,
  buildSlip,
  type ClassReportData,
  hasDates,
  type ReportParams,
  reportHref,
} from "../../domain/report";
import { reportCopy, reportPeriod, slipCopy as t } from "../../report-copy";
import { PrintButton } from "./print-button";
import { SlipSheet } from "./slip-sheet";

/** The slips page (B-04): pick a student or the class, look, print. */
export function SlipsView({
  data,
  params: p,
  studentId,
  now,
}: {
  data: ClassReportData;
  params: ReportParams;
  /** One of the class's students, or null for all of them. */
  studentId: string | null;
  now: Date;
}) {
  const { rows, columns } = buildReport(data, {
    score: p.score,
    sort: "name",
    now,
  });
  const chosen = studentId ? rows.filter((r) => r.id === studentId) : rows;
  const period = reportPeriod(p, data);
  // A slip without a single lesson has nothing to tell a parent.
  const ready = rows.length > 0 && columns.length > 0;
  const [title, description] =
    rows.length === 0
      ? ([reportCopy.noStudentsTitle, reportCopy.noStudentsBody] as const)
      : hasDates(p)
        ? ([reportCopy.noRangeTitle, reportCopy.noRangeBody] as const)
        : ([reportCopy.noLessonsTitle, reportCopy.noLessonsBody] as const);

  return (
    <div className="teacher-report report-slips mx-auto flex max-w-4xl flex-col gap-6">
      <PageHeader
        className="print:hidden"
        back={{ href: reportHref(data.id, p), label: t.back }}
        title={t.title}
        lead={t.lead}
        actions={ready && <PrintButton label={t.print(chosen.length)} />}
      />
      {ready ? (
        <>
          <Form
            action={`/admin/classes/${data.id}/report/slips`}
            prefetch={false}
            key={studentId}
            className="flex flex-wrap items-end gap-3 print:hidden"
          >
            <div className="grid min-w-0 flex-1 gap-1.5 sm:max-w-sm">
              <Label htmlFor="slip-student">{t.studentLabel}</Label>
              <Select
                id="slip-student"
                name="student"
                defaultValue={studentId ?? ""}
              >
                <option value="">{t.everyone(rows.length)}</option>
                {rows.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.fullName}
                    {r.schoolClass ? ` · ${r.schoolClass}` : ""}
                  </option>
                ))}
              </Select>
            </div>
            {(["range", "from", "to", "score"] as const).map(
              (name) =>
                p[name] && (
                  <input key={name} type="hidden" name={name} value={p[name]} />
                ),
            )}
            <Button type="submit" variant="secondary" className="h-12">
              {t.show}
            </Button>
          </Form>
          {chosen.map((row) => (
            <SlipSheet
              key={row.id}
              slip={buildSlip(row, columns)}
              className={data.name}
              teacherName={data.teacherName}
              period={period}
              score={p.score}
              now={now}
            />
          ))}
        </>
      ) : (
        <EmptyState
          mascot={rows.length === 0 ? "teacher" : "laptop"}
          title={title}
          description={description}
        />
      )}
    </div>
  );
}
