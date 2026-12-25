"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import type { LabId } from "../domain/topics";
import { LOAD } from "../load";
import { labFrameCopy as t } from "../messages";

/** Loads the frame and this one experiment when the reader comes near (08 §1). */
export function LabCard({ id }: { id: LabId }) {
  const root = useRef<HTMLDivElement>(null);
  const [body, setBody] = useState<ReactNode>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        seen.disconnect();
        Promise.all([import("./lab"), LOAD[id]()]).then(
          ([{ default: Lab }, { default: lab }]) =>
            setBody(<Lab key={id} lab={lab} />),
          () => setBody(<p role="alert">{t.failed}</p>),
        );
      },
      { rootMargin: "400px" },
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, [id]);

  return (
    <div ref={root}>
      {body ?? (
        <output className="flex min-h-144 items-start justify-center rounded-xl bg-muted/60 p-10 text-muted-foreground">
          {t.loading}
        </output>
      )}
    </div>
  );
}
