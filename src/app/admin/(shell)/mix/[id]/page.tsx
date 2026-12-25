import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { buttonVariants } from "@/components/ui/button";
import { requireTeacher } from "@/features/auth/guards";
import { getLessonForEditing } from "@/features/lessons/admin-queries";
import { LessonIdSchema } from "@/features/lessons/domain/admin-list";
import { liveQuestions } from "@/features/lessons/domain/summary";
import { LessonConfigSchema, QuestionsSchema } from "@/features/lessons/schema";
import { Mixer } from "@/features/mixer/components/mixer";
import { mixerCopy as t } from "@/features/mixer/messages";
import { subjectLabel } from "@/lib/subjects";

export const metadata: Metadata = { title: t.metaTitle };

/**
 * `/admin/mix/[id]` (B-16): one lesson → many printed exams. The
 * newest content (the draft if there is one) with its answers: teachers only,
 * and only their own lesson. Mixing and the Word files happen in the browser.
 */
export default async function MixPage({
  params,
}: PageProps<"/admin/mix/[id]">) {
  const user = await requireTeacher();
  const id = LessonIdSchema.safeParse((await params).id);
  if (!id.success) notFound();
  const lesson = await getLessonForEditing(user, id.data);
  if (!lesson) notFound();
  const parsed = QuestionsSchema.safeParse(lesson.questions);
  const questions = parsed.success ? liveQuestions(parsed.data) : [];
  const config = LessonConfigSchema.safeParse(lesson.config);
  const seconds = config.success ? config.data.timeLimitSec : null;

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <PageHeader
        back={{ href: "/admin/mix", label: t.back }}
        title={t.title(lesson.title)}
        lead={t.lead}
      />
      {questions.length ? (
        <Mixer
          lessonId={lesson.id}
          title={lesson.title}
          subject={subjectLabel(lesson.subject)}
          minutes={seconds ? Math.round(seconds / 60) : null}
          questions={questions}
        />
      ) : (
        <EmptyState
          mascot="idea"
          title={t.noQuestionsTitle}
          description={t.noQuestionsBody}
          action={
            <Link
              href={`/admin/lessons/${lesson.id}/edit`}
              prefetch={false}
              className={buttonVariants()}
            >
              {t.openEditor}
            </Link>
          }
        />
      )}
    </div>
  );
}
