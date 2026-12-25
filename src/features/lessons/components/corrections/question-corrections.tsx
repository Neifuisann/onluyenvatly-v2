"use client";

import {
  ArrowDown,
  BookOpenCheck,
  Gift,
  PenLine,
  RotateCcw,
  Save,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { pointsPlan } from "@/features/grading/domain/points";
import { cn } from "@/lib/utils";
import { correctQuestions } from "../../admin-actions";
import { diffCorrections, pointsEditable } from "../../domain/corrections";
import { liveQuestions } from "../../domain/summary";
import { questionsCopy as t } from "../../messages";
import type { LessonConfig, Question } from "../../schema";
import { questionTexts, TexProvider } from "../editor/preview-math";
import { PreviewQuestion } from "../editor/preview-question";
import { type NoteKind, QuestionNote } from "./question-note";

const iconButton =
  "flex size-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-[1.125rem]";

/**
 * The published version, question by question (B-10, Azota's "Sửa đề"):
 * a letter sets the key, a statement's pill flips it, plus points, "Tặng
 * điểm" and delete. Changes collect in a working copy; "Lưu" sends them as
 * one correction and the server regrades every attempt on the version.
 * "Sửa nội dung" opens the one-question editor. Worked solutions are written
 * under each question (B-16); saving only those regrades nothing.
 */
export function QuestionCorrections({
  lessonId,
  questions,
  config,
  submitted,
  locked,
}: {
  lessonId: number;
  /** The current version's questions, removed ones included. */
  questions: Question[];
  config: Pick<LessonConfig, "points" | "hints">;
  submitted: number;
  /** Corrections are refused (draft or archived): read-only. */
  locked: boolean;
}) {
  const [draft, setDraft] = useState(questions);
  const [confirm, setConfirm] = useState(false);
  /** The solution or hint being written (one at a time). */
  const [writing, setWriting] = useState<{ id: string; kind: NoteKind }>();
  const [message, setMessage] = useState<{ text: string; error: boolean }>();
  const [pending, startTransition] = useTransition();

  // Fresh server data after a save (refresh()) is the new baseline.
  useEffect(() => setDraft(questions), [questions]);
  // Next keeps a left route mounted but hidden: its effects clean up, so a
  // "Đã lưu" line does not greet the teacher on the way back.
  useEffect(() => () => setMessage(undefined), []);

  const corrections = useMemo(
    () => diffCorrections(questions, draft),
    [questions, draft],
  );
  const dirty = corrections.length > 0;
  // A worked solution or a hint changes nobody's marks: nothing to confirm.
  const marksChange = corrections.some(
    (c) => c.kind !== "explanation" && c.kind !== "hint",
  );
  // The working copy: formulas of a solution render while it is typed.
  const texts = useMemo(() => questionTexts(draft), [draft]);
  const live = useMemo(() => liveQuestions(draft), [draft]);
  const solved = live.filter((q) => q.explanation?.trim()).length;
  // Points as a new attempt would get them, for the headers.
  const shown = useMemo(() => {
    const plan = pointsPlan(live, config.points);
    return new Map(live.map((q, i) => [q.id, plan[i] ?? 0]));
  }, [live, config.points]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const update = (id: string, change: (q: Question) => Question) => {
    setMessage(undefined);
    setDraft((qs) => qs.map((q) => (q.id === id ? change(q) : q)));
  };

  const save = () =>
    startTransition(async () => {
      setConfirm(false);
      const result = await correctQuestions({ id: lessonId, corrections });
      if (result.ok) setWriting(undefined);
      setMessage(
        result.ok
          ? { text: t.saved(result.data.regraded), error: false }
          : { text: result.message, error: true },
      );
    });

  /** Opens the next question without a solution, after the one being written. */
  const nextUnsolved = () => {
    const from = live.findIndex((q) => q.id === writing?.id) + 1;
    const next = [...live.slice(from), ...live.slice(0, from)].find(
      (q) => !q.explanation?.trim() && q.id !== writing?.id,
    );
    if (!next) return;
    setWriting({ id: next.id, kind: "solution" });
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // After the field has opened and taken the focus.
    setTimeout(() =>
      document
        .getElementById(`q-${next.id}`)
        ?.scrollIntoView({ behavior: calm ? "auto" : "smooth" }),
    );
  };

  let n = 0;
  return (
    <TexProvider texts={texts}>
      <div className="sticky top-0 z-20 -mx-4 flex flex-wrap items-center gap-3 border-b bg-background/95 px-4 py-3 backdrop-blur max-lg:top-[6.75rem] sm:mx-0 sm:rounded-lg sm:border sm:px-4">
        <output
          aria-live="polite"
          className={cn(
            "min-w-0 flex-1 text-sm",
            message?.error ? "text-danger-text" : "text-muted-foreground",
          )}
        >
          {message?.text ?? t.changes(corrections.length)}
        </output>
        <Button
          variant="secondary"
          size="sm"
          disabled={!dirty || pending}
          onClick={() => {
            setDraft(questions);
            setMessage(undefined);
          }}
        >
          <RotateCcw aria-hidden />
          {t.cancel}
        </Button>
        <Button
          size="sm"
          disabled={!dirty || pending || locked}
          onClick={() => (marksChange ? setConfirm(true) : save())}
        >
          <Save aria-hidden />
          {pending ? t.saving : t.save}
        </Button>
        <div className="flex min-w-0 basis-full items-center gap-2 text-sm sm:gap-3">
          <BookOpenCheck
            aria-hidden
            className="size-4 shrink-0 text-accent-text"
          />
          <span className="num shrink-0">
            {t.solutionProgress(solved, live.length)}
          </span>
          <div
            aria-hidden
            className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-muted max-sm:hidden"
          >
            <div
              className="h-full origin-left rounded-full bg-accent transition-transform duration-300"
              style={{ transform: `scaleX(${solved / (live.length || 1)})` }}
            />
          </div>
          {!locked && solved < live.length && (
            <button
              type="button"
              onClick={nextUnsolved}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2 font-semibold text-primary hover:bg-primary-soft max-sm:ml-auto sm:px-3"
            >
              <ArrowDown aria-hidden className="size-4" />
              {t.nextUnsolved}
            </button>
          )}
        </div>
      </div>

      <ol aria-label={t.listLabel} className="flex flex-col gap-4">
        {draft.map((q, i) => {
          if (questions[i]?.removed) return null;
          const index = n++;
          const label = index + 1;
          if (q.removed)
            return (
              <li
                key={q.id}
                className="flex flex-wrap items-center gap-3 rounded-xl border border-dashed border-danger/50 bg-danger-soft/40 p-4 text-sm"
              >
                <span className="min-w-0 flex-1">{t.removed(label)}</span>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    update(q.id, ({ removed: _, ...rest }) => rest as Question)
                  }
                >
                  <RotateCcw aria-hidden />
                  {t.undo}
                </Button>
              </li>
            );
          const editable = pointsEditable(config, q.type) && !locked;
          return (
            <li
              key={q.id}
              id={`q-${q.id}`}
              className="scroll-mt-32 max-lg:scroll-mt-60"
            >
              <PreviewQuestion
                question={q}
                index={index}
                points={shown.get(q.id) ?? 0}
                hasIssue={false}
                showExplanation={false}
                onMark={
                  locked
                    ? undefined
                    : (item) =>
                        update(q.id, (x) =>
                          x.type === "mcq"
                            ? { ...x, answer: item }
                            : x.type === "tf"
                              ? {
                                  ...x,
                                  statements: x.statements.map((s, j) =>
                                    j === item
                                      ? { ...s, answer: !s.answer }
                                      : s,
                                  ),
                                }
                              : x,
                        )
                }
                toolbar={
                  <>
                    {editable ? (
                      <PointsInput
                        label={t.points(label)}
                        value={q.points ?? 1}
                        onChange={(points) =>
                          update(q.id, (x) => ({ ...x, points }))
                        }
                      />
                    ) : (
                      <span className="text-xs">{t.pointsShared}</span>
                    )}
                    <button
                      type="button"
                      aria-pressed={Boolean(q.free)}
                      aria-label={t.freeLabel(label, Boolean(q.free))}
                      title={t.freeLabel(label, Boolean(q.free))}
                      disabled={locked}
                      onClick={() =>
                        update(
                          q.id,
                          ({ free, ...rest }) =>
                            (free ? rest : { ...rest, free: true }) as Question,
                        )
                      }
                      className={cn(
                        iconButton,
                        q.free &&
                          "bg-accent-soft text-accent-text hover:bg-accent-soft",
                      )}
                    >
                      <Gift aria-hidden />
                    </button>
                    <button
                      type="button"
                      aria-label={t.remove(label)}
                      title={t.remove(label)}
                      disabled={locked}
                      onClick={() =>
                        update(q.id, (x) => ({ ...x, removed: true }))
                      }
                      className={cn(
                        iconButton,
                        "text-danger-text hover:bg-danger-soft",
                      )}
                    >
                      <Trash2 aria-hidden />
                    </button>
                    {dirty || locked ? (
                      <span
                        aria-disabled
                        title={locked ? undefined : t.saveFirst}
                        className="inline-flex h-10 items-center gap-1.5 px-2 font-semibold text-muted-foreground/60 text-sm"
                      >
                        <PenLine aria-hidden className="size-4" />
                        {t.editContent}
                      </span>
                    ) : (
                      <Link
                        href={`/admin/lessons/${lessonId}/questions/${q.id}`}
                        prefetch={false}
                        aria-label={t.editContentLabel(label)}
                        className="inline-flex h-10 items-center gap-1.5 rounded-full px-2 font-semibold text-primary text-sm hover:bg-primary-soft"
                      >
                        <PenLine aria-hidden className="size-4" />
                        {t.editContent}
                      </Link>
                    )}
                  </>
                }
                footer={
                  <>
                    {q.type === "short" && !locked && (
                      <div className="flex flex-wrap items-center gap-2 text-sm">
                        <span aria-hidden className="font-medium">
                          {t.shortAnswer(label)}
                        </span>
                        <Input
                          aria-label={t.shortAnswer(label)}
                          value={q.answer}
                          maxLength={100}
                          onChange={(e) =>
                            update(q.id, (x) =>
                              x.type === "short"
                                ? { ...x, answer: e.target.value }
                                : x,
                            )
                          }
                          className="num h-10 w-40"
                        />
                      </div>
                    )}
                    {q.free && (
                      <p className="flex items-center gap-2 rounded-lg bg-accent-soft px-3.5 py-2.5 font-medium text-accent-text text-sm">
                        <Gift aria-hidden className="size-4" />
                        {t.freeBadge}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-3">
                      {(["hint", "solution"] as const).map((kind) => (
                        <QuestionNote
                          key={kind}
                          kind={kind}
                          number={label}
                          type={q.type}
                          value={
                            (kind === "hint" ? q.hint : q.explanation) ?? ""
                          }
                          note={
                            kind === "hint" && !config.hints
                              ? t.hintsOff
                              : undefined
                          }
                          open={writing?.id === q.id && writing.kind === kind}
                          locked={locked}
                          onOpen={() => setWriting({ id: q.id, kind })}
                          onDone={() => setWriting(undefined)}
                          onChange={(text) =>
                            update(q.id, (x) =>
                              kind === "hint"
                                ? { ...x, hint: text }
                                : { ...x, explanation: text },
                            )
                          }
                        />
                      ))}
                    </div>
                  </>
                }
              />
            </li>
          );
        })}
      </ol>

      <Dialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title={t.confirmTitle}
        closeLabel={t.close}
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirm(false)}>
              {t.cancel}
            </Button>
            <Button disabled={pending} onClick={save}>
              {t.confirm}
            </Button>
          </>
        }
      >
        <p>{t.confirmBody(corrections.length, submitted)}</p>
      </Dialog>
    </TexProvider>
  );
}

/**
 * A question's points. The text is the field's own state, so "0," can be
 * typed on the way to "0,25"; only a number from 0 to 100 is kept.
 */
function PointsInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (points: number) => void;
}) {
  const [text, setText] = useState(format(value));
  // A reset (Hủy, a save) brings the value back from outside.
  useEffect(() => {
    setText((t) => (parsePoints(t) === value ? t : format(value)));
  }, [value]);
  return (
    <div className="flex items-center gap-1.5">
      <Input
        aria-label={label}
        inputMode="decimal"
        value={text}
        aria-invalid={parsePoints(text) === null || undefined}
        onChange={(e) => {
          setText(e.target.value);
          const n = parsePoints(e.target.value);
          if (n !== null) onChange(n);
        }}
        onBlur={() => setText(format(value))}
        className="num h-9 w-20 px-2 text-right text-sm"
      />
      <span aria-hidden>đ</span>
    </div>
  );
}

const format = (n: number) => String(n).replace(".", ",");

function parsePoints(text: string): number | null {
  const s = text.trim().replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return null;
  const n = Number(s);
  return n <= 100 ? n : null;
}
