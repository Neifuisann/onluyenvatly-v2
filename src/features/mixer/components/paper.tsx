import { QuestionImage } from "@/components/math-text/question-image";
import { PreviewMathText } from "@/features/lessons/components/editor/preview-math";
import type { Question } from "@/features/lessons/schema";
import { cn } from "@/lib/utils";
import { optionColumns, type PaperHeader } from "../domain/docx";
import { type AnswerPart, answerText, type Exam } from "../domain/mix";
import { paperCopy as p, mixerCopy as t } from "../messages";

const COLUMNS = {
  1: "grid-cols-1",
  2: "grid-cols-1 sm:grid-cols-2",
  4: "grid-cols-2 sm:grid-cols-4",
} as const;

/**
 * One exam as it will print: the same header, parts, numbering and option
 * columns as the Word file (`domain/docx.ts`).
 */
export function Paper({
  exam,
  header,
  showKeys,
}: {
  exam: Exam;
  header: PaperHeader;
  showKeys: boolean;
}) {
  const types = [...new Set(exam.items.map((i) => i.question.type))];
  return (
    <article
      aria-label={t.paperLabel(exam.code)}
      className="rounded-sm border border-border/70 bg-surface px-4 py-6 font-serif text-[0.9375rem] leading-relaxed shadow-raised sm:px-10 sm:py-9 dark:border-border"
    >
      <header className="grid gap-4 text-center sm:grid-cols-[2fr_3fr]">
        <p className="font-bold">{header.school || p.schoolBlank}</p>
        <div>
          <p className="font-bold uppercase">{header.title}</p>
          {header.subject && (
            <p className="font-bold">{p.subject(header.subject)}</p>
          )}
          {header.minutes && (
            <p className="text-sm italic">{p.minutes(header.minutes)}</p>
          )}
        </div>
      </header>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <p className="min-w-0 overflow-hidden text-ellipsis whitespace-nowrap max-sm:hidden">
          {p.candidate}
        </p>
        <p className="border border-foreground px-3 py-1 font-bold">
          {p.code(exam.code)}
        </p>
      </div>
      {types.map((type, index) => {
        const items = exam.items.filter((i) => i.question.type === type);
        const [title, how] = p.part(type, items.length);
        return (
          <section key={type} className="mt-5">
            {types.length > 1 && (
              <h3 className="mb-2 text-wrap">
                <b>
                  {p.partNumber(index)} {title}
                </b>{" "}
                {how}
              </h3>
            )}
            <ol className="flex flex-col gap-3">
              {items.map((i) => (
                <li
                  key={i.source}
                  // Long papers: only what is on screen is laid out.
                  className="[contain-intrinsic-size:auto_9rem] [content-visibility:auto]"
                >
                  <PaperQuestion
                    question={i.question}
                    number={i.number}
                    showKeys={showKeys}
                  />
                </li>
              ))}
            </ol>
          </section>
        );
      })}
      <p className="mt-6 text-center font-bold">{p.end}</p>
    </article>
  );
}

const inlineText = "[&>p]:inline";

function PaperQuestion({
  question: q,
  number,
  showKeys,
}: {
  question: Question;
  number: number;
  showKeys: boolean;
}) {
  const key = "font-semibold text-success-text";
  return (
    <>
      <div className="break-words">
        <b>{p.question(number)}</b>
        {/* The first paragraph runs on from the number, as in print. */}
        <PreviewMathText
          text={q.stem}
          className="inline [&>p:first-child]:inline"
        />
        {q.image && <QuestionImage media={q.image} className="mx-auto" />}
      </div>
      {q.type === "mcq" && (
        <ul
          className={cn(
            "mt-1 grid gap-x-4 gap-y-0.5 pl-4",
            COLUMNS[optionColumns(q.options)],
          )}
        >
          {q.options.map((o, i) => (
            <li
              // biome-ignore lint/suspicious/noArrayIndexKey: options have no id; the list is redrawn whole
              key={i}
              className={cn(
                "min-w-0 break-words",
                showKeys && i === q.answer && key,
              )}
            >
              <b>{"ABCDEF"[i]}. </b>
              <span className="contents">
                <PreviewMathText
                  text={o.text}
                  className={cn("inline", inlineText)}
                />
              </span>
              {o.image && <QuestionImage media={o.image} />}
            </li>
          ))}
        </ul>
      )}
      {q.type === "tf" && (
        <ul className="mt-1 flex flex-col gap-0.5 pl-4">
          {q.statements.map((s, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: statements have no id; the list is redrawn whole
            <li key={i} className="break-words">
              <b>{String.fromCharCode(97 + i)}) </b>
              <PreviewMathText
                text={s.text}
                className={cn("inline", inlineText)}
              />
              {showKeys && (
                <span className={key}>
                  {" "}
                  {s.answer ? p.statementTrue : p.statementFalse}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
      {q.type === "short" && showKeys && (
        <p className={cn("pl-4", key)}>{p.answerIs(answerText(q))}</p>
      )}
    </>
  );
}

/** The answer table, one part under the other, as in "Bang-dap-an.docx". */
export function AnswerTables({
  codes,
  parts,
}: {
  codes: readonly string[];
  parts: readonly AnswerPart[];
}) {
  return (
    <div className="flex flex-col gap-6">
      {parts.map((part, index) => (
        <section key={part.type} className="flex flex-col gap-2">
          <h3 className="font-semibold">
            {parts.length > 1 && `${p.partNumber(index)} `}
            {p.part(part.type, part.rows.length)[0]}
          </h3>
          <section
            aria-label={p.part(part.type, part.rows.length)[0]}
            // biome-ignore lint/a11y/noNoninteractiveTabindex: a scroll area must be reachable by keyboard
            tabIndex={0}
            className="max-h-[32rem] overflow-auto rounded-md border border-border/70 dark:border-border"
          >
            <table className="num w-full border-collapse text-center text-sm">
              <thead className="sticky top-0 z-10 bg-muted">
                <tr>
                  <th
                    scope="col"
                    className="sticky left-0 bg-muted px-3 py-2 font-semibold"
                  >
                    {p.numberColumn}
                  </th>
                  {codes.map((c) => (
                    <th
                      key={c}
                      scope="col"
                      className="px-3 py-2 font-bold font-display"
                    >
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70 dark:divide-border">
                {part.rows.map((r) => (
                  <tr key={r.number} className="hover:bg-muted/50">
                    <th
                      scope="row"
                      className="sticky left-0 bg-surface px-3 py-1.5 font-semibold text-muted-foreground"
                    >
                      {r.number}
                    </th>
                    {r.answers.map((a, i) => (
                      <td key={codes[i]} className="px-3 py-1.5 font-medium">
                        {a || "–"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </section>
      ))}
      {parts.some((x) => x.type === "tf") && (
        <p className="text-muted-foreground text-sm">{p.tfLegend}</p>
      )}
    </div>
  );
}
