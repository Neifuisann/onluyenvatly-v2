/**
 * "Trộn đề" (B-16): one lesson → many printed exams. Two ways to build them:
 * every question in a new order (`shuffle`), or a few questions drawn from
 * each section of a question bank (`draw`). Pure and seeded: the same lesson,
 * settings and seed always give the same exams, so an answer key exported
 * later still fits the paper that was handed out.
 *
 * An exam holds ready-to-print questions: options are already in their new
 * order and the key, the solution's letters and "câu 3 và câu 4" follow.
 */
import { createRng, type Rng, shuffle } from "../../attempts/domain/random.ts";
import { OPTION_LETTERS } from "../../grading/domain/grade.ts";
import {
  type McqQuestion,
  QUESTION_TYPES,
  type Question,
  type QuestionType,
  type TfQuestion,
} from "../../lessons/schema.ts";

export const MAX_EXAMS = 24;
export const MAX_SECTIONS = 60;

export type MixMode = "shuffle" | "draw";

/** Consecutive questions of the bank (0-based, inclusive) and how many to draw. */
export type Section = { from: number; to: number; take: number };

export type MixOptions = {
  mode: MixMode;
  count: number;
  /** The first exam's code; the next ones count up. */
  firstCode: string;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  shuffleStatements: boolean;
  sections: readonly Section[];
  seed: number;
};

export type ExamItem = {
  /** 0-based position in the original lesson. */
  source: number;
  /** 1-based number inside its part (each part starts again at 1). */
  number: number;
  question: Question;
};

export type Exam = { code: string; items: ExamItem[] };

/** Questions that must stay together, in order. */
export type Unit = {
  type: QuestionType;
  members: number[];
  /** How many of them, from the first, the shared stem is for (1 = none). */
  shared: number;
};

// ───────────── Shared stems ─────────────

const NUMBERS =
  /câu\s+(\d+)(?:\s*,\s*(?:câu\s+)?\d+)*\s*(?:và|đến|tới|-|–|—)\s*(?:câu\s+)?(\d+)/iu;
const SHARED =
  /(?:dùng|sử dụng|dữ kiện|thông tin|đề bài|đoạn|trả lời|cho)(?:(?!\n\n).)*?câu\s+\d+/isu;
const MAX_LINKED = 6;

/** "…trả lời câu 3 và câu 4" → 2 questions share this stem; else 1. */
export function linkedCount(stem: string): number {
  const m = NUMBERS.exec(stem);
  if (!m || !SHARED.test(stem)) return 1;
  const n = Number(m[2]) - Number(m[1]) + 1;
  return n >= 2 && n <= MAX_LINKED ? n : 1;
}

const PREVIOUS =
  /(?<!\p{L})(?:câu|bài)\s+(?:(?:hỏi|toán)\s+)?(?:ở\s+)?(?:trên|trước|vừa rồi)(?!\p{L})/iu;
const ONE_NUMBER = /(?<!\p{L})(câu\s+)(\d+)(?![\p{L}\d])/iu;

/**
 * Whether question `i` needs the one before it: "ở câu trên", or "kết quả câu
 * 2" when that is its number, counted through the lesson or within its part.
 */
function leansBack(questions: readonly Question[], i: number): boolean {
  const q = questions[i] as Question;
  if (questions[i - 1]?.type !== q.type) return false;
  if (PREVIOUS.test(q.stem)) return true;
  const n = Number(ONE_NUMBER.exec(q.stem)?.[2]);
  return (
    n === i ||
    n === questions.slice(0, i).filter((x) => x.type === q.type).length
  );
}

/**
 * The bank as units. A stem that names k question numbers holds the k − 1
 * questions after it (same type): only how many are named matters, because
 * teachers number either through the exam or per part. A question that leans
 * on the one before it joins that one's unit.
 */
export function unitsOf(questions: readonly Question[]): Unit[] {
  const units: Unit[] = [];
  let i = 0;
  while (i < questions.length) {
    const q = questions[i] as Question;
    const want = linkedCount(q.stem);
    const members = [i];
    while (
      members.length < want &&
      questions[i + members.length]?.type === q.type
    )
      members.push(i + members.length);
    const before = units.at(-1);
    if (before && members.length === 1 && leansBack(questions, i))
      before.members.push(i);
    else units.push({ type: q.type, members, shared: members.length });
    i += members.length;
  }
  return units;
}

/** The stem of a unit's member, naming the unit's new numbers. */
function stemIn(unit: Unit, offset: number, stem: string, first: number) {
  if (offset < unit.shared)
    return unit.shared > 1 ? renumberStem(stem, first, unit.shared) : stem;
  // It leans on the question just before it: "câu trên", or its number.
  if (PREVIOUS.test(stem)) return stem;
  return stem.replace(ONE_NUMBER, `$1${first + offset - 1}`);
}

