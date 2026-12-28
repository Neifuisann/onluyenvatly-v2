"use client";

import { Archive, ArchiveRestore, Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { ConfirmButton } from "@/components/confirm-button";
import { FormStatus } from "@/components/form-status";
import { Button } from "@/components/ui/button";
import { archiveClass, deleteClass } from "../../actions";
import { classesCopy as t } from "../../messages";

/** Archive / restore and delete a class (B-03). */
export function ClassDanger({
  classId,
  name,
  archived,
}: {
  classId: number;
  name: string;
  archived: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string>();
  const run = (action: () => Promise<{ ok: boolean; message?: string }>) =>
    startTransition(async () => {
      const result = await action();
      setError(result.ok ? undefined : result.message);
    });
  return (
    <div className="grid gap-3">
      <p className="text-muted-foreground text-sm">{t.archiveLead}</p>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="secondary"
          disabled={pending}
          onClick={() =>
            run(() => archiveClass({ id: classId, archived: !archived }))
          }
        >
          {archived ? <ArchiveRestore aria-hidden /> : <Archive aria-hidden />}
          {archived ? t.restore : t.archive}
        </Button>
        <ConfirmButton
          label={
            <>
              <Trash2 aria-hidden />
              {t.deleteClass}
            </>
          }
          title={t.deleteClass}
          body={t.deleteConfirm(name)}
          confirmLabel={t.deleteClass}
          variant="dangerSoft"
          disabled={pending}
          // The dialog stays open and busy until the class is gone (the
          // action then leaves the page) or shows why it was refused.
          onConfirm={() => deleteClass(classId)}
        />
      </div>
      <FormStatus tone="error">{error}</FormStatus>
    </div>
  );
}
