"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import type { LabId } from "../domain/topics";
import { labFrameCopy as t } from "../messages";

/** Loads the experiment when the reader comes near it (08 §1). */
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
        import("./lab").then(
          ({ default: Lab }) => setBody(<Lab key={id} id={id} />),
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
