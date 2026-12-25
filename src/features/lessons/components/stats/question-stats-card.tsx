import { Check, X } from "lucide-react";
import { MathText } from "@/components/math-text/math-text";
import { QuestionImage } from "@/components/math-text/question-image";
import { OPTION_LETTERS } from "@/features/grading/domain/grade";
import { cn } from "@/lib/utils";
import type {
  McqDetail,
  QuestionStats,
  ShortDetail,
  TfDetail,
} from "../../domain/stats";
import { questionTypeLabels, statsCopy as t } from "../../messages";
import type { McqQuestion, TfQuestion } from "../../schema";
import type { StatsQuestion } from "../../stats-queries";
import { chartCopy as c } from "./copy";
import { cardId } from "./difficulty";

const pct = t.percent;

type Kind = "right" | "wrong" | "blank";
const FILL: Record<Kind, string> = {
  right: "bg-primary",
  wrong: "bg-danger",
  blank: "teacher-hatch",
};

/**
 * Counts as parts of a bar whose full length is every attempt that had the
 * question, so bars compare across the page. Decorative: the numbers are
 * in the text beside it.
 */
function Bar({
  parts,
  total,
}: {
  parts: readonly [Kind, number][];
  total: number;
}) {
  return (
    <div
      aria-hidden
      className="flex h-2 gap-0.5 overflow-hidden rounded-full bg-muted"
    >
      {parts.map(
        ([kind, n]) =>
          n > 0 &&
          total > 0 && (
            <span
              key={kind}
              className={cn("h-full rounded-[2px]", FILL[kind])}
              style={{ width: `${(n / total) * 100}%` }}
            />
          ),
      )}
    </div>
  );
}

/** What the three fills mean, once above the cards. */
export function AnswerLegend() {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1 text-muted-foreground text-xs">
      {(["right", "wrong", "blank"] as const).map((kind) => (
        <li key={kind} className="flex items-center gap-1.5">
          <span
            aria-hidden
            className={cn("h-2 w-4 rounded-[2px]", FILL[kind])}
          />
          {c[kind]}
        </li>
      ))}
    </ul>
  );
}

/** Names shown before the rest folds away. */
const SHOWN_NAMES = 8;

/** "Sai (2): An, Bình" (B-16). Nothing at all when the list is empty. */
function Who({
  label,
  names,
  tone,
}: {
  label: string;
  names: readonly string[];
  tone: "wrong" | "blank";
}) {
  if (names.length === 0) return null;
  const more = names.slice(SHOWN_NAMES);
  return (
    <div className="text-sm">
      <span
        className={cn(
          "font-medium",
          tone === "wrong" ? "text-danger-text" : "text-muted-foreground",
        )}
      >
        {t.who(label, names.length)}
      </span>{" "}
      <span className="break-words">
        {names.slice(0, SHOWN_NAMES).join(", ")}
      </span>
      {more.length > 0 && (
        <details>
          <summary className="cursor-pointer py-1 font-medium text-primary">
            {t.moreNames(more.length)}
          </summary>
          <span className="break-words">{more.join(", ")}</span>
        </details>
      )}
    </div>
  );
}

function KeyMarker() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2 py-0.5 font-medium text-primary text-xs">
      <Check aria-hidden className="size-3.5" />
      {t.key}
    </span>
  );
}

/**
 * One question of the stats page (S6-05): full-marks rate, average share,
 * and how the answers split. The key is marked with a word and an icon, not
 * color alone. Admin only: it shows the answer key.
 */