/** The linked stem with its questions' new numbers. */
export function renumberStem(stem: string, first: number, count: number) {
  const last = first + count - 1;
  return stem.replace(NUMBERS, (match) => {
    const word = match.slice(0, 3);
    return `${word} ${first} ${count === 2 ? "và" : "đến"} câu ${last}`;
  });
}

// ───────────── Options that point at other options ─────────────

const NAMES_LETTERS =
  /(?:^|[^\p{L}])(?:[Cc]ả|[Đđ]áp án|[Pp]hương án|[Cc]âu|Ý|ý)\s+[A-F](?![\p{L}\p{N}])|(?:^|[^\p{L}\p{N}])[A-F]\s*(?:,|và|hoặc)\s*[A-F](?![\p{L}\p{N}])/u;
const NAMES_ALL =
  /(?:đáp án|phương án|câu|ý|phát biểu|nhận định|kết luận|trường hợp|yếu tố|điều)[^.]{0,20}\strên|(?:tất cả|cả ba|cả bốn|cả hai|cả \d)[^.]{0,30}(?:đúng|sai|trên)|cả (?:hai|ba|bốn|\d) (?:đáp án|phương án|ý|trường hợp)|không có (?:đáp án|phương án|câu|ý|phát biểu)|^\s*(?:một )?(?:đáp án|phương án|kết quả|giá trị|trường hợp) khác\s*\.?\s*$/iu;

/**
 * `all`: an option names letters ("Cả A và B"), so nothing may move.
 * `last`: the last option sums up the others ("Tất cả đều đúng"): it stays
 * last and the rest may move.
 */
export function optionPin(q: McqQuestion): "none" | "last" | "all" {
  // Formulas are full of capital letters that are not options.
  const texts = q.options.map((o) => o.text.replace(/\$[^$]*\$/g, " "));
  if (texts.some((t) => NAMES_LETTERS.test(t))) return "all";
  const at = texts.findIndex((t) => NAMES_ALL.test(t));
  if (at < 0) return "none";
  return at === texts.length - 1 ? "last" : "all";
}

/** "A", "A, C", "A và D". */
const LETTERS = "[A-F](?:\\s*(?:,|;|/|và|hoặc)\\s*[A-F])*";
const SAYS_LETTER = new RegExp(
  `(?<!\\p{L})((?:chọn|loại(?:\\s+(?:trừ|bỏ))?|đáp án|phương án)(?:\\s+(?:đúng|sai))?(?:\\s+là)?\\s*:?\\s*\\**\\s*)(${LETTERS})(?![\\p{L}\\p{N}])`,
  "giu",
);
/** "A. …", "B sai vì…"; not "A: biên độ", which explains a symbol. */
const LINE_LETTER = new RegExp(
  `^(\\s*\\**)(${LETTERS})(?=\\s*(?:[.)][\\s*]|:?\\s*(?:sai|đúng)(?!\\p{L})))`,
  "gimu",
);

/** "Chọn B" in a solution, after the options moved (`order[new] = old`). */
export function remapLetters(text: string, order: readonly number[]): string {
  const move = (_: string, before: string, letters: string) =>
    before +
    // Capitals only: a lower-case "chọn a…" is a word, not an option.
    letters.replace(/(?<!\p{L})[A-F](?!\p{L})/gu, (letter) => {
      const old = (OPTION_LETTERS as readonly string[]).indexOf(letter);
      const now = order.indexOf(old);
      return now < 0 ? letter : (OPTION_LETTERS[now] ?? letter);
    });
  return text.replace(SAYS_LETTER, move).replace(LINE_LETTER, move);
}

function mixOptions(q: McqQuestion, rng: Rng): McqQuestion {
  const pin = optionPin(q);
  if (pin === "all") return q;
  const all = q.options.map((_, i) => i);
  const order =
    pin === "last"
      ? [...shuffle(all.slice(0, -1), rng), all.length - 1]
      : shuffle(all, rng);
  return {
    ...q,
    options: order.map((i) => q.options[i] as McqQuestion["options"][number]),
    answer: order.indexOf(q.answer),
    ...(q.explanation && {
      explanation: remapLetters(q.explanation, order),
    }),
  };
}

// ───────────── True/false statements ─────────────

const letterOf = (i: number) => String.fromCharCode(97 + i);

/**
 * A solution written statement by statement ("a) Đúng vì… b) Sai vì…"), as
 * its intro and one part per statement; null when it isn't written that way.
 */
