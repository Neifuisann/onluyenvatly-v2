import { BookOpenText } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { buttonVariants } from "@/components/ui/button";
import { cardClass } from "@/components/ui/card";
import { catalog } from "@/content/ly-thuyet/catalog";
import { LabCard } from "@/features/labs/components/lab-card";
import { LabTiles } from "@/features/labs/components/lab-tiles";
import {
  isLabId,
  LAB_IDS,
  labFor,
  labGrade,
  labHref,
  labsForGrade,
} from "@/features/labs/domain/topics";
import { labCopy } from "@/features/labs/lab-copy";
import { labFrameCopy as t } from "@/features/labs/messages";
import { allTopics } from "@/features/materials/domain/materials";
import { cn } from "@/lib/utils";

type Props = PageProps<"/thi-nghiem/[id]">;

export function generateStaticParams() {
  return LAB_IDS.map((id) => ({ id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  if (!isLabId(id)) return {};
  return {
    title: t.labTitle(labCopy[id].title),
    description: labCopy[id].lead,
    alternates: { canonical: labHref(id) },
  };
}

/** One experiment on its own page, with the theory it belongs to (B-17). */
export default async function LabPage({ params }: Props) {
  const { id } = await params;
  if (!isLabId(id)) notFound();
  const theory = allTopics(catalog).filter(
    (r) => labFor(r.grade, r.topic.slug) === id,
  );
  const others = labsForGrade(labGrade(id), LAB_IDS.length)
    .filter((x) => x !== id)
    .slice(0, 4);
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 sm:py-12">
      <PageHeader
        back={{ href: "/thi-nghiem", label: t.back }}
        title={labCopy[id].title}
        lead={labCopy[id].lead}
      />
      <div className={cn(cardClass, "p-3 sm:p-5")}>
        <LabCard id={id} />
      </div>
      <section aria-labelledby="theory-heading" className="space-y-3">
        <h2 id="theory-heading" className="heading-section">
          {t.theory}
        </h2>
        <ul className="flex flex-wrap gap-2">
          {theory.map((r) => (
            <li key={r.href}>
              <Link
                href={r.href}
                prefetch={false}
                className={cn(
                  buttonVariants({ variant: "secondary" }),
                  "h-auto min-h-11 whitespace-normal py-2",
                )}
              >
                <BookOpenText aria-hidden />
                {r.topic.title}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="others-heading" className="space-y-3">
        <h2 id="others-heading" className="heading-section">
          {t.others}
        </h2>
        <LabTiles ids={others} short />
      </section>
    </div>
  );
}
