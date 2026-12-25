import "../../styles/progress.css";
import { Settings } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { Mascot } from "@/components/mascot";
import { buttonVariants } from "@/components/ui/button";
import { catalog } from "@/content/ly-thuyet/catalog";
import { accountCopy } from "@/features/account/messages";
import { requireStudent } from "@/features/auth/guards";
import {
  AccuracyBars,
  typeLabel,
} from "@/features/profile/components/accuracy-bars";
import { HistoryList } from "@/features/profile/components/history-list";
import { KnowledgeMap } from "@/features/profile/components/knowledge-map";
import { RatingChartLazy } from "@/features/profile/components/rating-chart-lazy";
import { knowledgeMap } from "@/features/profile/domain/mastery";
import {
  ACCURACY_WINDOW,
  accuracyBreakdown,
  activeStreak,
  parseHistoryPage,
} from "@/features/profile/domain/profile";
import { profileCopy as t } from "@/features/profile/messages";
import {
  getLearningRecord,
  getMyHistory,
  getProfileSummary,
  getRatingHistory,
} from "@/features/profile/queries";
import { TierBadge, TierEmblem } from "@/features/rating/components/tier-badge";
import { initials } from "@/features/rating/domain/leaderboard";
import { tierOf } from "@/features/rating/domain/rating";
import { formatRating } from "@/features/rating/messages";
import { formatScore, vnDateKey } from "@/lib/dates";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: t.title };

/**
 * `/profile` (05 §1, 01 R7): overview, the knowledge map (B-07), rating chart
 * (Recharts, lazy), accuracy by question type, and my history with "Xem
 * thêm". Four per-user reads; the map and the accuracy share one.
 */
