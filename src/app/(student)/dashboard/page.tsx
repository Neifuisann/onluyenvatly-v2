import "../../styles/progress.css";
import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { catalog } from "@/content/ly-thuyet/catalog";
import { requireStudent } from "@/features/auth/guards";
import { getStudentClasses } from "@/features/classes/queries";
import {
  ContinueCard,
  NextLessonCard,
  RatingCard,
  StatTiles,
} from "@/features/dashboard/components/dashboard-cards";
import { FirstSteps } from "@/features/dashboard/components/first-steps";
import { MapTeaser } from "@/features/dashboard/components/map-teaser";
import { WeekGoal } from "@/features/dashboard/components/week-goal";
import {
  continueSummary,
  recommendLessons,
} from "@/features/dashboard/domain/dashboard";
import { weekOf } from "@/features/dashboard/domain/week";
import { dashboardCopy as t } from "@/features/dashboard/messages";
import {
  getContinueAttempt,
  getDashboardStats,
} from "@/features/dashboard/queries";
import { JoinBanner } from "@/features/games/components/join-banner";
import { LabTiles } from "@/features/labs/components/lab-tiles";
import { labsForGrade } from "@/features/labs/domain/topics";
import { labFrameCopy } from "@/features/labs/messages";
import { LessonCard } from "@/features/lessons/components/lesson-card";
import { DEFAULT_FILTERS, MAX_PAGE } from "@/features/lessons/domain/catalog";
import { getCatalog } from "@/features/lessons/queries";
import { gradeAnchor } from "@/features/materials/domain/materials";
import { chapterCoverage } from "@/features/profile/domain/mastery";
import { leaderboardView } from "@/features/rating/domain/leaderboard";
import { getLeaderboard } from "@/features/rating/queries";
import { vnDateKey } from "@/lib/dates";
import { shellCopy } from "@/lib/messages";

export const metadata: Metadata = { title: shellCopy.studentNav.dashboard };

/** Phones swipe along one shelf (styles/student.css); a grid from `sm`. */
const shelfClass =
  "st-shelf flex gap-3 sm:grid sm:grid-cols-2 sm:gap-4 lg:grid-cols-3";

/** Classes whose lessons feed the recommendations (the first ones by name). */
const RECOMMEND_CLASSES = 4;

/**
 * Student home (07 §5.1). Per-user: the session, `getDashboardStats`,
 * `getContinueAttempt` and the student's classes (4 queries). The rank (in
 * the first class) and the recommendations (lessons of their classes) come
 * from the per-class shared leaderboard and catalog caches (B-03); the weekly
 * goal and the chapters touched (B-07) from what those already read.
 */
