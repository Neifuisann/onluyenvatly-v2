import Link from "next/link";
import { cardClass } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { type LabId, labGrade, labHref } from "../domain/topics";
import { labCopy } from "../lab-copy";
import { labFrameCopy as t } from "../messages";
import { LabArt } from "./lab-art";

/** Experiments to pick from. `short` names the grade instead of what each is about. */
export function LabTiles({
  ids,
  short = false,
}: {
  ids: readonly LabId[];
  short?: boolean;
}) {
  return (
    <ul
      className={cn(
        "grid gap-3 sm:gap-4",
        short
          ? "grid-cols-2 lg:grid-cols-4"
          : "study-tiles sm:grid-cols-2 lg:grid-cols-6",
      )}
    >
      {ids.map((id) => (
        <li key={id} className="flex">
          <Link
            href={labHref(id)}
            prefetch={false}
            className={cn(
              cardClass,
              "group flex w-full flex-col overflow-hidden transition-[border-color,translate,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-primary hover:shadow-raised",
            )}
          >
            <LabArt id={id} />
            <span className="flex flex-1 flex-col gap-1 p-3.5 sm:p-4">
              {short && (
                <span className="text-muted-foreground text-xs">
                  {t.grade(labGrade(id))}
                </span>
              )}
              <span
                className={cn(
                  "font-display font-semibold leading-snug",
                  !short && "text-lg",
                )}
              >
                {labCopy[id].title}
              </span>
              {!short && (
                <span className="text-muted-foreground text-sm">
                  {labCopy[id].lead}
                </span>
              )}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
