"use client";

import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useRef } from "react";

/** The admin's scrolling menu on phones: keeps the current page's tab in view. */
export function NavStrip({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const strip = useRef<HTMLUListElement>(null);
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs per page
  useEffect(() => {
    const ul = strip.current;
    const tab = ul?.querySelector("[aria-current=page]");
    if (!ul || !tab) return;
    // Not `scrollIntoView`, which may also scroll the page.
    const box = tab.getBoundingClientRect();
    const left = box.left - ul.getBoundingClientRect().left;
    ul.scrollLeft += left - (ul.clientWidth - box.width) / 2;
  }, [pathname]);
  return (
    <ul
      ref={strip}
      className="flex gap-1 overflow-x-auto px-2 pb-2 [scrollbar-width:none]"
    >
      {children}
    </ul>
  );
}
