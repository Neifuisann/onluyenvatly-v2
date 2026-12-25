/**
 * An exam pasted from Word or a PDF → the editor's text format (04 §3.3).
 * Pure pattern work, no AI: splits options that share a line, drops the
 * "PHẦN I" headings, copies shared data into the questions that use it, and
 * marks answers from wherever the paper keeps them: a table at the end,
 * "Chọn B" in a solution, "(Đ)" after a statement, or the letter the teacher
 * underlined or coloured (`Rich`, from the clipboard's HTML).
 */
import { parseLessonText } from "./parser.ts";
import { classifyLine, escapeLine, normalizeInput } from "./text-format.ts";

/** How a character was formatted in Word; bits, so they combine. */
export const MARK = { underline: 1, highlight: 2, color: 4, bold: 8 } as const;

/** A line and, when it came from Word, each character's `MARK` bits. */
export type Rich = { text: string; marks?: readonly number[] };

export type Tidied = {
  text: string;
  questions: number;
  /** Questions whose answer was found. */
  answered: number;
};

/** No line of an exam is longer; such a line is kept whole, not searched. */
const LINE_MAX = 3000;

type Item = { text: string[]; star: boolean; marks: number };
type Question = {
  part: number;
  no: number;
  stem: string[];
  options: Item[];
  statements: Item[];
  short: string | null;
  points: string | null;
  hint: string[] | null;
  /** The next plain lines belong to the hint. */
  inHint: boolean;
  solution: string[] | null;
};
/** What an answer table or a solution says about one question. */
type KeyEntry = {
  part: number;
  no: number;
  value: string;
  solution: string[];
};

const HEADER =
  /^(?:câu|bài)\s*(?:hỏi\s*)?(\d{1,3})\s*((?:\([^()]{1,30}\)|\[[^[\]]{1,30}\])?)\s*([:.)]?)(?=\s|$)\s*(.*)$/iu;
const POINTS_TAG = /^[([]\s*(\d+(?:[.,]\d+)?)\s*(?:pts?|điểm|đ)\s*[)\]]$/iu;
const PART =
  /^(?:phần|dạng)\s+([IVX]+|\d+)(?=[\s.:–-]|$)|^(I{1,3}|IV|V)\s*[.:]\s*(?=(?:phần|trắc nghiệm|câu trắc nghiệm|trả lời ngắn|đúng|tự luận)(?!\p{L}))/iu;
const INSTRUCTION =
  /thí sinh (?:trả lời|chỉ|chọn)|(?:trong )?mỗi câu(?: hỏi)?,? |mỗi ý |phương án lựa chọn|trả lời ngắn\.?$/iu;
/** What the mixer prints where a question has no solution. */
const NO_SOLUTION = /^câu này chưa có hướng dẫn giải\.?$/iu;
const END = /^[\s\-–—_=.*]*hết[\s\-–—_=.*]*$/iu;
const KEY_HEADING =
  /^(?:bảng\s+)?(?:đáp án|hướng dẫn chấm)(?:\s+(?:chi tiết|tham khảo|đề|mã đề|và|môn).*)?\s*:?$/iu;
const SOLUTIONS_HEADING =
  /^(?:(?:đáp án|bảng đáp án) và )?(?:hướng dẫn giải|lời giải)(?: chi tiết)?\s*:?$/iu;
const SOLUTION =
  /^(?:giải thích|hướng dẫn(?: giải)?|lời giải(?: chi tiết)?|giải)\s*(?::\s*(.*)|\.?$)/iu;
const ANSWER_LINE =
  /^(?:đáp án(?: đúng)?|đáp số|đ\/?s|trả lời|answer|key)\s*(?:là\s*)?[:.]\s*(.*)$/iu;
