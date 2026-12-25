import "./print.css";
import { Info } from "lucide-react";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { catalog } from "@/content/ly-thuyet/catalog";
import { AiExplanation } from "@/features/ai/components/ai-explanation";
import { needsAi, questionHash } from "@/features/ai/domain/explain";
import { getReviewExplanations } from "@/features/ai/queries";
import { ChoiceItem } from "@/features/attempts/components/result/choice-item";
import { GuardTimeline } from "@/features/attempts/components/result/guard-timeline";
import { NextSteps } from "@/features/attempts/components/result/next-steps";
import { PrintButton } from "@/features/attempts/components/result/print-button";
import { PrintHead } from "@/features/attempts/components/result/print-head";
import { QuestionMap } from "@/features/attempts/components/result/question-map";
import { ReviewItem } from "@/features/attempts/components/result/review-item";
import { ReviewList } from "@/features/attempts/components/result/review-list";
import { ScoreHero } from "@/features/attempts/components/result/score-hero";
import {
  itemPublicQuestions,
  itemQuestions,
  itemSources,
} from "@/features/attempts/content";
import {
  buildReview,
  correctCount,
  lossesOf,
  type Reveal,
  revealFor,
  reviewParts,
} from "@/features/attempts/domain/review";
import { revealAt } from "@/features/attempts/domain/schedule";
import { resultCopy } from "@/features/attempts/messages";
import { getAttemptForResult } from "@/features/attempts/queries";
import { reviewListCopy } from "@/features/attempts/review-list-copy";
import { AttemptIdSchema } from "@/features/attempts/schemas";
import { requireStudent } from "@/features/auth/guards";
import { withOptionOrder } from "@/features/lessons/domain/public-question";
import { teachesLesson } from "@/features/lessons/ownership";
import { getLessonOverview } from "@/features/lessons/queries";
import { StudyLinks } from "@/features/materials/components/study-links";
import { relatedTopics } from "@/features/materials/domain/related";
import { reviewHref } from "@/features/review/domain/practice";
import { reviewCopy as practiceCopy } from "@/features/review/messages";
import { getSettings } from "@/features/settings/queries";
import { videoCopy } from "@/features/video/messages";
import { formatDateTime } from "@/lib/dates";
import { DeleteAttempt, VideoReplay } from "./extras";

export const metadata: Metadata = {
  title: resultCopy.title,
  robots: { index: false, follow: false },
};

/**
 * `/attempts/[id]/result`: the student, or the teacher who owns the lesson
 * (05 §1, B-03). The answer key is read
 * and rendered only when the lesson's `revealAnswers` allows it (ADR-004).
 * That teacher also gets the exam-guard timeline and "Xóa bài làm" (S6-04).
 * With the review come the stored AI explanations (S7-02): one lookup by
 * question hash, never before the answers may be shown.
 */