export default async function DashboardPage() {
  const user = await requireStudent();
  const now = new Date();
  const [stats, open, classes] = await Promise.all([
    getDashboardStats(user.id, now),
    getContinueAttempt(user.id),
    getStudentClasses(user.id),
  ]);
  const home = classes[0] ?? null;
  const [board, ...catalogs] = await Promise.all([
    home ? getLeaderboard({ classId: home.id, period: "all" }) : [],
    // Each class's lessons in the teacher's order; cached per class.
    ...classes
      .slice(0, RECOMMEND_CLASSES)
      .map((c) => getCatalog(c.id, { ...DEFAULT_FILTERS, page: MAX_PAGE })),
  ]);
  const seen = new Set<number>();
  const lessons = catalogs
    .flatMap((c) => c.items)
    .filter((l) => !seen.has(l.id) && seen.add(l.id));
  const rank = leaderboardView(board, user.id).me?.rank ?? null;
  // The test in progress already has its own card.
  const recommended = recommendLessons(
    lessons,
    [...stats.doneLessonIds, ...(open ? [open.lessonId] : [])],
    user.grade,
  );
  const firstName = user.fullName.trim().split(/\s+/).at(-1) ?? "";
  // Nothing in progress: the first recommendation becomes the one big action.
  const featured = open ? null : (recommended[0] ?? null);
  const others = featured ? recommended.slice(1) : recommended;
  // Nothing done yet: explain how the site works (it goes away after one test).
  const firstVisit =
    !open && stats.rating === null && stats.doneLessonIds.length === 0;
  const done = new Set(stats.doneLessonIds);
  const coverage = chapterCoverage(
    catalog,
    lessons.filter((l) => done.has(l.id)),
    user.grade,
  );
  const lead = open
    ? t.leadContinue
    : stats.openMistakes
      ? t.leadMistakes(stats.openMistakes)
      : firstVisit
        ? featured
          ? t.leadFirstLesson
          : t.leadWelcome
        : t.leadDefault;

  const noLessons = classes.length
    ? { title: t.noLessonsTitle, body: t.noLessonsBody }
    : firstVisit
      ? { title: t.whileWaitingTitle, body: t.whileWaitingBody }
      : { title: t.noClassTitle, body: t.noClassBody };

  const recommendations = (
    <section aria-labelledby="recommended-heading" className="space-y-4">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="recommended-heading" className="heading-section">
          {t.recommended}
        </h2>
        <Link
          href="/classes"
          prefetch={false}
          className="shrink-0 font-semibold text-primary text-sm hover:underline"
        >
          {t.seeAll}
        </Link>
      </div>
      {recommended.length ? (
        <>
          {featured && <NextLessonCard lesson={featured} first={firstVisit} />}
          {others.length > 0 && (
            <div className={shelfClass}>
              {others.map((lesson) => (
                <LessonCard key={lesson.id} lesson={lesson} />
              ))}
            </div>
          )}
        </>
      ) : lessons.length ? (
        <EmptyState
          mascot="all-clear"
          title={t.allDoneTitle}
          description={t.allDoneBody}
          action={
            <Link
              href="/classes"
              className={buttonVariants({ variant: "secondary" })}
              prefetch={false}
            >
              {t.seeAll}
            </Link>
          }
        />
      ) : (
        <EmptyState
          mascot={classes.length ? "studying" : "waiting"}
          title={noLessons.title}
          description={noLessons.body}
          action={
            <span className="flex flex-wrap justify-center gap-2">
              <Link
                href={
                  user.grade
                    ? `/ly-thuyet#${gradeAnchor(user.grade)}`
                    : "/ly-thuyet"
                }
                className={buttonVariants({ variant: "secondary" })}
                prefetch={false}
              >
                {t.readTheory}
              </Link>
              <Link
                href="/thi-nghiem"
                className={buttonVariants({ variant: "secondary" })}
                prefetch={false}
              >
                {t.openLabs}
              </Link>
            </span>
          }
        />
      )}
    </section>
  );

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 sm:gap-8">
      <header className="space-y-1">
        <h1 className="heading-page">{shellCopy.greeting(firstName)}</h1>
        <p className="text-muted-foreground sm:text-lg">{lead}</p>
      </header>
      {/* No class yet: getting into one is the only next step. */}
      {firstVisit && !home && <FirstSteps className={null} />}
      {open && (
        <ContinueCard
          attemptId={open.id}
          lessonTitle={open.lessonTitle}
          summary={continueSummary(open.answers, open.deadlineAt, now)}
        />
      )}
      {/* The one next step comes first: the test left open, else a new one. */}
      {!open && recommendations}
      {firstVisit && home && <FirstSteps className={home.name} />}
      {/* Goal, rating and rank are all empty before the first test. */}
      {!firstVisit && (
        <div className="grid animate-rise grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          <WeekGoal
            week={weekOf(stats.activity, vnDateKey(now))}
            className={coverage ? "col-span-2" : "col-span-2 lg:col-span-3"}
          />
          {coverage && (
            <MapTeaser
              coverage={coverage}
              className="col-span-2 max-lg:order-last lg:col-span-1"
            />
          )}
          <div className="col-span-2 flex lg:row-span-2 [&>*]:flex-1">
            <RatingCard rating={stats.rating} recent={stats.recent} />
          </div>
          <StatTiles
            openMistakes={stats.openMistakes}
            rank={rank}
            className={home?.name ?? null}
          />
        </div>
      )}
      <JoinBanner />
      {open && recommendations}
      <section aria-labelledby="labs-heading" className="space-y-4">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="labs-heading" className="heading-section">
            {labFrameCopy.dashboardTitle}
          </h2>
          <Link
            href="/thi-nghiem"
            prefetch={false}
            aria-label={`${labFrameCopy.seeAll}: ${labFrameCopy.dashboardTitle}`}
            className="shrink-0 font-semibold text-primary text-sm hover:underline"
          >
            {labFrameCopy.seeAll}
          </Link>
        </div>
        <LabTiles ids={labsForGrade(user.grade, 4)} short />
      </section>
    </div>
  );
}
