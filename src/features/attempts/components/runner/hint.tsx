"use client";

import { Lightbulb } from "lucide-react";
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { FormStatus } from "@/components/form-status";
import {
  type MathPayload,
  MathPayloadText,
} from "@/components/math-text/math-payload-text";
import { Button } from "@/components/ui/button";
import { hintCopy as t } from "../../messages";
import { mathScroll } from "../math-scroll";

/** Hints of the items already opened, restored after a reload. */
export type RunnerHints = Record<number, MathPayload>;

type HintState = {
  opened: RunnerHints;
  pending: number | null;
  errors: Record<number, string>;
  open: (index: number) => void;
};

const HintContext = createContext<HintState | null>(null);

/** A test whose lesson allows hints; without it no question offers one. */
export function HintProvider({
  attemptId,
  initial,
  children,
}: {
  attemptId: string;
  initial: RunnerHints;
  children: ReactNode;
}) {
  const [opened, setOpened] = useState(initial);
  const [pending, setPending] = useState<number | null>(null);
  const [errors, setErrors] = useState<Record<number, string>>({});

  const open = async (index: number) => {
    setPending(index);
    setErrors(({ [index]: _, ...rest }) => rest);
    try {
      const res = await fetch(`/api/attempts/${attemptId}/hint`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ index }),
        cache: "no-store",
      });
      const result = (await res.json()) as
        | { ok: true; data: { hint: MathPayload } }
        | { ok: false; message: string };
      if (result.ok) setOpened((o) => ({ ...o, [index]: result.data.hint }));
      else setErrors((e) => ({ ...e, [index]: result.message }));
    } catch {
      setErrors((e) => ({ ...e, [index]: t.failed }));
    } finally {
      setPending(null);
    }
  };

  return (
    <HintContext.Provider value={{ opened, pending, errors, open }}>
      {children}
    </HintContext.Provider>
  );
}

/** Under a question that has a hint: "Xem gợi ý", then the hint. */
export function QuestionHint({ index }: { index: number }) {
  const hints = useContext(HintContext);
  const box = useRef<HTMLElement>(null);
  const asked = useRef(false);
  const hint = hints?.opened[index];
  // A hint just asked for is not left under the phone's bottom bar.
  useEffect(() => {
    if (hint && asked.current)
      box.current?.scrollIntoView({ block: "nearest" });
    asked.current = false;
  }, [hint]);
  if (!hints) return null;
  const error = hints.errors[index];
  const busy = hints.pending === index;
  return (
    <div className="space-y-2">
      {!hint && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <Button
            type="button"
            variant="secondary"
            aria-label={t.openLabel(index + 1)}
            aria-describedby={`q-${index}-hint-note`}
            disabled={hints.pending !== null}
            onClick={() => {
              asked.current = true;
              hints.open(index);
            }}
          >
            <Lightbulb aria-hidden className="text-accent-text" />
            {busy ? t.opening : t.open}
          </Button>
          <p
            id={`q-${index}-hint-note`}
            className="text-muted-foreground text-xs"
          >
            {t.note}
          </p>
        </div>
      )}
      {/* Always mounted, so screen readers hear the hint arrive. */}
      <div aria-live="polite">
        {hint && (
          <section
            ref={box}
            aria-label={t.titleFor(index + 1)}
            className="scroll-mt-32 scroll-mb-[calc(var(--sheet,0px)+7rem)] rounded-lg bg-accent-soft/70 p-4 text-sm leading-relaxed"
          >
            <h3 className="mb-1 flex items-center gap-1.5 font-semibold">
              <Lightbulb aria-hidden className="size-4 text-accent-text" />
              {t.title}
            </h3>
            <div className={mathScroll}>
              <MathPayloadText payload={hint} />
            </div>
          </section>
        )}
        {error && <FormStatus tone="error">{error}</FormStatus>}
      </div>
    </div>
  );
}