export default async function AttemptResultPage({
  params,
}: PageProps<"/attempts/[id]/result">) {
  const user = await requireStudent();
  const parsed = AttemptIdSchema.safeParse((await params).id);
  if (!parsed.success) notFound();
  const result = await getAttemptForResult(parsed.data);
  const attempt = result?.attempt;
  if (!attempt) notFound();
  // The student, or the teacher who owns the lesson (B-03).
  const teacher =
    attempt.userId !== user.id && (await teachesLesson(user, attempt.lessonId));
  if (attempt.userId !== user.id && !teacher) notFound();
  if (attempt.status === "in_progress") {
    if (attempt.userId === user.id) redirect(`/attempts/${attempt.id}`);
    notFound();
  }
  const { lessonId } = attempt;
  const rating = result?.rating ?? null;
  const [lesson, sources] = await Promise.all([
    lessonId ? getLessonOverview(lessonId, true) : null,
    itemSources(attempt),
  ]);
  // Personalized practice (S7-06) is built only from questions whose answers
  // may be shown, and showed each key when checked: its review is open.
  const reveal: Reveal =
    lessonId === null
      ? { kind: "shown" }
      : revealFor(
          lesson?.revealAnswers ?? "never",
          lesson ? revealAt(lesson) : null,
          new Date(),
          teacher,
        );
  const shown = reveal.kind === "shown";
  // Hidden: only the answer-free view is read, never the key.
  const [questions, publicQuestions] = sources
    ? await Promise.all([
        shown ? itemQuestions(attempt, sources) : null,
        shown ? null : itemPublicQuestions(attempt, sources),
      ])
    : [null, null];
  const entries = questions
    ? buildReview(attempt.items, attempt.answers, attempt.earned, questions)
    : null;
  const hashes = entries?.map((e) =>
    needsAi(e.question) ? questionHash(e.question) : null,
  );
  const [explanations, settings] = hashes
    ? await Promise.all([
        getReviewExplanations(
          user.id,
          hashes.filter((h) => h !== null),
        ),
        getSettings(),
      ])
    : [null, null];

  const title =
    lesson?.title ?? (lessonId === null ? practiceCopy.practiceTitle : "");
  const parts = entries && reviewParts(entries);

  return (
    <article className="st-result mx-auto flex max-w-2xl flex-col gap-8 print:block">
      <PrintHead
        attempt={attempt}
        title={title}
        student={teacher ? null : user.fullName}
        parts={parts}
      />
      <ScoreHero
        attempt={attempt}
        lessonTitle={title}
        rating={rating}
        actions={<PrintButton />}
      />
      <NextSteps
        losses={entries && lossesOf(entries)}
        perfect={
          correctCount(attempt.items, attempt.earned) === attempt.items.length
        }
        topics={
          lesson ? relatedTopics(catalog, lesson).map((r) => r.topic.title) : []
        }
        // The answers are out, so the bank lets these questions be practised.
        practiseHref={
          lesson &&
          reviewHref({ chapter: lesson.chapter, type: null, page: 1 }, {})
        }
        againHref={lessonId ? `/lessons/${lessonId}` : "/review"}
        practice={lessonId === null}
        teacher={teacher}
      />
      {attempt.mode === "video" && lesson?.video && (
        <section
          aria-labelledby="replay-heading"
          className="flex flex-col gap-3 print:hidden"
        >
          <div>
            <h2 id="replay-heading" className="heading-section">
              {videoCopy.replayTitle}
            </h2>
            <p className="text-muted-foreground text-sm">
              {videoCopy.replayLead}
            </p>
          </div>
          <VideoReplay
            youtubeId={lesson.video.youtubeId}
            markers={(attempt.video?.cues ?? []).flatMap((c) =>
              c.at === null ? [] : [{ at: c.at, done: false }],
            )}
          />
        </section>
      )}
      {entries && parts ? (
        <ReviewList
          map={<QuestionMap parts={parts} />}
          items={entries.map((entry, i) => {
            const hash = hashes?.[i];
            const hinted = attempt.hints.includes(entry.index);
            return {
              outcome: entry.outcome,
              hinted,
              node: (
                <ReviewItem
                  entry={entry}
                  hinted={hinted}
                  ai={
                    hash && (
                      <AiExplanation
                        attemptId={attempt.id}
                        index={entry.index}
                        explanation={explanations?.get(hash)}
                        canAsk={settings?.aiEnabled ?? false}
                      />
                    )
                  }
                />
              ),
            };
          })}
        />
      ) : (
        <section
          aria-labelledby="choices-heading"
          className="flex flex-col gap-4 print:block"
        >
          <h2 id="choices-heading" className="heading-section">
            {reviewListCopy.heading}
          </h2>
          <p className="flex items-start gap-2 rounded-lg border border-border/70 bg-surface p-5 shadow-card dark:border-border text-sm">
            <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
            {reveal.kind === "later"
              ? resultCopy.revealLater(formatDateTime(reveal.at))
              : resultCopy.revealNever}
          </p>
          {attempt.items.map((item, i) => {
            const q = publicQuestions?.[i];
            return (
              q && (
                <ChoiceItem
                  // Position, not the question id: keys ship in the RSC payload.
                  // biome-ignore lint/suspicious/noArrayIndexKey: fixed test order
                  key={i}
                  index={i}
                  question={withOptionOrder(q, item.o)}
                  given={attempt.answers[i] ?? null}
                />
              )
            );
          })}
        </section>
      )}
      {lesson && (
        <div id="theory" className="scroll-mt-20 lg:scroll-mt-6 print:hidden">
          <StudyLinks lesson={lesson} />
        </div>
      )}
      {teacher && (
        <>
          <GuardTimeline events={attempt.guardEvents} />
          <DeleteAttempt attemptId={attempt.id} />
        </>
      )}
    </article>
  );
}
