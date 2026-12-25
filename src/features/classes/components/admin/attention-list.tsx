import Link from "next/link";
import { cardClass } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { AttentionStudent } from "../../domain/attention";
import { parseReportParams, slipsHref } from "../../domain/report";
import { attentionCopy as t } from "../../report-copy";

type Entry = AttentionStudent & {
  classId: number;
  /** Shown on the overview, where several classes mix. */
  className?: string;
};

/** Everything else on the slip stays at its default. */
const slipHref = (s: Entry) =>
  slipsHref(s.classId, parseReportParams({}), s.id);

function Student({ s }: { s: Entry }) {
  return (
    <li className="flex flex-col gap-x-6 gap-y-2 py-3.5 sm:flex-row sm:items-center">
      <div className="min-w-0 flex-1 space-y-1">
        <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <Link
            href={`/admin/students/${s.id}`}
            prefetch={false}
            aria-label={t.profile(s.fullName)}
            className="break-words font-semibold hover:text-primary hover:underline"
          >
            {s.fullName}
          </Link>
          {s.reasons.map((r) => (
            <span
              key={r.kind}
              className="rounded-full bg-accent-soft px-2.5 py-0.5 font-medium text-accent-text text-xs"
            >
              {t.tags[r.kind]}
            </span>
          ))}
        </p>
        <p className="num text-muted-foreground text-sm">
          {s.reasons.map(t.reason).join(" ")}
          {s.className && (
            <>
              {" "}
              <Link
                href={`/admin/classes/${s.classId}/report?sort=missing`}
                prefetch={false}
                className="font-medium text-foreground underline decoration-border underline-offset-4 hover:text-primary"
              >
                {t.classLink(s.className)}
              </Link>
            </>
          )}
        </p>
      </div>
      <Link
        href={slipHref(s)}
        prefetch={false}
        aria-label={t.slipFor(s.fullName)}
        className="inline-flex min-h-11 shrink-0 items-center self-start rounded-full bg-muted px-4 font-medium text-sm transition-colors hover:bg-primary-soft hover:text-primary sm:self-center"
      >
        {t.slip}
      </Link>
    </li>
  );
}

const listClass = "flex flex-col divide-y divide-border/70 dark:divide-border";

/**
 * "Cần chú ý" (B-04): who may need a word, and the facts behind it. The
 * rules are `domain/attention.ts`; how they work is one tap away.
 */
export function AttentionBlock({
  students,
  visible,
  more = 0,
}: {
  students: readonly Entry[];
  /** The rest folds away. */
  visible: number;
  /** Students not in `students` at all (the overview's cut). */
  more?: number;
}) {
  const rest = students.slice(visible);
  return (
    <section
      aria-labelledby="attention-heading"
      className={cn(cardClass, "flex flex-col gap-2 p-5 sm:p-6")}
    >
      <div className="space-y-1">
        <h2 id="attention-heading" className="heading-section">
          {t.title}
        </h2>
        <p className="text-muted-foreground text-sm">
          {students.length ? t.lead : t.none}
        </p>
      </div>
      {students.length > 0 && (
        <ul aria-label={t.listLabel} className={listClass}>
          {students.slice(0, visible).map((s) => (
            <Student key={s.id} s={s} />
          ))}
        </ul>
      )}
      {rest.length > 0 && (
        <details>
          <summary className="inline-flex min-h-11 cursor-pointer items-center font-medium text-primary text-sm hover:underline">
            {t.showRest(rest.length)}
          </summary>
          <ul className={listClass}>
            {rest.map((s) => (
              <Student key={s.id} s={s} />
            ))}
          </ul>
        </details>
      )}
      {more > 0 && <p className="text-sm">{t.more(more)}</p>}
      <details className="text-muted-foreground text-sm">
        <summary className="inline-flex min-h-11 cursor-pointer items-center hover:text-foreground">
          {t.how}
        </summary>
        <p className="max-w-2xl pb-1">{t.howBody}</p>
      </details>
    </section>
  );
}