const CHOOSE =
  /(?:^|[\s.(→⇒])chọn\s+(?:đáp án\s+|phương án\s+|ý\s+)?([A-F])(?![\p{L}\d])/iu;
/** An answer and nothing else: `B.`, `0,63 s`, `Đ S Đ S`. */
const BARE_ANSWER =
  /^(?:[A-F]\W*|[+-]?\d[\d.,]*\s*\S{0,8}|(?:[a-h]\s*[).:]\s*)?[ĐSđs](?:[\s,;]|[a-h]\s*[).:]|[ĐSđs])*)$/u;
const SHARED =
  /^(?:sử dụng|dùng)\s.*?(?:cho|để trả lời)\s.*?câu(?: hỏi)?\s*(\d+)(?:\s*(và|,|đến|-|–)\s*(?:câu\s*)?(\d+))?[^:.]*[:.]?\s*(.*)$/iu;

const clean = (s: string) => s.replace(/[ \u00a0]+/g, " ").trim();

function slice(line: Rich, from: number, to?: number): Rich {
  return {
    text: line.text.slice(from, to),
    ...(line.marks && { marks: line.marks.slice(from, to) }),
  };
}

function trimmed(line: Rich): Rich {
  const from = line.text.length - line.text.trimStart().length;
  return slice(line, from, Math.max(from, line.text.trimEnd().length));
}

/** Marks the label carries, or every character after it does. */
function marksOf(label: Rich, body: Rich): number {
  let own = 0;
  for (let i = 0; i < label.text.length; i++)
    if (/\p{L}/u.test(label.text[i] ?? "")) own |= label.marks?.[i] ?? 0;
  let all = body.text.trim() ? 15 : 0;
  for (let i = 0; i < body.text.length; i++)
    if (body.text[i]?.trim()) all &= body.marks?.[i] ?? 0;
  return own | all;
}

/** Formulas blanked out, same length: `$A.$` is not a label. */
const outsideMath = (text: string) =>
  text.replace(/\$[^$\n]+\$/g, (m) => "\u0001".repeat(m.length));

type Label = { at: number; end: number; star: boolean };

/** `B.` or `B)`, after a space: `b)` for statements. */
function findLabel(
  text: string,
  letter: string,
  from: number,
  close: string,
): Label | null {
  const re = new RegExp(
    `(^|[\\s.;,])(\\*?)${letter}\\s?[${close}](?!\\p{L})\\s*`,
    "gu",
  );
  re.lastIndex = from;
  let m = re.exec(text);
  if (!m) return null;
  // "4 C. C. 6 C.": the first C is a unit, the label is the next one.
  for (;;) {
    const again = new RegExp(`^\\*?${letter}\\s?[${close}]`, "u").exec(
      text.slice(m.index + m[0].length),
    );
    if (!again) break;
    re.lastIndex = m.index + m[0].length - 1;
    const next = re.exec(text);
    if (!next) break;
    m = next;
  }
  const at = m.index + (m[1]?.length ?? 0);
  return { at, end: m.index + m[0].length, star: m[2] === "*" };
}

/** Cuts a line at its labels; `before` is what comes ahead of the first. */
function splitLabels(
  line: Rich,
  first: string,
  close: string,
): { before: Rich; items: { star: boolean; marks: number; body: Rich }[] } {
  const labels: Label[] = [];
  const text = outsideMath(line.text);
  let code = first.charCodeAt(0);
  let from = 0;
  for (;;) {
    const l = findLabel(text, String.fromCharCode(code), from, close);
    if (!l) break;
    labels.push(l);
    from = l.end;
    // The next label may follow directly ("A. B. …" for picture options).
    if (from > 0) from -= 1;
    code += 1;
  }
  return {
    before: slice(line, 0, labels[0]?.at ?? line.text.length),
    items: labels.map((l, i) => {
      const body = slice(line, l.end, labels[i + 1]?.at);
      return {
        star: l.star,
        marks: marksOf(slice(line, l.at, l.end), body),
        body,
      };
    }),
  };
}

/** `Đ`, `Đúng`, `D` → true; `S`, `Sai` → false. */
function truth(word: string): boolean | null {
  if (/^(?:đ|đúng|d|t)$/iu.test(word)) return true;
  return /^(?:s|sai|f)$/iu.test(word) ? false : null;
}

