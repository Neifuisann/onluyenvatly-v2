"use client";

import {
  Download,
  FileText,
  Link2,
  Minus,
  Plus,
  Shuffle,
  TableProperties,
  TriangleAlert,
  Undo2,
} from "lucide-react";
import Link from "next/link";
import {
  type ReactNode,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { SectionCard } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  questionTexts,
  TexProvider,
  texKey,
  useTexCache,
} from "@/features/lessons/components/editor/preview-math";
import type { Question } from "@/features/lessons/schema";
import { formatDateTime } from "@/lib/dates";
import { cn } from "@/lib/utils";
import {
  changedCodes,
  type HandedOut,
  layouts,
  restoreHandedOut,
} from "../domain/handed-out";
import {
  answerParts,
  buildExams,
  examCodes,
  MAX_EXAMS,
  optionPin,
  shortSections,
  statementsPinned,
  unitsOf,
  usage,
} from "../domain/mix";
import {
  defaultMixState,
  type MixState,
  restoreMixState,
} from "../domain/state";
import { mixerCopy as t } from "../messages";
import { finishCopy, mapCopy } from "./copy";
import type { PaperFile, PaperJob } from "./export-papers";
import { PaperFan } from "./finish";
import { MixMap } from "./mix-map";
import { NumberField } from "./number-field";
import { AnswerTables, Paper } from "./paper";
import { SectionEditor } from "./section-editor";

type MixerProps = {
  lessonId: number;
  title: string;
  subject: string;
  minutes: number | null;
  /** Live questions only, with answers (teacher page). */
  questions: Question[];
};

/** The school's name is typed once, not once per lesson. */
const SCHOOL_KEY = "mix:school";

/** `/admin/mix/[id]` (B-16): settings on the left, exams on the right. */
export function Mixer(props: MixerProps) {
  const texts = useMemo(
    () => questionTexts(props.questions),
    [props.questions],
  );
  return (
    <TexProvider texts={texts}>
      <Workbench {...props} />
    </TexProvider>
  );
}