function statementParts(text: string, count: number) {
  const parts = text.split(/^(?=\s*[a-h]\)\s)/mu);
  const intro = /^\s*[a-h]\)\s/u.test(parts[0] ?? "") ? "" : parts.shift();
  const inOrder =
    parts.length === count &&
    parts.every((p, i) => p.trimStart().startsWith(`${letterOf(i)})`));
  return inOrder ? { intro: intro ?? "", parts } : null;
}

const MENTIONS_STATEMENT =
  /(?:^|[\s(])[a-h]\)|(?:ý|câu|mệnh đề)\s+[a-h](?!\p{L})/iu;

/** Statements keep their order when the text points at them by letter. */
export function statementsPinned(q: TfQuestion): boolean {
  if (q.statements.some((s) => MENTIONS_STATEMENT.test(s.text))) return true;
  return Boolean(
    q.explanation &&
      MENTIONS_STATEMENT.test(q.explanation) &&
      !statementParts(q.explanation, q.statements.length),
  );
}

function mixStatements(q: TfQuestion, rng: Rng): TfQuestion {
  if (statementsPinned(q)) return q;
  const order = shuffle(
    q.statements.map((_, i) => i),
    rng,
  );
  const split = q.explanation
    ? statementParts(q.explanation, q.statements.length)
    : null;
  return {
    ...q,
    statements: order.map(
      (i) => q.statements[i] as TfQuestion["statements"][number],
    ),
    ...(split && {
      explanation: (
        split.intro +
        order
          .map((old, now) =>
            (split.parts[old] ?? "")
              .trim()
              .replace(/^[a-h]\)/u, `${letterOf(now)})`),
          )
          .join("\n")
      ).trim(),
    }),
  };
}

// ───────────── Sections of a bank ─────────────

/** `total` questions cut into `parts` runs as equal as possible. */
export function evenSections(
  total: number,
  parts: number,
  take = 1,
): Section[] {
  const n = Math.max(1, Math.min(parts, total, MAX_SECTIONS));
  const out: Section[] = [];
  let from = 0;
  for (let i = 0; i < n && total > 0; i++) {
    const size = Math.floor(total / n) + (i < total % n ? 1 : 0);
    out.push({ from, to: from + size - 1, take: Math.min(take, size) });
    from += size;
  }
  return out;
}

/** Cuts before question `at`, or joins the two sections already cut there. */
export function toggleCut(sections: readonly Section[], at: number): Section[] {
  const i = sections.findIndex((s) => s.from <= at && at <= s.to);
  const s = sections[i];
  if (!s || at === 0) return [...sections];
  if (s.from === at) {
    const before = sections[i - 1] as Section;
    return [
      ...sections.slice(0, i - 1),
      { from: before.from, to: s.to, take: before.take },
      ...sections.slice(i + 1),
    ];
  }
  if (sections.length >= MAX_SECTIONS) return [...sections];
  const clamp = (from: number, to: number) => ({
    from,
    to,
    take: Math.min(s.take, to - from + 1),
  });
  return [
    ...sections.slice(0, i),
    clamp(s.from, at - 1),
    clamp(at, s.to),
    ...sections.slice(i + 1),
  ];
}

/** Moves the end of section `i`; the next section gives or takes the rest. */
export function moveEnd(
  sections: readonly Section[],
  i: number,
  to: number,
): Section[] {
  const s = sections[i];
  const next = sections[i + 1];
  if (!s || !next) return [...sections];
  const end = Math.max(s.from, Math.min(to, next.to - 1));
  return sections.map((x, j) => {
    if (j === i) return { ...x, to: end, take: fit(x.take, end - x.from + 1) };
    if (j === i + 1)
      return { ...x, from: end + 1, take: fit(x.take, x.to - end) };
    return x;
  });
}

const fit = (take: number, size: number) => Math.max(0, Math.min(take, size));

/** Sections cover 0…total−1 in order, without gaps. */
export function sectionsFit(sections: readonly Section[], total: number) {
  let next = 0;
  for (const s of sections) {
    const size = s.to - s.from + 1;
    if (s.from !== next || size < 1 || s.take < 0 || s.take > size)
      return false;
    next = s.to + 1;
  }
  return next === total && sections.length > 0;
}

/** Units wholly inside a section; a shared stem cut in two is never drawn. */
function unitsIn(units: readonly Unit[], s: Section): Unit[] {
  return units.filter(
    (u) =>
      (u.members[0] as number) >= s.from &&
      (u.members.at(-1) as number) <= s.to,
  );
}

/** Which question counts a section can give exactly (subset sums of its units). */
function reachable(units: readonly Unit[], max: number): boolean[] {
  const ok = Array.from({ length: max + 1 }, (_, i) => i === 0);
  for (const u of units)
    for (let n = max; n >= u.members.length; n--)
      if (ok[n - u.members.length]) ok[n] = true;
  return ok;
}

