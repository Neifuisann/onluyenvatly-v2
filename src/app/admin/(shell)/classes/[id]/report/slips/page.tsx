import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireTeacher } from "@/features/auth/guards";
import { SlipsView } from "@/features/classes/components/admin/slips-view";
import { ClassIdSchema } from "@/features/classes/domain/classes";
import {
  parseReportParams,
  parseSlipStudent,
  reportWindow,
} from "@/features/classes/domain/report";
import { slipCopy } from "@/features/classes/report-copy";
import { getClassReport } from "@/features/classes/report-queries";

export const metadata: Metadata = { title: slipCopy.metaTitle };

/**
 * `/admin/classes/[id]/report/slips?student=&…` (B-04): "Phiếu kết quả", one
 * A4 page per student, for the whole class or one of them. The same single
 * read as the report; a student outside the class is a 404.
 */
export default async function ClassSlipsPage({
  params,
  searchParams,
}: PageProps<"/admin/classes/[id]/report/slips">) {
  const user = await requireTeacher();
  const id = ClassIdSchema.safeParse((await params).id);
  if (!id.success) notFound();
  const raw = await searchParams;
  const p = parseReportParams(raw);
  const data = await getClassReport(user, id.data, reportWindow(p));
  if (!data) notFound();
  const studentId = parseSlipStudent(raw);
  if (studentId && !data.students.some((s) => s.id === studentId)) notFound();
  return (
    <SlipsView data={data} params={p} studentId={studentId} now={new Date()} />
  );
}