function Workbench({
  lessonId,
  title,
  subject,
  minutes,
  questions,
}: MixerProps) {
  const total = questions.length;
  const [state, setState] = useState(() =>
    // The lesson's id as the first seed: the same papers on every device.
    defaultMixState(total, { school: "", title, subject, minutes }, lessonId),
  );
  const [selected, setSelected] = useState(0);
  const [view, setView] = useState<"paper" | "answers">("paper");
  const [showKeys, setShowKeys] = useState(false);
  const [handedOut, setHandedOut] = useState<HandedOut | null>(null);

  // Saved settings are read after hydration: the server cannot know them.
  const storageKey = `mix:${lessonId}`;
  const printedKey = `${storageKey}:printed`;
  const restored = useRef(false);
  useEffect(() => {
    if (!restored.current) {
      restored.current = true;
      try {
        setHandedOut(restoreHandedOut(localStorage.getItem(printedKey)));
        const stored = localStorage.getItem(storageKey);
        const school = localStorage.getItem(SCHOOL_KEY)?.slice(0, 120) ?? "";
        setState((s) =>
          restoreMixState(
            stored,
            { ...s, header: { ...s.header, school } },
            total,
          ),
        );
      } catch {
        // Storage blocked: the defaults still work.
      }
      return;
    }
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
      if (state.header.school)
        localStorage.setItem(SCHOOL_KEY, state.header.school);
    } catch {
      // Same.
    }
  }, [state, storageKey, printedKey, total]);

  const set = (patch: Partial<MixState>) =>
    setState((s) => ({ ...s, ...patch }));
  const setHeader = (patch: Partial<MixState["header"]>) =>
    setState((s) => ({ ...s, header: { ...s.header, ...patch } }));

  // The header is only printed: typing in it must not build the exams again.
  const {
    mode,
    count,
    firstCode,
    shuffleQuestions,
    shuffleOptions,
    shuffleStatements,
    sections,
    seed,
  } = state;
  const options = useMemo(
    () => ({
      mode,
      count,
      firstCode,
      shuffleQuestions,
      shuffleOptions,
      shuffleStatements,
      sections,
      seed,
    }),
    [
      mode,
      count,
      firstCode,
      shuffleQuestions,
      shuffleOptions,
      shuffleStatements,
      sections,
      seed,
    ],
  );
  const deferred = useDeferredValue(options);
  const exams = useMemo(
    () => buildExams(questions, deferred),
    [questions, deferred],
  );
  const parts = useMemo(() => answerParts(exams), [exams]);
  const papers = useMemo(() => layouts(exams, questions), [exams, questions]);
  const rememberPapers = () => {
    const next = { at: new Date().toISOString(), papers, state };
    setHandedOut(next);
    try {
      localStorage.setItem(printedKey, JSON.stringify(next));
    } catch {
      // Storage blocked: the warning lasts as long as this page.
    }
  };
  const short = useMemo(
    () => (mode === "draw" ? shortSections(questions, sections) : []),
    [mode, questions, sections],
  );
  const drawn = sections.reduce((n, s) => n + s.take, 0);
  const blocked = mode === "draw" && (short.length > 0 || drawn === 0);
  const index = Math.min(selected, exams.length - 1);
  const exam = exams[index];
  const codes = examCodes(firstCode, count);
  const cuts = useMemo(
    () =>
      deferred.mode === "draw"
        ? deferred.sections.slice(1).map((s) => s.from)
        : null,
    [deferred],
  );

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[23rem_minmax(0,1fr)]">
      <div className="flex flex-col gap-4">
        <SectionCard
          id="mix-settings"
          title={<Step n={1}>{t.settings}</Step>}
          className="gap-5"
        >
          <fieldset className="flex flex-col gap-2">
            <legend className="sr-only">{t.mode}</legend>
            {(["shuffle", "draw"] as const).map((m) => (
              <label
                key={m}
                className={cn(
                  "flex cursor-pointer items-start gap-3 rounded-md border-2 p-3 transition-colors",
                  mode === m
                    ? "border-primary bg-primary-soft"
                    : "border-border hover:border-input",
                )}
              >
                <input
                  type="radio"
                  name="mix-mode"
                  checked={mode === m}
                  onChange={() => set({ mode: m })}
                  className="mt-1 size-4 shrink-0 accent-primary"
                />
                <span>
                  <span className="block font-semibold">
                    {t.modes[m].title}
                  </span>
                  <span className="block text-muted-foreground text-sm">
                    {t.modes[m].body}
                  </span>
                </span>
              </label>
            ))}
          </fieldset>

          <div className="grid grid-cols-2 gap-3">
            <div className="grid min-w-0 gap-1.5">
              <Label htmlFor="mix-count">{t.count}</Label>
              <div className="flex h-12 items-center rounded-md border border-input bg-surface">
                <StepButton
                  label={t.less}
                  disabled={count <= 1}
                  onClick={() => set({ count: count - 1 })}
                >
                  <Minus aria-hidden className="size-4" />
                </StepButton>
                <NumberField
                  id="mix-count"
                  label={t.count}
                  value={count}
                  min={1}
                  max={MAX_EXAMS}
                  onChange={(n) => set({ count: n })}
                  className="h-10 w-0 min-w-0 flex-1 border-transparent bg-transparent font-bold font-display text-xl shadow-none"
                />
                <StepButton
                  label={t.more}
                  disabled={count >= MAX_EXAMS}
                  onClick={() => set({ count: count + 1 })}
                >
                  <Plus aria-hidden className="size-4" />
                </StepButton>
              </div>
            </div>
            <CodeField
              value={firstCode}
              onChange={(code) => set({ firstCode: code })}
            />
          </div>
          <p className="num -mt-2 text-muted-foreground text-sm">
            {t.codeRange(codes[0] ?? "", codes.at(-1) ?? "")}
          </p>

          <div className="flex flex-col gap-1">
            <Switch
              label={t.shuffleQuestions}
              hint={t.shuffleQuestionsHint}
              checked={shuffleQuestions}
              onChange={(v) => set({ shuffleQuestions: v })}
            />
            <Switch
              label={t.shuffleOptions}
              hint={t.shuffleOptionsHint}
              checked={shuffleOptions}
              onChange={(v) => set({ shuffleOptions: v })}
            />
            <Switch
              label={t.shuffleStatements}
              hint={t.shuffleStatementsHint}
              checked={shuffleStatements}
              onChange={(v) => set({ shuffleStatements: v })}
            />
          </div>
          <KeptNotes questions={questions} state={state} />
        </SectionCard>

        <SectionCard id="mix-header" title={<Step n={2}>{t.header}</Step>}>
          <Field id="mix-school" label={t.school}>
            <Input
              id="mix-school"
              value={state.header.school}
              placeholder={t.schoolPlaceholder}
              maxLength={120}
              onChange={(e) => setHeader({ school: e.target.value })}
            />
          </Field>
          <Field id="mix-title" label={t.examTitle}>
            <Input
              id="mix-title"
              value={state.header.title}
              maxLength={200}
              onChange={(e) => setHeader({ title: e.target.value })}
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field id="mix-subject" label={t.subject}>
              <Input
                id="mix-subject"
                value={state.header.subject}
                maxLength={80}
                onChange={(e) => setHeader({ subject: e.target.value })}
              />
            </Field>
            <Field id="mix-minutes" label={t.minutes}>
              <Input
                id="mix-minutes"
                inputMode="numeric"
                value={state.header.minutes ?? ""}
                onChange={(e) => {
                  const n = Number(e.target.value.replace(/\D/g, ""));
                  setHeader({ minutes: n >= 1 ? Math.min(n, 600) : null });
                }}
                className="num"
              />
            </Field>
          </div>
        </SectionCard>
      </div>

      <div className="flex min-w-0 flex-col gap-4">
        {mode === "draw" && (
          <SectionCard
            id="mix-sections"
            title={t.sections}
            actions={
              <p className="num text-right text-muted-foreground text-sm">
                <span className="block font-semibold text-foreground">
                  {t.perExam(drawn)}
                </span>
                {!blocked && <Reuse exams={exams} total={total} />}
              </p>
            }
          >
            <SectionEditor
              sections={sections}
              total={total}
              short={short}
              onChange={(next) => set({ sections: next })}
            />
            {drawn === 0 && (
              <p role="alert" className="text-danger-text text-sm">
                {t.nothing}
              </p>
            )}
          </SectionCard>
        )}

        <SectionCard
          id="mix-results"
          title={<Step n={3}>{t.map}</Step>}
          lead={mapCopy.lead}
          actions={
            <Button
              variant="secondary"
              onClick={() => set({ seed: Math.floor(Math.random() * 2 ** 31) })}
            >
              <Shuffle aria-hidden />
              {t.remix}
            </Button>
          }
        >
          <MixMap
            questions={questions}
            cuts={cuts}
            exams={exams}
            selected={view === "paper" ? index : -1}
            onSelect={(i) => {
              setSelected(i);
              setView("paper");
            }}
          />
        </SectionCard>

        <HandedOutWarning
          handedOut={handedOut}
          papers={papers}
          questions={questions}
          onBack={(back) => setState((s) => ({ ...back, header: s.header }))}
        />

        <Downloads
          lessonId={lessonId}
          job={{
            exams,
            header: state.header,
            solutions: state.solutions,
          }}
          questions={questions}
          disabled={blocked}
          exam={view === "paper" ? exam : undefined}
          onSolutions={(solutions) => set({ solutions })}
          onPapers={rememberPapers}
        >
          <div className="flex flex-wrap items-center gap-3">
            {/* biome-ignore lint/a11y/useSemanticElements: a pair of toggle buttons, not a form fieldset */}
            <div
              role="group"
              aria-label={t.views}
              className="flex rounded-full bg-muted p-1"
            >
              <ViewButton
                on={view === "paper"}
                onClick={() => setView("paper")}
              >
                <FileText aria-hidden className="size-4" />
                {t.exam(exam?.code ?? "")}
              </ViewButton>
              <ViewButton
                on={view === "answers"}
                onClick={() => setView("answers")}
              >
                <TableProperties aria-hidden className="size-4" />
                {t.answers}
              </ViewButton>
            </div>
            {view === "paper" && (
              <label className="ml-auto flex min-h-11 cursor-pointer items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={showKeys}
                  onChange={(e) => setShowKeys(e.target.checked)}
                  className="size-4 accent-primary"
                />
                {t.showKeys}
              </label>
            )}
          </div>
        </Downloads>

        {view === "answers" ? (
          <AnswerTables codes={exams.map((e) => e.code)} parts={parts} />
        ) : (
          exam && (
            <Paper exam={exam} header={state.header} showKeys={showKeys} />
          )
        )}
      </div>
    </div>
  );
}