export function QuestionStatsCard({
  entry,
  question,
}: {
  entry: QuestionStats;
  question: StatsQuestion;
}) {
  const n = entry.position;
  const headingId = `stats-q-${entry.id}`;
  return (
    <article
      id={cardId(entry.id)}
      aria-labelledby={headingId}
      className={cn(
        "teacher-question grid scroll-mt-32 content-start gap-x-8 gap-y-4 rounded-lg border border-border/70 bg-surface p-5 shadow-card sm:p-6 lg:scroll-mt-6 dark:border-border",
        // Four long options read best beside the question; statements and answers with names go two by two under it.
        entry.type === "mcq" &&
          "lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] print:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]",
      )}
    >
      <div className="flex min-w-0 flex-col gap-3">
        <header className="flex flex-col gap-1">
          <h3 id={headingId} className="font-display font-semibold text-lg">
            {t.questionHeading(n, questionTypeLabels[entry.type])}
          </h3>
          {entry.seen > 0 && entry.fullMarksRate !== null ? (
            <p className="flex flex-wrap gap-x-3 gap-y-1 text-muted-foreground text-sm">
              <span className="font-medium text-foreground">
                {t.fullMarks(
                  pct(entry.fullMarksRate),
                  entry.fullMarks,
                  entry.seen,
                )}
              </span>
              <span>{t.averageShare(pct(entry.averageShare ?? 0))}</span>
              <span>{t.answered(entry.answered, entry.seen)}</span>
            </p>
          ) : (
            <p className="text-muted-foreground text-sm">{t.notSeen}</p>
          )}
        </header>
        <div className="break-words">
          <MathText text={question.stem} />
          {question.image && <QuestionImage media={question.image} />}
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-3">
        {entry.detail.type === "mcq" && question.type === "mcq" && (
          <McqBreakdown n={n} q={question} d={entry.detail} seen={entry.seen} />
        )}
        {entry.detail.type === "tf" && question.type === "tf" && (
          <TfBreakdown n={n} q={question} d={entry.detail} seen={entry.seen} />
        )}
        {entry.detail.type === "short" && question.type === "short" && (
          <ShortBreakdown
            n={n}
            answer={question.answer}
            d={entry.detail}
            seen={entry.seen}
          />
        )}
      </div>
    </article>
  );
}

function McqBreakdown({
  n,
  q,
  d,
  seen,
}: {
  n: number;
  q: Omit<McqQuestion, "explanation">;
  d: McqDetail;
  seen: number;
}) {
  const keyCount = d.options.find((o) => o.isKey)?.count ?? 0;
  return (
    <>
      <ul aria-label={t.optionsLabel(n)} className="flex flex-col gap-2">
        {d.options.map((o) => {
          const option = q.options[o.index];
          return (
            <li
              key={o.index}
              className={cn(
                "flex flex-col gap-1.5 rounded-md border p-2",
                o.isKey && "border-primary/50 bg-primary-soft/50",
              )}
            >
              <div className="flex items-start gap-2 text-sm">
                <span className="font-semibold">
                  {OPTION_LETTERS[o.index]}.
                </span>
                <div className="min-w-0 flex-1 break-words">
                  {option?.text.trim() ? <MathText text={option.text} /> : null}
                  {option?.image && <QuestionImage media={option.image} />}
                </div>
                {o.isKey && <KeyMarker />}
                <span className="shrink-0 num">
                  {t.count(o.count)}
                  {seen > 0 && (
                    <span className="text-muted-foreground">
                      {" "}
                      · {pct(o.count / seen)}
                    </span>
                  )}
                </span>
              </div>
              <Bar
                parts={[[o.isKey ? "right" : "wrong", o.count]]}
                total={seen}
              />
              {!o.isKey && o.count > keyCount && (
                <p className="font-medium text-danger-text text-xs">
                  {c.misleading}
                </p>
              )}
            </li>
          );
        })}
        <li className="flex items-center justify-between gap-2 px-2 text-muted-foreground text-sm">
          <span>{t.blank}</span>
          <span className="num">{t.count(d.blank)}</span>
        </li>
      </ul>
      {seen > 0 && (
        <details className="rounded-md border p-2 text-sm">
          <summary className="cursor-pointer font-medium">
            {t.studentsPerOption}
          </summary>
          <dl className="mt-2 flex flex-col gap-2">
            {d.options.map((o) => (
              <div key={o.index}>
                <dt className="font-medium">
                  {OPTION_LETTERS[o.index]}
                  {o.isKey && ` (${t.key})`} · {t.count(o.count)}
                </dt>
                <dd className="text-muted-foreground">
                  {o.students.length ? o.students.join(", ") : t.nobody}
                </dd>
              </div>
            ))}
            <div>
              <dt className="font-medium">
                {t.blank} · {t.count(d.blank)}
              </dt>
              <dd className="text-muted-foreground">
                {d.blankStudents.length ? d.blankStudents.join(", ") : t.nobody}
              </dd>
            </div>
          </dl>
        </details>
      )}
    </>
  );
}

