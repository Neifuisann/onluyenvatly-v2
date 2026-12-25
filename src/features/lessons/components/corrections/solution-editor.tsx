"use client";

import { Lightbulb, PenLine, Plus } from "lucide-react";
import { useEffect, useId, useRef } from "react";
import { Button } from "@/components/ui/button";
import { mathSnippet } from "../../domain/editor-commands";
import { questionsCopy as t } from "../../messages";
import { MAX_EXPLANATION, type QuestionType } from "../../schema";
import { workspaceCopy as w } from "../editor/messages";
import { PreviewMathText } from "../editor/preview-math";
import { SYMBOLS } from "../editor/symbols";

/**
 * A question's worked solution on the questions page (B-16): a place to
 * write one, the text itself, or the field with its live preview. What is
 * typed goes into the page's working copy; "Lưu" sends it with the rest.
 */
export function Solution({
  number,
  type,
  value,
  open,
  locked,
  onOpen,
  onDone,
  onChange,
}: {
  /** 1-based, for the labels. */
  number: number;
  type: QuestionType;
  value: string;
  open: boolean;
  locked: boolean;
  onOpen: () => void;
  onDone: () => void;
  onChange: (text: string) => void;
}) {
  if (open && !locked)
    return (
      <SolutionField
        number={number}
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
        aria-label={t.addSolutionFor(number)}
        className="flex min-h-11 items-center justify-center gap-2 rounded-lg border border-input border-dashed px-4 font-medium text-muted-foreground text-sm transition-colors hover:border-primary hover:bg-primary-soft hover:text-foreground"
      >
        <Plus aria-hidden className="size-4" />
        {t.addSolution}
      </button>
    );
  return (
    <section
      aria-label={t.solutionFor(number)}
      className="rounded-lg bg-muted/70 p-3.5 text-sm"
    >
      <div className="mb-1 flex items-center gap-1.5">
        <Lightbulb aria-hidden className="size-4 text-accent-text" />
        <h3 className="font-semibold">{t.solution}</h3>
        {!locked && (
          <button
            type="button"
            onClick={onOpen}
            aria-label={t.editSolutionFor(number)}
            className="-my-1.5 ml-auto inline-flex h-9 items-center gap-1.5 rounded-full px-3 font-semibold text-primary hover:bg-primary-soft"
          >
            <PenLine aria-hidden className="size-4" />
            {t.editSolution}
          </button>
        )}
      </div>
      <PreviewMathText text={value} />
    </section>
  );
}

function SolutionField({
  number,
  type,
  value,
  onDone,
  onChange,
}: {
  number: number;
  type: QuestionType;
  value: string;
  onDone: () => void;
  onChange: (text: string) => void;
}) {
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
      aria-label={t.solutionFor(number)}
      className="flex flex-col gap-3 rounded-lg border-2 border-primary/50 p-3.5"
    >
      <div className="flex items-center gap-1.5 text-sm">
        <Lightbulb aria-hidden className="size-4 text-accent-text" />
        <label htmlFor={id} className="font-semibold">
          {t.solutionFor(number)}
        </label>
        <Button size="sm" className="ml-auto" onClick={onDone}>
          {t.solutionDone}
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
          maxLength={MAX_EXPLANATION}
          placeholder={
            type === "tf" ? t.solutionPlaceholderTf : t.solutionPlaceholder
          }
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") onDone();
          }}
          className="field-sizing-content min-h-36 w-full rounded-md border border-input bg-surface px-3.5 py-3 text-base leading-relaxed transition-[border-color,box-shadow] duration-150 placeholder:text-muted-foreground focus-visible:border-primary focus-visible:shadow-[0_0_0_4px_var(--primary-soft)] focus-visible:outline-none md:text-sm"
        />
        <div className="min-w-0 break-words rounded-md bg-muted/70 px-3.5 py-3 text-sm">
          <p className="mb-1 font-medium text-muted-foreground text-xs">
            {t.solutionPreview}
          </p>
          {value.trim() ? (
            <PreviewMathText text={value} />
          ) : (
            <p className="text-muted-foreground">{t.solutionPreviewEmpty}</p>
          )}
        </div>
      </div>
      <p className="text-muted-foreground text-xs">{t.solutionHint}</p>
    </section>
  );
}
