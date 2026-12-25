"use client";

import { BookOpenCheck, Lightbulb, PenLine, Plus } from "lucide-react";
import { useEffect, useId, useRef } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { mathSnippet } from "../../domain/editor-commands";
import { questionsCopy as t } from "../../messages";
import { MAX_EXPLANATION, MAX_HINT, type QuestionType } from "../../schema";
import { workspaceCopy as w } from "../editor/messages";
import { PreviewMathText } from "../editor/preview-math";
import { SYMBOLS } from "../editor/symbols";

/** The worked solution, or the hint a student may open during the test. */
export type NoteKind = "solution" | "hint";
const icons = { solution: BookOpenCheck, hint: Lightbulb } as const;

/**
 * A question's worked solution or hint on the questions page (B-16): a place
 * to write one, the text itself, or the field with its live preview. What is
 * typed goes into the page's working copy; "Lưu" sends it with the rest.
 */
export function QuestionNote({
  kind,
  number,
  type,
  value,
  note,
  open,
  locked,
  onOpen,
  onDone,
  onChange,
}: {
  kind: NoteKind;
  /** 1-based, for the labels. */
  number: number;
  type: QuestionType;
  value: string;
  /** Replaces the line under the field. */
  note?: string | undefined;
  open: boolean;
  locked: boolean;
  onOpen: () => void;
  onDone: () => void;
  onChange: (text: string) => void;
}) {
  const c = t[kind];
  const Icon = icons[kind];
  if (open && !locked)
    return (
      <NoteField
        kind={kind}
        number={number}
        note={note}
        type={type}
        value={value}
        onDone={onDone}
        onChange={onChange}
      />
    );
  if (!value.trim())
    return locked ? null : (
      <button
        type="button"
        onClick={onOpen}
        aria-label={c.addFor(number)}
        className="flex min-h-11 flex-1 basis-52 items-center justify-center gap-2 rounded-lg border border-input border-dashed px-4 font-medium text-muted-foreground text-sm transition-colors hover:border-primary hover:bg-primary-soft hover:text-foreground"
      >
        <Plus aria-hidden className="size-4" />
        {c.add}
      </button>
    );
  return (
    <section
      aria-label={c.for(number)}
      className={cn(
        "basis-full rounded-lg p-3.5 text-sm",
        kind === "hint" ? "bg-accent-soft/60" : "bg-muted/70",
      )}
    >
      <div className="mb-1 flex items-center gap-1.5">
        <Icon aria-hidden className="size-4 text-accent-text" />
        <h3 className="font-semibold">{c.title}</h3>
        {!locked && (
          <button
            type="button"
            onClick={onOpen}
            aria-label={c.editFor(number)}
            className="-my-1.5 ml-auto inline-flex h-9 items-center gap-1.5 rounded-full px-3 font-semibold text-primary hover:bg-primary-soft"
          >
            <PenLine aria-hidden className="size-4" />
            {t.editNote}
          </button>
        )}
      </div>
      <PreviewMathText text={value} />
    </section>
  );
}

function NoteField({
  kind,
  number,
  type,
  value,
  note,
  onDone,
  onChange,
}: {
  kind: NoteKind;
  number: number;
  type: QuestionType;
  value: string;
  note: string | undefined;
  onDone: () => void;
  onChange: (text: string) => void;
}) {
  const c = t[kind];
  const Icon = icons[kind];
  const id = useId();
  const field = useRef<HTMLTextAreaElement>(null);
  /** Where the cursor goes once an inserted formula has been rendered. */
  const cursor = useRef<[number, number]>(undefined);

  useEffect(() => {
    const el = field.current;
    el?.focus();
    el?.setSelectionRange(el.value.length, el.value.length);
  }, []);
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs after the inserted text is in the field
  useEffect(() => {
    if (!cursor.current) return;
    field.current?.focus();
    field.current?.setSelectionRange(...cursor.current);
    cursor.current = undefined;
  }, [value]);

  const insert = (tex: string) => {
    const el = field.current;
    if (!el) return;
    const { selectionStart: from, selectionEnd: to } = el;
    const line = value.slice(value.lastIndexOf("\n", from - 1) + 1, from);
    const text = mathSnippet(line, tex);
    // The first `{…}` is what the teacher fills in next.
    const slot = /\{([^{}\\]+)\}/.exec(text);
    const start = slot ? from + slot.index + 1 : from + text.length;
    cursor.current = [start, start + (slot?.[1]?.length ?? 0)];
    onChange(value.slice(0, from) + text + value.slice(to));
  };

  return (
    <section
      aria-label={c.for(number)}
      className="flex min-w-0 basis-full flex-col gap-3 rounded-lg border-2 border-primary/50 p-3.5"
    >
      <div className="flex items-center gap-1.5 text-sm">
        <Icon aria-hidden className="size-4 text-accent-text" />
        <label htmlFor={id} className="font-semibold">
          {c.for(number)}
        </label>
        <Button size="sm" className="ml-auto" onClick={onDone}>
          {t.noteDone}
        </Button>
      </div>
      <div
        role="toolbar"
        aria-label={t.symbols}
        className="-mx-1 flex gap-1 overflow-x-auto px-1 py-0.5 [scrollbar-width:none]"
      >
        {SYMBOLS.map(([key, tex, glyph]) => (
          <button
            key={key}
            type="button"
            aria-label={w.symbols[key]}
            title={w.symbols[key]}
            // Keep the cursor where it is in the field.
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => insert(tex)}
            className="flex h-9 min-w-9 shrink-0 items-center justify-center rounded-md bg-muted px-2 font-display text-base transition-colors hover:bg-primary-soft"
          >
            <span aria-hidden>{glyph}</span>
          </button>
        ))}
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <textarea
          ref={field}
          id={id}
          value={value}
          rows={6}
          maxLength={kind === "hint" ? MAX_HINT : MAX_EXPLANATION}
          placeholder={type === "tf" ? c.placeholderTf : c.placeholder}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") onDone();
          }}
          className="field-sizing-content min-h-36 w-full rounded-md border border-input bg-surface px-3.5 py-3 text-base leading-relaxed transition-[border-color,box-shadow] duration-150 placeholder:text-muted-foreground focus-visible:border-primary focus-visible:shadow-[0_0_0_4px_var(--primary-soft)] focus-visible:outline-none md:text-sm"
        />
        <div className="min-w-0 break-words rounded-md bg-muted/70 px-3.5 py-3 text-sm">
          <p className="mb-1 font-medium text-muted-foreground text-xs">
            {t.notePreview}
          </p>
          {value.trim() ? (
            <PreviewMathText text={value} />
          ) : (
            <p className="text-muted-foreground">{c.empty}</p>
          )}
        </div>
      </div>
      <p className="text-muted-foreground text-xs">{note ?? c.note}</p>
    </section>
  );
}
