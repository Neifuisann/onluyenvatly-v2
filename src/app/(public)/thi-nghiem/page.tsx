import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { LabTiles } from "@/features/labs/components/lab-tiles";
import { PendulumWave } from "@/features/labs/components/pendulum-wave";
import { LAB_IDS, labGrade } from "@/features/labs/domain/topics";
import { labFrameCopy as t } from "@/features/labs/messages";

export const metadata: Metadata = {
  title: t.indexTitle,
  description: t.indexLead,
  alternates: { canonical: "/thi-nghiem" },
};

/**
 * `/thi-nghiem` (B-17): every interactive experiment. Static. The room moves
 * by CSS alone, and one checkbox stops all of it.
 */
export default function LabsPage() {
  return (
    <div className="study-room">
      <div className="study-hero dark">
        <div className="mx-auto grid max-w-6xl items-center gap-x-10 gap-y-8 px-4 pt-10 pb-6 sm:px-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] md:pt-0 md:pb-8">
          <div className="space-y-5">
            <PageHeader
              title={<span className="study-title">{t.indexTitle}</span>}
              lead={t.indexLead}
            />
            <label className="study-pause">
              <input type="checkbox" />
              {t.pauseMotion}
            </label>
          </div>
          <PendulumWave />
        </div>
      </div>
      <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6 sm:py-12">
        {[10, 11, 12].map((grade) => (
          <section
            key={grade}
            aria-labelledby={`grade-${grade}`}
            className="space-y-4"
          >
            <h2 id={`grade-${grade}`} className="heading-page">
              {t.grade(grade)}
            </h2>
            <LabTiles ids={LAB_IDS.filter((id) => labGrade(id) === grade)} />
          </section>
        ))}
      </div>
    </div>
  );
}