/**
 * The download bar. The Word builder is loaded on the first click; a click
 * before the last formulas have arrived waits for them.
 */
function Downloads({
  lessonId,
  job,
  questions,
  disabled,
  exam,
  onSolutions,
  onPapers,
  children,
}: {
  lessonId: number;
  job: Omit<PaperJob, "tex">;
  questions: readonly Question[];
  disabled: boolean;
  exam: PaperJob["exams"][number] | undefined;
  onSolutions: (on: boolean) => void;
  /** Exam papers were downloaded: these are now the ones handed out. */
  onPapers: () => void;
  children: ReactNode;
}) {
  const cache = useTexCache();
  const latest = useRef(cache);
  latest.current = cache;
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ text: string; error: boolean }>();
  /** The whole set being written, or just saved: its papers and solutions. */
  const [set, setSet] = useState<{ codes: string[]; solutions: boolean }>();
  const solved = questions.filter((q) => q.explanation?.trim()).length;

  const run = async (
    make: (
      m: typeof import("./export-papers"),
      full: PaperJob,
    ) => Promise<PaperFile>,
    { papers = true, whole = false } = {},
  ) => {
    setBusy(true);
    setSet(
      whole
        ? { codes: job.exams.map((e) => e.code), solutions: job.solutions }
        : undefined,
    );
    setNote({ text: t.building, error: false });
    try {
      const m = await import("./export-papers");
      const needed = m
        .formulasOf(job.exams)
        .map((f) => texKey(f.tex, f.display));
      for (let i = 0; i < 60; i++) {
        if (needed.every((k) => latest.current.has(k))) break;
        await new Promise((r) => setTimeout(r, 250));
      }
      const out = await make(m, {
        ...job,
        tex: (tex, display) => latest.current.get(texKey(tex, display)),
      });
      m.saveFile(out);
      if (papers) onPapers();
      const problems = [
        out.missingImages && t.missingImages(out.missingImages),
        out.rawFormulas && t.rawFormulas(out.rawFormulas),
      ].filter(Boolean);
      setNote({
        text: problems.join(" ") || t.done(out.name),
        error: problems.length > 0,
      });
    } catch {
      setSet(undefined);
      setNote({ text: t.failed, error: true });
    } finally {
      setBusy(false);
    }
  };

  const off = busy || disabled;
  return (
    <div className="top-0 z-20 -mx-4 flex flex-col gap-3 border-border/70 border-y bg-background/95 px-4 py-3 backdrop-blur max-lg:top-[6.75rem] sm:sticky sm:mx-0 sm:rounded-lg sm:border lg:bg-panel/95 dark:border-border">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-3">
        <span className="flex items-center gap-2.5">
          <StepNumber n={4} />
          <Button
            size="lg"
            className="px-5"
            disabled={off}
            onClick={() => run((m, full) => m.exportAll(full), { whole: true })}
          >
            <Download aria-hidden />
            {t.downloadAll(job.exams.length)}
          </Button>
        </span>
        <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={job.solutions}
            onChange={(e) => onSolutions(e.target.checked)}
            className="size-4 accent-primary"
          />
          <span>
            <span className="block font-medium">{t.withSolutions}</span>
            <span className="block text-muted-foreground text-xs">
              {t.withSolutionsHint(solved, questions.length)}
            </span>
          </span>
        </label>
        {solved < questions.length && (
          <Link
            href={`/admin/lessons/${lessonId}/questions`}
            prefetch={false}
            className="-ml-2 inline-flex min-h-11 items-center font-semibold text-primary text-sm underline-offset-4 hover:underline"
          >
            {t.writeSolutions}
          </Link>
        )}
        <div className="flex flex-wrap gap-2 sm:ml-auto">
          {exam ? (
            <>
              <Button
                size="sm"
                variant="secondary"
                disabled={off}
                onClick={() =>
                  run((m, full) => m.exportExam(full, exam, false))
                }
              >
                {t.downloadExam}
              </Button>
              {job.solutions && (
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={off}
                  onClick={() =>
                    run((m, full) => m.exportExam(full, exam, true))
                  }
                >
                  {t.downloadSolution}
                </Button>
              )}
            </>
          ) : (
            <Button
              size="sm"
              variant="secondary"
              disabled={off}
              onClick={() =>
                run((m, full) => m.exportAnswers(full), { papers: false })
              }
            >
              {t.downloadAnswers}
            </Button>
          )}
        </div>
      </div>
      {/* Always there, so that what it says is announced; no gap while empty. */}
      <div className={cn("flex items-center gap-4", !note && "-mt-3")}>
        {set && <PaperFan codes={set.codes} done={!busy} />}
        <div className="min-w-0 text-sm empty:hidden">
          <output
            aria-live="polite"
            className={cn(
              "block break-words empty:hidden",
              note?.error
                ? "text-danger-text"
                : set && !busy
                  ? "font-semibold"
                  : "text-muted-foreground",
            )}
          >
            {note?.text}
          </output>
          {set && !busy && (
            <p className="text-muted-foreground">
              {finishCopy.contents(set.codes.length, set.solutions)}
            </p>
          )}
        </div>
      </div>
      {children}
    </div>
  );
}

