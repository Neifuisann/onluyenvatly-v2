import { formatClock, formatDateTime, formatScore } from "@/lib/dates";
import { correctCount, type ReviewPart } from "../../domain/review";
import { questionTypeNames, resultCopy, reviewCopy } from "../../messages";
import type { AttemptView } from "../../queries";
import { resultPrintCopy as t } from "../../result-copy";

/**
 * The head of the printed paper, instead of the score panel, whose navy
 * would only cost ink. Same numbers; the parts only with the review.
 */
export function PrintHead({
  attempt,
  title,
  student,
  parts,
}: {
  attempt: AttemptView;
  title: string;
  /** Null for the teacher's copy: a line to write the name on. */
  student: string | null;
  parts: ReviewPart[] | null;
}) {
  const score = `${formatScore(attempt.score ?? 0)}/${formatScore(attempt.maxScore)}`;
  const right = correctCount(attempt.items, attempt.earned);
  return (
    <div className="hidden border-foreground border-b-2 pb-3 print:block">
      <p className="heading-page">{title}</p>
      <dl className="mt-2 grid grid-cols-2 gap-x-6 gap-y-1 text-sm">
        <Row label={t.student}>
          {student ?? (
            <span className="inline-block w-40 border-foreground/50 border-b border-dotted">
              &nbsp;
            </span>
          )}
        </Row>
        <Row label={t.score}>
          {t.outOfTen(formatScore(attempt.score10 ?? 0))} · {score}đ ·{" "}
          {resultCopy.correct(right, attempt.items.length)}
        </Row>
        {attempt.submittedAt && (
          <Row label={t.submitted}>{formatDateTime(attempt.submittedAt)}</Row>
        )}
        {attempt.timeTakenSec !== null && (
          <Row label={t.time}>{formatClock(attempt.timeTakenSec)}</Row>
        )}
        {parts &&
          parts.length > 1 &&
          parts.map((p) => (
            <Row key={p.type} label={questionTypeNames[p.type]}>
              {reviewCopy.partScore(
                p.right,
                p.items.length,
                formatScore(p.earned),
                formatScore(p.max),
              )}
            </Row>
          ))}
      </dl>
    </div>
  );
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="num flex gap-1.5">
      <dt className="shrink-0">{label}:</dt>
      <dd className="min-w-0 font-semibold">{children}</dd>
    </div>
  );
}
