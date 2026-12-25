"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { FormField, fieldA11y } from "@/components/form-field";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { PasswordInput } from "@/features/auth/components/password-input";
import type { Result } from "@/lib/result";
import { requestAccountDeletion } from "../actions";
import { deletionCopy as t } from "../deletion-copy";

const FIELD = "deletePassword";

/**
 * What deletion means, the password and the one button that asks for it.
 * Open while mounted; a sent request refreshes the page, which replaces it.
 */
export function DeletionDialog({ onClose }: { onClose: () => void }) {
  const [state, setState] = useState<Result<unknown> | null>(null);
  const [pending, start] = useTransition();
  const form = useRef<HTMLFormElement>(null);
  const failed = state && !state.ok ? state : null;
  const fieldError = failed?.fieldErrors?.password;
  // A dialog opens on its close button; the password is what is asked for,
  // at first and again when it was wrong.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs per answer
  useEffect(() => {
    form.current?.querySelector<HTMLInputElement>(`#${FIELD}`)?.focus();
  }, [state]);

  return (
    <Dialog
      open
      onClose={onClose}
      title={t.title}
      closeLabel={t.close}
      footer={
        <>
          <Button type="button" variant="ghost" onClick={onClose}>
            {t.keep}
          </Button>
          <Button
            type="submit"
            form="deletion-form"
            variant="danger"
            disabled={pending}
          >
            {pending ? t.submitting : t.submit}
          </Button>
        </>
      }
    >
      <form
        id="deletion-form"
        ref={form}
        noValidate
        className="grid gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          const password = String(
            new FormData(e.currentTarget).get("password") ?? "",
          );
          start(async () => {
            const r = await requestAccountDeletion({ password });
            setState(r);
            if (r.ok) onClose();
          });
        }}
      >
        <p>{t.confirm}</p>
        {failed && !fieldError && (
          <Alert variant="danger">{failed.message}</Alert>
        )}
        <FormField id={FIELD} label={t.password} error={fieldError}>
          <PasswordInput
            {...fieldA11y(FIELD, fieldError)}
            name="password"
            autoComplete="current-password"
            required
          />
        </FormField>
      </form>
    </Dialog>
  );
}
