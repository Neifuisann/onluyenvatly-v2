import "server-only";
import { BookOpen } from "lucide-react";
import Link from "next/link";
import { renderMathText, renderTex } from "@/components/math-text/render";
import { MathHtml } from "@/components/math-text/render-nodes";
import { cardClass } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { formulaTopic } from "../domain/sheet";
import type { Formula } from "../domain/types";
import { formulasCopy as t } from "../messages";

export const Tex = ({ tex, display }: { tex: string; display?: boolean }) => (
  <MathHtml
    html={renderTex(tex, display ?? false)}
    display={display ?? false}
  />
);

/**
 * One formula on the sheet. The deck copies its `data-card` parts for the two
 * faces of the card, so nothing is sent twice.
 */
export function FormulaEntry({ formula: f }: { formula: Formula }) {
  const topic = formulaTopic(f);
  return (
    <article
      id={f.id}
      aria-labelledby={`${f.id}-name`}
      className={cn(cardClass, "study-formula")}
    >
      <h3 id={`${f.id}-name`} data-card="name" className="study-formula-name">
        {f.name}
      </h3>
      <div data-card="lines" className="study-formula-lines">
        {f.lines.map((line) => (
          <div key={line.tex}>
            {line.label && <p>{line.label}</p>}
            <Tex tex={`\\displaystyle ${line.tex}`} />
          </div>
        ))}
      </div>
      <dl data-card="symbols" className="study-formula-symbols">
        {f.symbols.map((s) => (
          <div key={s.tex}>
            <dt>
              <Tex tex={s.tex} />
            </dt>
            <dd>
              {s.meaning} <span className="study-formula-unit">({s.unit})</span>
            </dd>
          </div>
        ))}
      </dl>
      <div data-card="condition" className="study-formula-condition">
        {renderMathText(f.condition)}
      </div>
      <Link href={topic.href} prefetch={false} className="study-formula-topic">
        <BookOpen aria-hidden />
        <span>
          <span className="sr-only">{t.theory} </span>
          {topic.title}
        </span>
      </Link>
    </article>
  );
}
