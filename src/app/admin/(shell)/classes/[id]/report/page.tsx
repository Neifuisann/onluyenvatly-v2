import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireTeacher } from "@/features/auth/guards";
import { ReportView } from "@/features/classes/components/admin/report-view";
import { ClassIdSchema } from "@/features/classes/domain/classes";
import {
  parseReportParams,
  reportWindow,
} from "@/features/classes/domain/report";
import { reportCopy } from "@/features/classes/report-copy";
import { getClassReport } from "@/features/classes/report-queries";

export const metadata: Metadata = { title: reportCopy.metaTitle };

/**
 * `/admin/classes/[id]/report?range=&from=&to=&score=&sort=` (B-04): students
 * × lessons of one class. One statement, per request; another teacher's class
 * is a 404.
 */
export default async function ClassReportPage({
  params,
  searchParams,
}: PageProps<"/admin/classes/[id]/report">) {
  const user = await requireTeacher();
  const id = ClassIdSchema.safeParse((await params).id);
  if (!id.success) notFound();
  const p = parseReportParams(await searchParams);
  const data = await getClassReport(user, id.data, reportWindow(p));
  if (!data) notFound();
  return <ReportView data={data} params={p} now={new Date()} />;
}
