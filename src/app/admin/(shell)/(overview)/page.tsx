import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { buttonVariants } from "@/components/ui/button";
import {
  HardestList,
  OverviewHero,
  OverviewTiles,
} from "@/features/admin/components/overview";
import { overviewCopy as t } from "@/features/admin/messages";
import { getAdminOverview } from "@/features/admin/queries";
import { getAiUsageToday } from "@/features/ai/budget";
import { requireTeacher } from "@/features/auth/guards";
import { AttentionBlock } from "@/features/classes/components/admin/attention-list";
import { pickAttention } from "@/features/classes/domain/attention";
import {
  countTeacherStudents,
  getTeacherClasses,
} from "@/features/classes/queries";
import { getTeacherAttention } from "@/features/classes/report-queries";
import { adminLessonsCopy } from "@/features/lessons/messages";

export const metadata: Metadata = { title: t.title };

/**
 * `/admin` (S6-06, B-03): the teacher's own dashboard. The overview is a
 * shared cache per teacher (tag `adminOverview`, 5 minutes, one SQL
 * statement); the class and student counts are two small per-request reads
 * on the teacher's classes. "Cần chú ý" (B-04) is a second shared cache per
 * teacher with the overview's tag and lifetime. The AI tile (S7-01) reads
 * today's budget counter on each view: one primary-key lookup.
 */
export default async function AdminHomePage() {
  const user = await requireTeacher();
  const [overview, classes, students, ai, attention] = await Promise.all([
    getAdminOverview(user.role === "admin" ? null : user.id),
    getTeacherClasses(user),
    countTeacherStudents(user),
    getAiUsageToday(),
    getTeacherAttention(user.id),
  ]);
  const { shown, more } = pickAttention(attention, 5);
  const activeClasses = classes.filter((c) => !c.archivedAt).length;
  const firstName = user.fullName.trim().split(/\s+/).at(-1) ?? "";
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <PageHeader
        title={t.title}
        lead={firstName ? t.greetingLead(firstName) : t.lead}
        actions={
          <Link
            href="/admin/lessons/create"
            prefetch={false}
            className={buttonVariants()}
          >
            <Plus aria-hidden />
            {adminLessonsCopy.create}
          </Link>
        }
      />
      <OverviewHero
        classes={activeClasses}
        attemptsToday={overview.attemptsToday}
        days={overview.perDay}
      />
      <OverviewTiles
        classes={activeClasses}
        students={students}
        activeStudents={overview.activeStudents}
        attemptsToday={overview.attemptsToday}
        attemptsWeek={overview.attemptsWeek}
        ai={ai}
      />
      {shown.length > 0 && (
        <AttentionBlock students={shown} visible={shown.length} more={more} />
      )}
      <HardestList items={overview.hardest} />
    </div>
  );
}
