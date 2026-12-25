"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import type { DeckScope } from "./deck";

/** Loaded when the first card is dealt, not with the sheet. */
const Deck = dynamic(() => import("./deck").then((m) => m.Deck), {
  ssr: false,
});

const LEARN = "#hoc";

/**
 * Opens the cards for `#hoc` (the whole grade) and `#hoc-<chapter>`, so every
 * way in is a plain link, from other pages too, and "back" closes the deck.
 */
export function Learn({
  title,
  chapters,
}: {
  title: string;
  chapters: readonly { slug: string; title: string; ids: readonly string[] }[];
}) {
  const [scope, setScope] = useState<DeckScope | null>(null);
  useEffect(() => {
    const read = () => {
      const { hash } = window.location;
      const chapter = chapters.find((c) => hash === `${LEARN}-${c.slug}`);
      setScope(
        hash === LEARN
          ? { title, ids: chapters.flatMap((c) => c.ids) }
          : (chapter ?? null),
      );
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [chapters, title]);
  if (!scope) return null;
  return (
    <Deck
      key={scope.title}
      scope={scope}
      onClose={() => {
        window.history.replaceState(null, "", window.location.pathname);
        setScope(null);
      }}
    />
  );
}
