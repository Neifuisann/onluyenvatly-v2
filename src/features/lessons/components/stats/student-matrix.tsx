import { cn } from "@/lib/utils";
import type { LessonStats } from "../../domain/stats";
import type {
  Mark,
  MatrixCell,
  StudentMatrix,
} from "../../domain/stats-matrix";
import { statsCopy as t } from "../../messages";

const TONE: Record<Mark, string> = {
  right: "text-primary",
  wrong: "bg-danger-soft font-bold text-danger-text",
  blank: "text-muted-foreground",
};

/** A mark is a shape first (✓, a letter, –) and a colour second. */
const GLYPH: Record<Mark, string> = { right: "✓", wrong: "✗", blank: "–" };

const letter = (i: number) => String.fromCharCode(97 + i);

function Cell({ cell }: { cell: MatrixCell | null }) {
  if (!cell)
    return (
      <td className="teacher-cross px-1 py-1.5">
        <span role="img" aria-label={t.notInPaper} />
      </td>
    );
  if (cell.statements.length)
    return (
      <td className="teacher-cross px-1.5 py-1.5">
        <span className="flex justify-center gap-0.5">
          {cell.statements.map((mark, i) => (
            <span
              // biome-ignore lint/suspicious/noArrayIndexKey: statements a, b, c, d never move
              key={i}
              role="img"
              aria-label={`${letter(i)}) ${t.marks[mark]}`}
              title={`${letter(i)}) ${t.marks[mark]}`}
              className={cn(
                "inline-flex h-7 w-6 items-center justify-center rounded-xs text-xs",
                TONE[mark],
              )}
            >
              {mark === "wrong" ? letter(i) : GLYPH[mark]}
            </span>
          ))}
        </span>
      </td>
    );
  const label = t.cellLabel(t.marks[cell.mark], cell.answer);
  return (
    <td className="teacher-cross px-1.5 py-1.5">
      <span
        role="img"
        aria-label={label}
        title={label}
        className={cn(
          "num mx-auto flex h-7 w-fit min-w-7 max-w-24 items-center justify-center rounded-xs px-1.5 text-xs",
          TONE[cell.mark],
        )}
      >
        <span className="truncate">
          {cell.mark === "wrong" ? cell.answer : GLYPH[cell.mark]}
        </span>
      </span>
    </td>
  );
}

/**
 * "Theo học sinh" (B-16): who missed which question, down to the statement.
 * Reads across for a student and down for a question; names and headings
 * stay in place while it scrolls. Admin only.
 */
export function StudentMatrixTable({
  matrix,
  questions,
}: {
  matrix: StudentMatrix;
  questions: LessonStats["questions"];
}) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-muted-foreground text-sm">{t.matrixCaption}</p>
      <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
        {(["right", "wrong", "blank"] as const).map((mark) => (
          <li key={mark} className="flex items-center gap-1.5">
            <span
              aria-hidden
              className={cn(
                "inline-flex size-6 items-center justify-center rounded-xs text-xs",
                TONE[mark],
              )}
            >
              {mark === "wrong" ? "A" : GLYPH[mark]}
            </span>
            {t.legend[mark]}
          </li>
        ))}
      </ul>
      {matrix.students > matrix.rows.length && (
        <p role="note" className="rounded-md bg-muted p-3 text-sm">
          {t.matrixCapped(matrix.rows.length, matrix.students)}
        </p>
      )}
      <section
        aria-label={t.views.students}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a scroll area must be reachable by keyboard
        tabIndex={0}
        className="teacher-matrix max-h-[80vh] overflow-auto rounded-lg border border-border/70 bg-surface shadow-card dark:border-border"
      >
        <div className="w-max min-w-full overflow-clip">
          <table className="w-full border-separate border-spacing-0 text-center text-sm [&_tbody_tr:last-child>*]:border-b-0 [&_td]:border-border/70 [&_td]:border-b [&_th]:border-border/70 [&_th]:border-b">
            <thead>
              <tr>
                <th
                  scope="col"
                  className="sticky top-0 left-0 z-20 bg-muted px-3 py-2 text-left font-semibold"
                >
                  {t.student}
                </th>
                <th
                  scope="col"
                  className="sticky top-0 z-10 bg-muted px-2 py-2 font-semibold"
                >
                  {t.score}
                </th>
                {questions.map((q) => (
                  <th
                    key={q.id}
                    scope="col"
                    className="sticky top-0 z-10 whitespace-nowrap bg-muted px-2 py-2 font-semibold"
                  >
                    {t.questionShort(q.position)}
                    {q.detail.type === "tf" && (
                      <span
                        aria-hidden
                        className="mt-0.5 flex justify-center gap-0.5 font-normal text-muted-foreground text-xs"
                      >
                        {q.detail.statements.map((s) => (
                          <span key={s.index} className="w-6">
                            {letter(s.index)}
                          </span>
                        ))}
                      </span>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {matrix.rows.map((row) => (
                <tr key={row.userId} className="group">
                  <th
                    scope="row"
                    className="sticky left-0 z-10 min-w-32 bg-surface px-3 py-1.5 text-left font-medium group-hover:bg-muted sm:whitespace-nowrap"
                  >
                    {row.name}
                  </th>
                  <td className="num px-2 py-1.5 font-semibold group-hover:bg-muted/50">
                    {row.score10 === null
                      ? "–"
                      : row.score10.toLocaleString("vi-VN")}
                  </td>
                  {row.cells.map((cell, i) => (
                    <Cell key={questions[i]?.id ?? i} cell={cell} />
                  ))}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th
                  scope="row"
                  className="sticky bottom-0 left-0 z-20 bg-muted px-3 py-2 text-left font-semibold"
                >
                  {t.everyone}
                </th>
                <td className="sticky bottom-0 z-10 bg-muted" />
                {questions.map((q) => (
                  <td
                    key={q.id}
                    className="num sticky bottom-0 z-10 bg-muted px-2 py-2 font-semibold"
                  >
                    {q.fullMarksRate === null ? (
                      "–"
                    ) : (
                      <>
                        {t.percent(q.fullMarksRate)}
                        <span
                          aria-hidden
                          className="mx-auto mt-1 block h-1 w-full min-w-7 max-w-16 overflow-hidden rounded-full bg-border"
                        >
                          <span
                            className="block h-full bg-primary"
                            style={{ width: t.percent(q.fullMarksRate) }}
                          />
                        </span>
                      </>
                    )}
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </div>
  );
}
