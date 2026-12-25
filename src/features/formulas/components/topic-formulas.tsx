import { ArrowRight, Sigma } from "lucide-react";
import { sheetHref, topicFormulas } from "../domain/sheet";
import { formulasCopy as t } from "../messages";

/** The formulas of a theory page: links only, so the page gets no heavier. */
export function TopicFormulas({
  grade,
  chapter,
  slug,
}: {
  grade: number;
  chapter: string;
  slug: string;
}) {
  const formulas = topicFormulas(grade, chapter, slug);
  if (formulas.length === 0) return null;
  return (
    <section aria-labelledby="topic-formulas" className="study-of-topic">
      <h2 id="topic-formulas" className="heading-section">
        <Sigma aria-hidden />
        {t.ofTopic}
      </h2>
      <ul>
        {formulas.map((f) => (
          <li key={f.id}>
            {/* Plain links: the sheet scrolls to its anchor itself. */}
            <a href={`${sheetHref(grade)}#${f.id}`}>
              {f.name}
              <ArrowRight aria-hidden />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
