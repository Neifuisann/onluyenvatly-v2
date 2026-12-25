import { cardClass } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { LabId } from "../domain/topics";
import { labCopy } from "../lab-copy";
import { labFrameCopy as t } from "../messages";
import { LabCard } from "./lab-card";

/** An experiment inside a theory page; "#thi-nghiem" links to it. */
export function LabSection({ id }: { id: LabId }) {
  return (
    <section
      id="thi-nghiem"
      aria-labelledby="lab-title"
      className={cn(cardClass, "scroll-mt-20 space-y-5 p-4 sm:p-6")}
    >
      <div className="space-y-1">
        <p className="eyebrow text-primary">{t.eyebrow}</p>
        <h2 id="lab-title" className="heading-page">
          {labCopy[id].title}
        </h2>
        <p className="text-muted-foreground">{labCopy[id].lead}</p>
      </div>
      <LabCard id={id} />
    </section>
  );
}
