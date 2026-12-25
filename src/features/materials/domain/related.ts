import { allTopics, foldVietnamese, type TopicRef } from "./materials";
import type { MaterialCatalog } from "./types";

/**
 * Which theory pages go with a lesson (B-17). Lessons are named by hand ("2.2
 * CÁC ĐẲNG QUÁ TRÌNH, PHƯƠNG TRÌNH TTKLT"), so pages are matched on pairs of
 * neighbouring words, and a pair counts for more the fewer pages have it.
 */
function pairs(text: string): Set<string> {
  const out = new Set<string>();
  for (const part of foldVietnamese(text).split(/[^a-z0-9 ]+/)) {
    const words = part.split(" ").filter((w) => /^[a-z]+$/.test(w));
    for (let i = 1; i < words.length; i++)
      out.add(`${words[i - 1]} ${words[i]}`);
  }
  return out;
}

const topicPairs = (r: TopicRef) =>
  pairs([r.topic.title, ...r.topic.subtopics].join("; "));

/** Shared only by a page or two: enough to be about the same thing. */
const ENOUGH = 0.5;

function best(
  topics: readonly TopicRef[],
  text: string,
  grade: number | null,
  max: number,
) {
  const wanted = pairs(text);
  if (!wanted.size) return [];
  const known = topics.map((ref) => ({ ref, has: topicPairs(ref) }));
  const weight = new Map(
    [...wanted].map((p) => {
      const n = known.filter((k) => k.has.has(p)).length;
      return [p, n ? 1 / n : 0];
    }),
  );
  const scored = known
    .map(({ ref, has }) => ({
      ref,
      score:
        [...weight].reduce((sum, [p, w]) => sum + (has.has(p) ? w : 0), 0) *
        // The lesson's own grade wins between pages about the same thing.
        (ref.grade === grade ? 1.5 : 1),
    }))
    .filter((x) => x.score >= ENOUGH)
    .sort((a, b) => b.score - a.score);
  const top = scored[0]?.score ?? 0;
  return scored
    .filter((x) => x.score >= top / 3)
    .slice(0, max)
    .map((x) => x.ref);
}

/** The first pages of the chapter with that name, whichever its grade. */
function inChapter(topics: readonly TopicRef[], name: string, max: number) {
  const wanted = foldVietnamese(name).trim();
  if (!wanted) return [];
  const hit = topics.find((r) => {
    const title = foldVietnamese(r.chapter.title);
    return title.startsWith(wanted) || wanted.startsWith(title);
  })?.chapter;
  return topics.filter((r) => r.chapter === hit).slice(0, max);
}

/**
 * At most `max` pages: by the lesson's title, else by its chapter. Any grade
 * counts (a lesson may still follow the old programme), its own first.
 */
export function relatedTopics(
  catalog: MaterialCatalog,
  lesson: { title: string; chapter: string | null; grade: number | null },
  max = 2,
): TopicRef[] {
  const all = allTopics(catalog);
  const byTitle = best(all, lesson.title, lesson.grade, max);
  return byTitle.length ? byTitle : inChapter(all, lesson.chapter ?? "", max);
}
