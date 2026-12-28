import { Table2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader, SectionCard } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { requireTeacher } from "@/features/auth/guards";
import { AttentionBlock } from "@/features/classes/components/admin/attention-list";
import { ClassDanger } from "@/features/classes/components/admin/class-danger";
import { ClassForm } from "@/features/classes/components/admin/class-form";
import { InvitePanel } from "@/features/classes/components/admin/invite-panel";
import { LessonPicker } from "@/features/classes/components/admin/lesson-picker";
import { MemberPanel } from "@/features/classes/components/admin/member-panel";
import { ClassIdSchema } from "@/features/classes/domain/classes";
import { classesCopy as t } from "@/features/classes/messages";
import {
  getClassLessonIds,
  getClassMembers,
  getTeacherClass,
} from "@/features/classes/queries";
import { reportCopy } from "@/features/classes/report-copy";
import { getClassAttention } from "@/features/classes/report-queries";
import { getAssignableLessons } from "@/features/lessons/admin-queries";
import { DEFAULT_SUBJECT, SubjectSchema, subjectLabel } from "@/lib/subjects";

export const metadata: Metadata = { title: t.title };

/**
 * `/admin/classes/[id]` (B-03): one of the teacher's classes: its details,
 * students (add by phone, approve or reject requests, remove) and lessons ("Giao bài"). Another
 * teacher's class is a 404. "Cần chú ý" (B-04) is one more read over the
 * newest lessons. Per request.
 */
export default async function AdminClassPage({
  params,
}: PageProps<"/admin/classes/[id]">) {
  const user = await requireTeacher();
  const id = ClassIdSchema.safeParse((await params).id);
  if (!id.success) notFound();
  const cls = await getTeacherClass(user, id.data);
  if (!cls) notFound();
  const [members, assigned, lessons, attention] = await Promise.all([
    getClassMembers(cls.id),
    getClassLessonIds(cls.id),
    getAssignableLessons(user),
    cls.archivedAt ? null : getClassAttention(user, cls.id, new Date()),
  ]);
  const archived = Boolean(cls.archivedAt);
  const requests = members.filter((m) => m.requested).length;
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <PageHeader
        back={{ href: "/admin/classes", label: t.back }}
        title={cls.name}
        lead={[
          subjectLabel(cls.subject),
          cls.grade ? t.gradeOption(cls.grade) : null,
          t.members(members.length - requests),
          requests ? t.requests(requests) : null,
          t.lessons(assigned.length),
        ]
          .filter(Boolean)
          .join(" · ")}
        badges={
          archived && (
            <Badge tone="neutral" size="md">
              {t.archivedBadge}
            </Badge>
          )
        }
        actions={
          <Link
            href={`/admin/classes/${cls.id}/report`}
            prefetch={false}
            className={buttonVariants()}
          >
            <Table2 aria-hidden />
            {reportCopy.open}
          </Link>
        }
      />

      <nav aria-label={t.jumpLabel} className="-mt-2 flex flex-wrap gap-2">
        {(
          [
            ["class-members", t.membersSection, members.length - requests],
            ["class-lessons", t.lessonsSection, assigned.length],
            ["class-invite", t.jumpInvite, null],
            ["class-settings", t.settingsSection, null],
          ] as const
        ).map(([id, label, count]) => (
          <a
            key={id}
            href={`#${id}`}
            className={buttonVariants({ variant: "secondary", size: "sm" })}
          >
            {label}
            {count !== null && (
              <Badge tone="strong" className="num -mr-1.5">
                {count}
              </Badge>
            )}
          </a>
        ))}
      </nav>

      {attention && (attention.enoughData || attention.students.length > 0) && (
        <AttentionBlock
          students={attention.students.map((s) => ({ ...s, classId: cls.id }))}
          visible={5}
        />
      )}

      <SectionCard
        id="class-invite"
        className="scroll-mt-6 max-lg:scroll-mt-[7.5rem]"
        title={t.inviteSection}
        lead={t.inviteLead}
      >
        <InvitePanel
          classId={cls.id}
          joinCode={cls.joinCode}
          archived={archived}
        />
      </SectionCard>

      <SectionCard
        id="class-members"
        className="scroll-mt-6 max-lg:scroll-mt-[7.5rem]"
        title={t.membersSection}
        lead={t.membersLead}
      >
        <MemberPanel classId={cls.id} members={members} archived={archived} />
      </SectionCard>

      <SectionCard
        id="class-lessons"
        className="scroll-mt-6 max-lg:scroll-mt-[7.5rem]"
        title={t.lessonsSection}
        lead={t.lessonsLead}
      >
        <LessonPicker
          classId={cls.id}
          lessons={lessons}
          assigned={assigned}
          archived={archived}
        />
      </SectionCard>

      <SectionCard
        id="class-settings"
        className="scroll-mt-6 max-lg:scroll-mt-[7.5rem]"
        title={t.settingsSection}
      >
        <ClassForm
          classId={cls.id}
          initial={{
            name: cls.name,
            subject: SubjectSchema.catch(DEFAULT_SUBJECT).parse(cls.subject),
            grade: cls.grade ? (String(cls.grade) as "10" | "11" | "12") : "",
            description: cls.description ?? "",
          }}
        />
      </SectionCard>

      <SectionCard
        id="class-danger"
        className="scroll-mt-6 max-lg:scroll-mt-[7.5rem]"
        title={t.dangerSection}
      >
        <ClassDanger classId={cls.id} name={cls.name} archived={archived} />
      </SectionCard>
    </div>
  );
}