/** `a) Đ b) S…`, `Đ S Đ S`, `ĐSĐS`; null unless there are `count`. */
function truths(value: string, count: number): boolean[] | null {
  const compact = value.replace(/[a-h]\s*[).:-]/gu, " ");
  const words = /^[đdsĐDS]+$/u.test(compact.replace(/[\s,;.–-]/g, ""))
    ? [...compact.replace(/[\s,;.–-]/g, "")]
    : compact.split(/[\s,;.–-]+/).filter(Boolean);
  const out = words.map(truth);
  return out.length === count && out.every((t) => t !== null)
    ? (out as boolean[])
    : null;
}

/** "0,63 s." → "0,63": the sheet takes a number without its unit. */
function shortValue(raw: string): string {
  const s = clean(raw)
    .replace(/[.;]$/, "")
    // "$0{,}63$ s", typed as an equation.
    .replace(/^\$([^$\\]+)\$/, "$1")
    .replace("{,}", ",");
  const m =
    /^([+-]?\d+(?:[.,]\d+)?)\s*(?:[\p{L}Ω°%µ][\p{L}Ω°%µ/.²³⁻¹\d]{0,9})?$/u.exec(
      s.replace(/^[^=]{0,12}=\s*/, ""),
    );
  return m?.[1] ?? s;
}

/** Applies an answer to a question; false when it doesn't fit. */
function applyAnswer(q: Question, value: string): boolean {
  if (q.options.length) {
    const letter = /^\W*([A-F])(?![\p{L}\d])/u.exec(value)?.[1];
    const option = letter && q.options[letter.charCodeAt(0) - 65];
    if (!option) return false;
    for (const o of q.options) o.star = o === option;
    return true;
  }
  if (q.statements.length) {
    const t = truths(value, q.statements.length);
    if (!t) return false;
    q.statements.forEach((s, i) => {
      s.star = t[i] ?? false;
    });
    q.short = "tf";
    return true;
  }
  const v = shortValue(value);
  if (!v || v.length > 40) return false;
  q.short = v;
  return true;
}

/** The answer table and solutions after the exam. */
function readKey(lines: readonly string[]): KeyEntry[] {
  const entries: KeyEntry[] = [];
  let part = 0;
  let numbers: number[] = [];
  let open: KeyEntry | null = null;
  let solutions = false;
  const add = (no: number, value: string) => {
    const e = { part, no, value: clean(value), solution: [] };
    entries.push(e);
    return e;
  };
  for (const line of lines) {
    if (!line || line.length > LINE_MAX) continue;
    if (PART.test(line)) {
      part += 1;
      open = null;
      numbers = [];
      continue;
    }
    if (KEY_HEADING.test(line) || SOLUTIONS_HEADING.test(line)) {
      // The solutions repeat the parts from the first one.
      if (entries.length) part = 0;
      solutions = SOLUTIONS_HEADING.test(line);
      open = null;
      continue;
    }
    // A table: a row of numbers, then a row of answers.
    const row = line.replace(/^(?:câu(?: hỏi)?|đáp án|đ\/?a)\s*:?\s+/iu, "");
    if (/^\d{1,3}(?:[\s|]+\d{1,3})+$/.test(row) && !open) {
      const n = row.split(/[\s|]+/).map(Number);
      if (n.every((x, i) => i === 0 || x === (n[i - 1] ?? 0) + 1)) {
        numbers = n;
        continue;
      }
    }
    if (numbers.length) {
      const cells = row.split(/[\s|]+/);
      if (cells.length === numbers.length) {
        numbers.forEach((n, i) => {
          add(n, cells[i] ?? "");
        });
        numbers = [];
        continue;
      }
    }
    // "1.B  2.A  3-D": several on a line.
    const many = [
      ...line.matchAll(
        /(?<![\d,.])(\d{1,3})\s*[.:)\-–]?\s*([A-F])(?![\p{L}\d)])/gu,
      ),
    ];
    if (many.length > 1) {
      open = null;
      for (const m of many) add(Number(m[1]), m[2] ?? "");
      continue;
    }
    const h = HEADER.exec(line) ?? /^(\d{1,3})()\s*([.:)])\s*(.*)$/u.exec(line);
    if (h) {
      const rest = h[4] ?? "";
      const chosen = CHOOSE.exec(rest)?.[1];
      // "Câu 2: Ta có…" starts a solution; "Câu 2: 0,63" is the answer.
      const prose =
        chosen || (solutions ? !BARE_ANSWER.test(rest) : rest.length > 60);
      open = add(Number(h[1]), chosen ?? (prose ? "" : rest));
      if (prose) open.solution.push(rest);
      continue;
    }
    if (open) {
      const said = CHOOSE.exec(line)?.[1] ?? ANSWER_LINE.exec(line)?.[1];
      if (said) open.value = clean(said);
      const s = SOLUTION.exec(line);
      const text = s ? (s[1] ?? "") : line;
      if (text) open.solution.push(text);
    }
  }
  return entries;
}

