import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { buttonVariants } from "@/components/ui/button";
import { requireTeacher } from "@/features/auth/guards";
import { getComposeSources } from "@/features/lessons/admin-queries";
import { MixIntro } from "@/features/mixer/components/intro";
import { SourcePicker } from "@/features/mixer/components/source-picker";
import { mixerCopy as t } from "@/features/mixer/messages";

export const metadata: Metadata = { title: t.metaTitle };

/** `/admin/mix` (B-16): pick the original exam to mix. Counts only. */
export default async function MixPickerPage() {
  const user = await requireTeacher();
  const sources = await getComposeSources(user);
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <PageHeader title={t.pickTitle} lead={t.pickLead} />
      <MixIntro />
      {sources.length ? (
        <SourcePicker sources={sources} />
      ) : (
        <EmptyState
          mascot="laptop"
          title={t.emptyTitle}
          description={t.emptyBody}
          action={
            <Link href="/admin/lessons/create" className={buttonVariants()}>
              {t.createLesson}
            </Link>
          }
        />
      )}
    </div>
  );
}