/** The exams on screen are not the ones downloaded under the same codes. */
function HandedOutWarning({
  handedOut,
  papers,
  questions,
  onBack,
}: {
  handedOut: HandedOut | null;
  papers: Record<string, string>;
  questions: readonly Question[];
  onBack: (state: MixState) => void;
}) {
  const changed = handedOut ? changedCodes(handedOut.papers, papers) : [];
  if (!handedOut || changed.length === 0) return null;
  const { state, at } = handedOut;
  // The old settings still give the old papers, unless the lesson changed.
  const canGoBack =
    changedCodes(
      handedOut.papers,
      layouts(buildExams(questions, state), questions),
    ).length === 0;
  const codes =
    changed.length === 1
      ? (changed[0] as string)
      : `${changed[0]}–${changed.at(-1)}`;
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-lg bg-accent-soft p-4 text-sm"
    >
      <TriangleAlert
        aria-hidden
        className="size-5 shrink-0 text-accent-text max-sm:hidden"
      />
      <div className="min-w-0 flex-1 basis-60 space-y-0.5">
        <p className="font-semibold">{t.handedOut.title(codes)}</p>
        <p>
          {t.handedOut[canGoBack ? "settings" : "lesson"](
            formatDateTime(new Date(at)),
          )}
        </p>
      </div>
      {canGoBack && (
        <Button variant="secondary" onClick={() => onBack(state)}>
          <Undo2 aria-hidden />
          {t.handedOut.back}
        </Button>
      )}
    </div>
  );
}