/** `*` for the one option that looks different from the others. */
function answerFromMarks(q: Question) {
  if (q.options.some((o) => o.star) || q.statements.some((s) => s.star)) return;
  for (const bit of [MARK.underline, MARK.highlight, MARK.color, MARK.bold]) {
    const options = q.options.filter((o) => o.marks & bit);
    if (q.options.length > 1 && options.length === 1) {
      for (const o of options) o.star = true;
      return;
    }
    const statements = q.statements.filter((s) => s.marks & bit);
    if (
      bit !== MARK.bold &&
      statements.length > 0 &&
      (statements.length < q.statements.length || bit !== MARK.color)
    ) {
      for (const s of statements) s.star = true;
      return;
    }
  }
}

function answerFromSuffix(q: Question) {
  const suffix =
    /\s*(?:[([]\s*(đúng|sai|đ|s)\s*[)\]]|[-–→⇒:]\s*(đúng|sai))\s*\.?$/iu;
  const found = q.statements.map((s) => suffix.exec(s.text.at(-1) ?? ""));
  if (!found.length || found.some((m) => m === null)) return;
  q.statements.forEach((s, i) => {
    const m = found[i];
    if (!m) return;
    s.star = truth(m[1] ?? m[2] ?? "") ?? false;
    s.text[s.text.length - 1] = (s.text.at(-1) ?? "").slice(0, m.index);
  });
  q.short = "tf";
}

const answered = (q: Question) =>
  q.options.length
    ? q.options.some((o) => o.star)
    : q.short !== null || q.statements.some((s) => s.star);

/** Lines of text: what would read as an option or a header is escaped. */
const body = (lines: readonly string[]) =>
  lines
    .filter(Boolean)
    .join("\n")
    .split("\n")
    .map((l, i) =>
      i > 0 && /^(?:option|statement|header)$/.test(classifyLine(l).kind)
        ? escapeLine(l, "body")
        : l,
    )
    .join("\n");

function write(q: Question, no: number): string {
  const item = (label: string, i: Item) =>
    `${i.star ? "*" : ""}${label} ${body(i.text)}`.trim();
  const out = [`Câu ${no}: ${body(q.stem)}`.trim()];
  q.options.forEach((o, i) => {
    out.push(item(`${"ABCDEF"[i]}.`, o));
  });
  q.statements.forEach((s, i) => {
    out.push(item(`${"abcdefgh"[i]})`, s));
  });
  if (!q.options.length && !q.statements.length)
    out.push(`Answer: ${q.short ?? ""}`.trim());
  if (q.points) out.push(`[${q.points} điểm]`);
  const hint = q.hint?.filter(Boolean) ?? [];
  if (hint.length) out.push(`Gợi ý: ${body(hint)}`);
  const solution = q.solution?.filter(Boolean) ?? [];
  if (solution.length) out.push(`Giải thích: ${solution.join("\n")}`);
  return out.join("\n");
}

