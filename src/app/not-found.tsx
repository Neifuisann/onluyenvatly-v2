import type { Metadata } from "next";
import { LogoMark } from "@/components/logo-mark";
import { NotFoundContent } from "@/components/not-found-content";
import { shellCopy, notFoundCopy as t } from "@/lib/messages";

export const metadata: Metadata = {
  title: t.title,
  robots: { index: false },
};

/** Any URL that matches no route. */
export default function NotFound() {
  return (
    <main
      id="main"
      className="flex flex-1 flex-col items-center justify-center pt-10"
    >
      {/* Plain, not `Logo`: see `NotFoundContent`, which has the way home. */}
      <p className="flex items-center gap-2.5 font-bold font-display text-[1.0625rem] tracking-tight">
        <LogoMark />
        {shellCopy.appName}
      </p>
      <NotFoundContent />
    </main>
  );
}
