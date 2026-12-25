import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { requireTeacher } from "@/features/auth/guards";
import {
  cardId,
  difficultyColumns,
} from "@/features/lessons/components/stats/difficulty";
import { DifficultyChart } from "@/features/lessons/components/stats/difficulty-chart";
import { PrintButton } from "@/features/lessons/components/stats/print-button";
import {
  AnswerLegend,
  QuestionStatsCard,
} from "@/features/lessons/components/stats/question-stats-card";
import {
  SortToggle,
  VersionPicker,
  ViewToggle,
} from "@/features/lessons/components/stats/stats-controls";
import {
  ScoreHistogram,
  StatsSummary,
} from "@/features/lessons/components/stats/stats-summary";
import { StudentMatrixTable } from "@/features/lessons/components/stats/student-matrix";
import { editHref, LessonIdSchema } from "@/features/lessons/domain/admin-list";
import {
  chooseStatsVersion,
  parseStatsParams,
  STATS_ATTEMPT_CAP,
  sortQuestionStats,
  statsHref,
  statsVersionOptions,
} from "@/features/lessons/domain/stats";
import { statsCopy as t } from "@/features/lessons/messages";
import {
  getLessonStats,
  getStatsLesson,
  getStatsVersions,
} from "@/features/lessons/stats-queries";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: t.metaTitle };

/**
 * `/admin/lessons/[id]/stats?version=&sort=&view=` (S6-05): one version's
 * statistics. The aggregates are shared-cached for 5 minutes (tag
 * `lesson:{id}:stats`); the header is one primary-key read.
 */
export default async function LessonStatsPage({
  params,
  searchParams,
}: PageProps<"/admin/lessons/[id]/stats">) {
  const user = await requireTeacher();
  const id = LessonIdSchema.safeParse((await params).id);
  if (!id.success) notFound();
  const [lesson, withAttempts] = await Promise.all([
    getStatsLesson(user, id.data),
    getStatsVersions(id.data),
  ]);
  if (!lesson) notFound();
  const p = parseStatsParams(await searchParams);
  const versions = statsVersionOptions(withAttempts, lesson.current);
  const currentId = lesson.current?.id ?? null;
  const chosen = chooseStatsVersion(versions, p.version, currentId);
  const data =
    chosen && chosen.attempts > 0
      ? await getLessonStats(lesson.id, chosen.id, lesson.tfScoring)
      : null;
  const pinned = { ...p, version: chosen?.id ?? null };
  const byId = new Map(data?.questions.map((q) => [q.id, q]));
  const sorted = data ? sortQuestionStats(data.stats.questions, p.sort) : [];
  const columns = difficultyColumns(sorted, (questionId) => {
    const hash = `#${cardId(questionId)}`;
    // The cards are in the other view.
    return p.view === "students"
      ? `${statsHref(lesson.id, pinned, { view: "questions" })}${hash}`
      : hash;
  });

  return (
    <div
      className={cn(
        "teacher-report mx-auto flex flex-col gap-6",
        // The table has a column per question: give it the room.
        p.view === "students" ? "max-w-7xl" : "max-w-6xl",
      )}
    >
      <PageHeader
        back={{
          href: editHref(lesson.id, lesson.current !== null),
          label: t.back,
        }}
        title={t.title(lesson.title)}
        lead={t.lead}
        actions={data && data.stats.attempts > 0 ? <PrintButton /> : undefined}
      />

      {chosen && versions.length > 0 && (
        <VersionPicker
          lessonId={lesson.id}
          versions={versions}
          selected={chosen.id}
          currentId={currentId}
          params={p}
        />
      )}

      {data && data.stats.attempts > 0 ? (
        <>
          {data.capped && (
            <p role="note" className="rounded-md bg-muted p-3 text-sm">
              {t.capped(STATS_ATTEMPT_CAP)}
            </p>
          )}
          <StatsSummary stats={data.stats} />
          <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <DifficultyChart columns={columns} />
            <ScoreHistogram
              distribution={data.stats.distribution}
              average={data.stats.average}
            />
          </div>
          <section
            aria-labelledby="questions-heading"
            className="flex flex-col gap-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="questions-heading" className="heading-section">
                {p.view === "students" ? t.views.students : t.questions}
              </h2>
              <div className="flex flex-wrap gap-2 print:hidden">
                {p.view === "questions" && (
                  <SortToggle lessonId={lesson.id} params={pinned} />
                )}
                <ViewToggle lessonId={lesson.id} params={pinned} />
              </div>
            </div>
            {p.view === "questions" && <AnswerLegend />}
            {p.view === "students" ? (
              <StudentMatrixTable
                matrix={data.matrix}
                questions={data.stats.questions}
              />
            ) : (
              sorted.map((entry) => {
                const question = byId.get(entry.id);
                return question ? (
                  <QuestionStatsCard
                    key={entry.id}
                    entry={entry}
                    question={question}
                  />
                ) : null;
              })
            )}
          </section>
        </>
      ) : (
        <EmptyState
          mascot="graph"
          title={t.emptyTitle}
          description={t.emptyBody}
        />
      )}
    </div>
  );
}