export default async function ProfilePage({
  searchParams,
}: PageProps<"/profile">) {
  const user = await requireStudent();
  const page = parseHistoryPage(await searchParams);
  const [summary, ratingHistory, record, history] = await Promise.all([
    getProfileSummary(user.id),
    getRatingHistory(user.id),
    getLearningRecord(user.id),
    getMyHistory(user.id, page),
  ]);
  const map = knowledgeMap(catalog, record.rows, user.grade);
  const { byType } = accuracyBreakdown(record.rows);
  // What the map has no lamp for: mixed tests and the teacher's own topics.
  const { byChapter } = accuracyBreakdown(
    map.unplaced.map((r) => ({ ...r, chapter: r.chapter ?? t.mixedTests })),
  );
  const streak = activeStreak(summary.activeDays, vnDateKey(new Date()));
  const first = ratingHistory[0];
  const last = ratingHistory.at(-1);
  const subtitle = [
    summary.className,
    user.grade ? t.gradeLabel(user.grade) : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <header className="flex items-center gap-4">
        <span
          aria-hidden
          className="flex size-16 shrink-0 items-center justify-center rounded-full bg-primary font-bold font-display text-primary-foreground text-xl sm:size-20 sm:text-2xl"
        >
          {initials(user.fullName)}
        </span>
        <div className="min-w-0">
          <h1 className="break-words heading-page">{user.fullName}</h1>
          {subtitle && <p className="text-muted-foreground">{subtitle}</p>}
        </div>
        {summary.rating !== null && (
          <TierEmblem
            tier={tierOf(summary.rating)}
            size={72}
            className="ml-auto hidden animate-pop sm:block"
          />
        )}
        <Link
          href="/settings"
          prefetch={false}
          aria-label={accountCopy.openSettings}
          className={buttonVariants({
            variant: "ghost",
            size: "icon",
            className: summary.rating === null ? "ml-auto" : "ml-auto sm:ml-0",
          })}
        >
          <Settings aria-hidden />
        </Link>
      </header>

      <section aria-label={t.overview}>
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label={t.rating}>
            {summary.rating === null ? (
              <span className="font-medium">{t.noRating}</span>
            ) : (
              <span className="flex flex-col items-start gap-1.5">
                <Num>{formatRating(summary.rating)}</Num>
                <TierBadge rating={summary.rating} />
              </span>
            )}
            {summary.peak !== null && (
              <span className="mt-1.5 block text-muted-foreground text-xs">
                {t.peak(formatRating(summary.peak))}
              </span>
            )}
          </Stat>
          <Stat label={t.tests}>
            <Num>{summary.tests}</Num>
          </Stat>
          <Stat label={t.average}>
            <Num>
              {summary.average === null ? "–" : formatScore(summary.average)}
            </Num>
          </Stat>
          <Stat label={t.streak}>
            <Num>{streak}</Num>{" "}
            <span className="text-muted-foreground">{t.days}</span>
            <LastDays active={summary.activeDays} />
          </Stat>
        </dl>
      </section>

      <KnowledgeMap map={map} hiddenLessons={record.hiddenLessons} />

      {/* Nothing to draw before the first test: the history says what to do. */}
      {(first || history.items.length > 0) && (
        <section
          aria-labelledby="chart-heading"
          className="space-y-3 rounded-lg border border-border/70 bg-surface p-5 shadow-card sm:p-6 dark:border-border"
        >
          <h2 id="chart-heading" className="heading-section">
            {t.chartTitle}
          </h2>
          {first && last && ratingHistory.length > 1 ? (
            <figure className="space-y-2">
              <RatingChartLazy
                points={ratingHistory.map((p) => ({
                  t: p.at.getTime(),
                  r: p.rating,
                }))}
              />
              <figcaption className="text-muted-foreground text-sm">
                {t.chartSummary(
                  formatRating(first.rating),
                  formatRating(last.rating),
                  ratingHistory.length,
                )}
              </figcaption>
            </figure>
          ) : (
            <div className="flex items-center gap-4">
              <Mascot pose="graph" size={88} className="shrink-0" />
              <p className="text-muted-foreground">{t.chartEmpty}</p>
            </div>
          )}
        </section>
      )}

      {byType.length > 0 && (
        <section
          aria-labelledby="accuracy-heading"
          className="space-y-4 rounded-lg border border-border/70 bg-surface p-5 shadow-card sm:p-6 dark:border-border"
        >
          <div className="space-y-1">
            <h2 id="accuracy-heading" className="heading-section">
              {t.accuracyTitle}
            </h2>
            <p className="text-muted-foreground text-sm">
              {t.accuracyLead(ACCURACY_WINDOW)}
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <AccuracyBars title={t.byType} entries={byType} label={typeLabel} />
            <AccuracyBars title={t.byChapter} entries={byChapter} />
          </div>
        </section>
      )}

      <section
        aria-labelledby="history-heading"
        className="flex flex-col gap-3"
      >
        <h2 id="history-heading" className="heading-section">
          {t.historyTitle}
        </h2>
        {history.items.length ? (
          <HistoryList items={history.items} />
        ) : (
          <EmptyState
            mascot="laptop"
            title={t.historyEmptyTitle}
            description={t.historyEmptyBody}
            action={
              <Link
                href="/classes"
                className={buttonVariants()}
                prefetch={false}
              >
                {t.findLesson}
              </Link>
            }
          />
        )}
        {history.hasMore && (
          <Link
            href={`/profile?page=${page + 1}`}
            prefetch={false}
            scroll={false}
            className={buttonVariants({
              variant: "secondary",
              className: "self-center",
            })}
          >
            {t.loadMore}
          </Link>
        )}
      </section>
    </div>
  );
}

function Stat({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-border/70 bg-surface p-5 shadow-card dark:border-border">
      <dt className="text-muted-foreground text-sm">{label}</dt>
      <dd className="mt-1">{children}</dd>
    </div>
  );
}

/** The last seven days, today on the right: a filled dot is a day with a test. */
function LastDays({ active }: { active: readonly string[] }) {
  const now = Date.now();
  return (
    <span aria-hidden className="mt-2.5 flex gap-1.5">
      {[6, 5, 4, 3, 2, 1, 0].map((ago) => {
        const day = vnDateKey(new Date(now - ago * 24 * 60 * 60 * 1000));
        return (
          <span
            key={ago}
            className={cn(
              "size-3 rounded-full",
              active.includes(day) ? "bg-accent" : "bg-border",
              ago === 0 &&
                "ring-2 ring-primary ring-offset-2 ring-offset-surface",
            )}
          />
        );
      })}
    </span>
  );
}

/** Only the figure is in the display face: its tight tracking squashes words. */
const Num = ({ children }: { children: React.ReactNode }) => (
  <span className="num font-display font-semibold text-2xl tracking-tight">
    {children}
  </span>
);