function TfBreakdown({
  n,
  q,
  d,
  seen,
}: {
  n: number;
  q: Omit<TfQuestion, "explanation">;
  d: TfDetail;
  seen: number;
}) {
  return (
    <ul
      aria-label={t.statementsLabel(n)}
      className="grid gap-2 lg:grid-cols-2 print:grid-cols-2"
    >
      {d.statements.map((s) => (
        <li
          key={s.index}
          className="flex flex-col gap-1.5 rounded-md border p-2"
        >
          <div className="flex items-start gap-2 text-sm">
            <span className="font-semibold">
              {t.statement(String.fromCharCode(97 + s.index))}
            </span>
            <div className="min-w-0 flex-1 break-words">
              <MathText text={q.statements[s.index]?.text ?? ""} />
            </div>
          </div>
          <p className="flex flex-wrap gap-x-3 gap-y-1 text-sm">
            <span>
              {t.keyColumn}:{" "}
              <span className="font-medium">
                {s.answer ? t.trueLabel : t.falseLabel}
              </span>
            </span>
            <span>
              {t.correctColumn}:{" "}
              <span className="num font-medium tabular-nums">
                {s.correctRate === null ? "–" : pct(s.correctRate)}
              </span>{" "}
              <span className="text-muted-foreground">
                ({s.correct}/{seen})
              </span>
            </span>
            <span className="text-muted-foreground">
              {t.blankColumn}: {s.blank}
            </span>
          </p>
          <Bar
            parts={[
              ["right", s.correct],
              ["wrong", seen - s.correct - s.blank],
              ["blank", s.blank],
            ]}
            total={seen}
          />
          <Who label={t.wrong} names={s.wrongStudents} tone="wrong" />
          <Who label={t.blank} names={s.blankStudents} tone="blank" />
        </li>
      ))}
    </ul>
  );
}

function ShortBreakdown({
  n,
  answer,
  d,
  seen,
}: {
  n: number;
  answer: string;
  d: ShortDetail;
  seen: number;
}) {
  const more = d.distinct - d.top.length;
  return (
    <div className="flex flex-col gap-2 text-sm">
      <p>
        <KeyMarker /> <span className="num">{t.shortKey(answer)}</span>
      </p>
      <ul
        aria-label={t.topAnswers(n)}
        className="grid gap-2 lg:grid-cols-2 print:grid-cols-2"
      >
        {d.top.map((a) => (
          <li
            key={a.answer}
            className={cn(
              "flex flex-col gap-1.5 rounded-md border p-2",
              a.correct && "border-primary/50 bg-primary-soft/50",
            )}
          >
            <div className="flex items-center gap-2">
              <span className="min-w-0 flex-1 break-all num">{a.answer}</span>
              <span
                className={cn(
                  "inline-flex items-center gap-1 text-xs",
                  a.correct ? "text-primary" : "text-danger-text",
                )}
              >
                {a.correct ? (
                  <Check aria-hidden className="size-3.5" />
                ) : (
                  <X aria-hidden className="size-3.5" />
                )}
                {a.correct ? t.correct : t.wrong}
              </span>
              <span className="shrink-0 num">{t.count(a.count)}</span>
            </div>
            <Bar
              parts={[[a.correct ? "right" : "wrong", a.count]]}
              total={seen}
            />
            {!a.correct && (
              <Who label={t.wrong} names={a.students} tone="wrong" />
            )}
          </li>
        ))}
        <li className="flex flex-col gap-1 px-2">
          <div className="flex items-center justify-between gap-2 text-muted-foreground">
            <span>{t.blank}</span>
            <span className="num">{t.count(d.blank)}</span>
          </div>
          {d.blankStudents.length > 0 && (
            <p className="break-words">{d.blankStudents.join(", ")}</p>
          )}
        </li>
      </ul>
      {more > 0 && (
        <details className="rounded-md border p-2">
          <summary className="cursor-pointer font-medium">
            {t.moreAnswers(more)}
          </summary>
          <dl className="mt-2 flex flex-col gap-2">
            {d.rest.map((a) => (
              <div key={a.answer}>
                <dt className="num break-all font-medium">
                  {a.answer} ({a.correct ? t.correct : t.wrong})
                </dt>
                <dd className="text-muted-foreground">
                  {a.students.join(", ")}
                </dd>
              </div>
            ))}
          </dl>
        </details>
      )}
    </div>
  );
}