/** Indexes of the sections that cannot give the number asked of them. */
export function shortSections(
  questions: readonly Question[],
  sections: readonly Section[],
): number[] {
  const units = unitsOf(questions);
  return sections.flatMap((s, i) =>
    reachable(unitsIn(units, s), s.take)[s.take] ? [] : [i],
  );
}

/**
 * `take` questions from a section, least used first, so 15 exams from 85
 * questions use the whole bank before repeating any.
 */
function drawFrom(
  units: readonly Unit[],
  take: number,
  used: Map<Unit, number>,
  rng: Rng,
): Unit[] {
  const order = shuffle(units, rng).sort(
    (a, b) => (used.get(a) ?? 0) - (used.get(b) ?? 0),
  );
  const out: Unit[] = [];
  let left = take;
  for (const [i, u] of order.entries()) {
    const size = u.members.length;
    // Only if the units after it can still fill what remains.
    if (size > left || !reachable(order.slice(i + 1), left - size)[left - size])
      continue;
    out.push(u);
    used.set(u, (used.get(u) ?? 0) + 1);
    left -= size;
    if (left === 0) break;
  }
  return out;
}

// ───────────── Exams ─────────────

/** 101, 102… keeping the leading zeros of "001". */
export function examCodes(first: string, count: number): string[] {
  const start = /^\d{1,6}$/.test(first.trim()) ? first.trim() : "101";
  return Array.from({ length: count }, (_, i) =>
    String(Number(start) + i).padStart(start.length, "0"),
  );
}

export function buildExams(
  questions: readonly Question[],
  options: MixOptions,
): Exam[] {
  const units = unitsOf(questions);
  const used = new Map<Unit, number>();
  const count = Math.max(1, Math.min(options.count, MAX_EXAMS));
  return examCodes(options.firstCode, count).map((code, e) => {
    // Its own stream per exam: asking for more exams keeps the first ones.
    const rng = createRng(options.seed + Math.imul(e + 1, 0x9e3779b1));
    const chosen =
      options.mode === "draw"
        ? options.sections.flatMap((s) =>
            drawFrom(unitsIn(units, s), s.take, used, rng),
          )
        : units;
    return { code, items: layOut(questions, chosen, options, rng) };
  });
}

/** Parts in the national exam's order, numbered from 1 in each part. */
function layOut(
  questions: readonly Question[],
  chosen: readonly Unit[],
  o: MixOptions,
  rng: Rng,
): ExamItem[] {
  return QUESTION_TYPES.flatMap((type) => {
    const ofType = chosen.filter((u) => u.type === type);
    const ordered = o.shuffleQuestions ? shuffle(ofType, rng) : ofType;
    let number = 0;
    return ordered.flatMap((unit) => {
      const first = number + 1;
      return unit.members.map((source, offset): ExamItem => {
        number += 1;
        let q = questions[source] as Question;
        if (q.type === "mcq" && o.shuffleOptions) q = mixOptions(q, rng);
        if (q.type === "tf" && o.shuffleStatements) q = mixStatements(q, rng);
        const stem = stemIn(unit, offset, q.stem, first);
        if (stem !== q.stem) q = { ...q, stem };
        return { source, number, question: q };
      });
    });
  });
}

/** The key as a teacher reads it: `B`, `ĐSĐS`, `1,5`. */
export function answerText(q: Question): string {
  switch (q.type) {
    case "mcq":
      return OPTION_LETTERS[q.answer] ?? "";
    case "tf":
      return q.statements.map((s) => (s.answer ? "Đ" : "S")).join("");
    case "short":
      return q.answer.replace(".", ",");
  }
}

export type AnswerPart = {
  type: QuestionType;
  /** One row per question number, one cell per exam. */
  rows: { number: number; answers: string[] }[];
};

/** The answer table of every exam: one part per question type present. */
export function answerParts(exams: readonly Exam[]): AnswerPart[] {
  return QUESTION_TYPES.flatMap((type) => {
    const columns = exams.map((e) =>
      e.items.filter((i) => i.question.type === type),
    );
    const length = Math.max(0, ...columns.map((c) => c.length));
    if (length === 0) return [];
    return [
      {
        type,
        rows: Array.from({ length }, (_, n) => ({
          number: n + 1,
          answers: columns.map((c) => {
            const q = c[n]?.question;
            return q ? answerText(q) : "";
          }),
        })),
      },
    ];
  });
}

/** How often each question of the bank is used, by source index. */
export function usage(exams: readonly Exam[], total: number): number[] {
  const out = Array.from({ length: total }, () => 0);
  for (const e of exams)
    for (const i of e.items) out[i.source] = (out[i.source] ?? 0) + 1;
  return out;
}