/** A step's number before its title; the title alone is the name. */
function Step({ n, children }: { n: number; children: ReactNode }) {
  return (
    <span className="flex items-center gap-2.5">
      <StepNumber n={n} />
      {children}
    </span>
  );
}

function StepNumber({ n }: { n: number }) {
  return (
    <span
      aria-hidden
      className="num flex size-7 shrink-0 items-center justify-center rounded-full bg-ink font-bold font-display text-ink-foreground text-sm tracking-normal"
    >
      {n}
    </span>
  );
}

/** What the mixer left in place on purpose, and why. */
function KeptNotes({
  questions,
  state,
}: {
  questions: readonly Question[];
  state: MixState;
}) {
  const notes = useMemo(() => {
    const at = (test: (q: Question) => boolean) =>
      questions.flatMap((q, i) => (test(q) ? [i + 1] : [])).join(", ");
    const linked = unitsOf(questions)
      .filter((u) => u.members.length > 1)
      .map(
        (u) => `${(u.members[0] ?? 0) + 1}–${(u.members.at(-1) as number) + 1}`,
      )
      .join(", ");
    const pinned = at((q) => q.type === "mcq" && optionPin(q) === "all");
    const last = at((q) => q.type === "mcq" && optionPin(q) === "last");
    const statements = at((q) => q.type === "tf" && statementsPinned(q));
    return [
      linked && t.kept.linked(linked),
      state.shuffleOptions && pinned && t.kept.pinned(pinned),
      state.shuffleOptions && last && t.kept.last(last),
      state.shuffleStatements && statements && t.kept.statements(statements),
    ].filter((n): n is string => Boolean(n));
  }, [questions, state.shuffleOptions, state.shuffleStatements]);
  if (notes.length === 0) return null;
  return (
    <div className="flex gap-2.5 rounded-md bg-accent-soft p-3 text-sm">
      <Link2 aria-hidden className="mt-0.5 size-4 shrink-0 text-accent-text" />
      <div className="space-y-1">
        <p className="font-semibold">{t.kept.title}</p>
        {notes.map((n) => (
          <p key={n}>{n}</p>
        ))}
      </div>
    </div>
  );
}