/** `null` when there is no question in the text. */
export function tidyExam(
  input: readonly Rich[],
  { start = 1 }: { start?: number } = {},
): Tidied | null {
  const lines = input.map(trimmed);
  const questions: Question[] = [];
  let part = 0;
  let cur: Question | null = null;
  let shared: { from: number; to: number; text: string[] } | null = null;
  const passages: { part: number; from: number; to: number; text: string[] }[] =
    [];
  let skipping = false;
  let keyAt = -1;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line) continue;
    const text = line.text;
    if (NO_SOLUTION.test(text)) continue;
    if (text.length > LINE_MAX) {
      cur?.stem.push(clean(text));
      continue;
    }
    if (END.test(text)) {
      keyAt = i + 1;
      break;
    }
    if (
      questions.length &&
      (KEY_HEADING.test(text) ||
        (SOLUTIONS_HEADING.test(text) &&
          text === text.toUpperCase() &&
          /^câu\s*1(?!\d)|^phần/iu.test(
            lines.slice(i + 1).find((l) => l.text)?.text ?? "",
          )))
    ) {
      keyAt = i;
      break;
    }
    if (PART.test(text)) {
      part += 1;
      cur = null;
      shared = null;
      skipping = true;
      continue;
    }
    if (skipping && (!text || (INSTRUCTION.test(text) && !HEADER.test(text))))
      continue;
    const s = SHARED.exec(text);
    if (s) {
      const from = Number(s[1]);
      shared = {
        from,
        to: s[3] ? Number(s[3]) : from,
        text: s[4] ? [s[4]] : [],
      };
      passages.push({ part, ...shared });
      cur = null;
      continue;
    }
    const h = HEADER.exec(text);
    const next = (questions.at(-1)?.no ?? 0) + 1;
    if (
      h &&
      // Without a colon, "Câu 5 và câu 6…" is a sentence, not a header.
      (h[3] ||
        h[2] ||
        !h[4] ||
        (/^\p{Lu}/u.test(h[4]) && [1, next].includes(Number(h[1]))))
    ) {
      skipping = false;
      shared = null;
      const tag = POINTS_TAG.exec(h[2] ?? "");
      cur = {
        part,
        no: Number(h[1]),
        stem: [],
        options: [],
        statements: [],
        short: null,
        points: tag?.[1] ?? null,
        hint: null,
        inHint: false,
        solution: null,
      };
      questions.push(cur);
      const rest = h[4] ?? "";
      if (rest) read(cur, slice(line, text.length - rest.length));
      continue;
    }
    if (shared) {
      if (text) passages.at(-1)?.text.push(text);
      continue;
    }
    if (cur && text) read(cur, line);
  }
  if (!questions.length) return null;

  function read(q: Question, line: Rich) {
    const text = line.text;
    if (q.solution) {
      const chosen = CHOOSE.exec(text)?.[1];
      if (chosen && !answered(q)) applyAnswer(q, chosen);
      q.solution.push(text);
      return;
    }
    const sol = SOLUTION.exec(text);
    if (sol) {
      q.solution = [];
      if (sol[1]) read(q, { text: sol[1] });
      return;
    }
    const hint = classifyLine(text.trim());
    if (hint.kind === "hint") {
      q.hint = [...(q.hint ?? []), clean(hint.rest)];
      q.inHint = true;
      return;
    }
    const inHint = q.inHint;
    q.inHint = false;
    const said = ANSWER_LINE.exec(text)?.[1] ?? null;
    if (said !== null) {
      const reason = /^[A-F]\s*[.,;:]\s+(\S.*)$/u.exec(said)?.[1];
      if (applyAnswer(q, said) && q.options.length && reason)
        q.solution = [reason];
      return;
    }
    if (q.options.length && /^chọn/iu.test(text)) {
      const chosen = CHOOSE.exec(text)?.[1];
      if (chosen && applyAnswer(q, chosen)) return;
    }

    // "B. Từ B đến C." ends a line, then "C. …" starts the next: the first
    // C was a word.
    const word = String.fromCharCode(64 + q.options.length);
    const before = q.options.at(-2);
    if (
      before &&
      !q.options.at(-1)?.text.join("") &&
      new RegExp(`^\\*?${word}\\s?[.)]`, "u").test(text)
    ) {
      q.options.pop();
      before.text.push(`${before.text.pop() ?? ""} ${word}.`);
    }
    const letter = String.fromCharCode(65 + q.options.length);
    const upper = splitLabels(line, letter, ".)");
    const starts = !upper.before.text.trim();
    if (
      upper.items.length &&
      (starts || (upper.items.length > 2 && !q.statements.length))
    ) {
      // "a) … b) …" were steps in the stem: the real options come now.
      q.stem.push(
        ...q.statements.map((s, i) => `${"abcdefgh"[i]}) ${s.text.join("\n")}`),
      );
      q.statements = [];
      push(q, q.options, upper);
      return;
    }
    if (!q.options.length) {
      const small = String.fromCharCode(97 + q.statements.length);
      const lower = splitLabels(line, small, ".)");
      if (lower.items.length && !lower.before.text.trim()) {
        push(q, q.statements, lower);
        return;
      }
    }
    if (inHint) {
      q.hint?.push(clean(text));
      q.inHint = true;
      return;
    }
    const last = q.options.at(-1) ?? q.statements.at(-1);
    if (last) last.text.push(clean(text));
    else q.stem.push(clean(text));
  }

  function push(
    q: Question,
    list: Item[],
    cut: ReturnType<typeof splitLabels>,
  ) {
    const before = clean(cut.before.text);
    if (before) (list.at(-1)?.text ?? q.stem).push(before);
    for (const i of cut.items)
      list.push({ text: [clean(i.body.text)], star: i.star, marks: i.marks });
  }

  for (const q of questions) {
    answerFromSuffix(q);
    answerFromMarks(q);
    const data = passages.filter(
      (p) => p.part === q.part && q.no >= p.from && q.no <= p.to,
    );
    if (data.length) q.stem.unshift(...data.flatMap((p) => p.text));
  }

  if (keyAt >= 0) {
    const entries = readKey(lines.slice(keyAt).map((l) => clean(l.text)));
    const parts = entries.some((e) => e.part > 0) && part > 0;
    const repeats = new Set(questions.map((q) => q.no)).size < questions.length;
    for (const e of entries) {
      const same = questions.filter(
        (q) => q.no === e.no && (!parts || !e.part || q.part === e.part),
      );
      // Numbering restarts and the table doesn't say the part: fit by type.
      for (const q of repeats && !parts ? same : same.slice(0, 1)) {
        if (repeats && !parts && answered(q)) continue;
        const fits = e.value ? applyAnswer(q, e.value) : false;
        if (e.solution.length && (fits || !repeats || parts) && !q.solution)
          q.solution = e.solution;
        if (fits) break;
      }
    }
  }

  return {
    text: questions.map((q, i) => write(q, start + i)).join("\n\n"),
    questions: questions.length,
    answered: questions.filter(answered).length,
  };
}

/** Plain pasted text as lines. */
export const plainLines = (text: string): Rich[] =>
  normalizeInput(text.replace(/[\u200b\u200e\u200f\ufeff]/g, ""))
    .split("\n")
    .map((t) => ({ text: t }));

const errorsIn = (text: string) =>
  parseLessonText(text).issues.filter((i) => i.severity === "error").length;

/**
 * The tidied paste, or null to paste it as it is: nothing to gain, or the
 * text already follows the format. Never trades one mistake for another: the
 * result must have fewer errors than the original (or the same errors and an
 * answer the plain text could not show).
 */
export function tidyPaste(
  lines: readonly Rich[],
  options: { start?: number } = {},
): Tidied | null {
  const plain = lines.map((l) => l.text).join("\n");
  const before = errorsIn(plain);
  if (before === 0) return null;
  const tidied = tidyExam(lines, options);
  return tidied && errorsIn(tidied.text) < before ? tidied : null;
}