function Reuse({
  exams,
  total,
}: {
  exams: ReturnType<typeof buildExams>;
  total: number;
}) {
  const counts = usage(exams, total);
  return <>{t.reuse(Math.min(...counts), Math.max(...counts))}</>;
}

function StepButton({
  label,
  ...props
}: { label: string } & React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className="flex h-full w-11 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
      {...props}
    />
  );
}

function CodeField({
  value,
  onChange,
}: {
  value: string;
  onChange: (code: string) => void;
}) {
  const [text, setText] = useState<string>();
  const shown = text ?? value;
  const valid = /^\d{1,6}$/.test(shown);
  return (
    <Field id="mix-code" label={t.firstCode}>
      <Input
        id="mix-code"
        inputMode="numeric"
        value={shown}
        title={valid ? undefined : t.codeInvalid}
        aria-invalid={!valid || undefined}
        onChange={(e) => {
          const next = e.target.value.trim();
          setText(next);
          if (/^\d{1,6}$/.test(next)) onChange(next);
        }}
        onBlur={() => setText(undefined)}
        className="num text-center font-bold font-display text-xl"
      />
    </Field>
  );
}

function Field({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="grid content-start gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}

function Switch({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 py-1">
      <span className="min-w-0 flex-1">
        <span className="block font-medium text-sm">{label}</span>
        <span className="block text-muted-foreground text-xs">{hint}</span>
      </span>
      <input
        type="checkbox"
        role="switch"
        aria-checked={checked}
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className="relative h-6 w-10 shrink-0 rounded-full bg-input transition-colors duration-150 after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-surface after:shadow-card after:transition-transform after:duration-150 peer-checked:bg-primary peer-checked:after:translate-x-4 peer-focus-visible:outline-2 peer-focus-visible:outline-ring peer-focus-visible:outline-offset-2"
      />
    </label>
  );
}

function ViewButton({
  on,
  ...props
}: { on: boolean } & React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      aria-pressed={on}
      className={cn(
        "num inline-flex h-9 items-center gap-2 rounded-full px-3.5 font-medium text-sm transition-[background-color,color,box-shadow] duration-150",
        on
          ? "bg-surface text-foreground shadow-card"
          : "text-muted-foreground hover:text-foreground",
      )}
      {...props}
    />
  );
}
