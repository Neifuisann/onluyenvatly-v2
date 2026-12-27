"use client";

import { type ReactNode, useState, useTransition } from "react";
import { FormStatus } from "@/components/form-status";
import { Button, type ButtonProps } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { actionCopy } from "@/lib/action-copy";

type Outcome = { ok: boolean; message?: string } | undefined;

/**
 * A button that asks before it acts (07 §3.3): the question in a dialog,
 * "Hủy" first and the confirm button last. When `onConfirm` returns a
 * promise the dialog stays open and busy until it settles, and a refused
 * action (`{ ok: false, message }`) is shown in the dialog instead of
 * closing it, so the teacher sees what went wrong where they acted.
 */
export function ConfirmButton({
  label,
  title,
  body,
  confirmLabel = actionCopy.confirm,
  tone = "danger",
  onConfirm,
  disabled,
  variant = "secondary",
  size,
  ariaLabel,
  className,
}: {
  label: ReactNode;
  title: string;
  body: ReactNode;
  confirmLabel?: string;
  /** `danger` for what cannot be undone, `default` for a weighty but safe step. */
  tone?: "danger" | "default";
  /** Return the action's promise to keep the dialog open until it settles. */
  onConfirm: () => unknown;
  disabled?: boolean;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  ariaLabel?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();
  const close = () => {
    setOpen(false);
    setError(undefined);
  };
  const confirm = () => {
    const outcome = onConfirm();
    if (!(outcome instanceof Promise)) {
      setOpen(false);
      return;
    }
    startTransition(async () => {
      const result = (await outcome) as Outcome;
      if (result && !result.ok) {
        setError(result.message);
        return;
      }
      setOpen(false);
      setError(undefined);
    });
  };
  return (
    <>
      <Button
        type="button"
        variant={variant}
        size={size}
        disabled={disabled}
        aria-label={ariaLabel}
        className={className}
        onClick={() => setOpen(true)}
      >
        {label}
      </Button>
      <Dialog
        open={open}
        onClose={close}
        title={title}
        closeLabel={actionCopy.close}
        footer={
          <>
            <Button variant="secondary" disabled={pending} onClick={close}>
              {actionCopy.cancel}
            </Button>
            <Button
              variant={tone === "danger" ? "danger" : "default"}
              disabled={disabled || pending}
              aria-busy={pending || undefined}
              onClick={confirm}
            >
              {pending ? actionCopy.working : confirmLabel}
            </Button>
          </>
        }
      >
        <div className="grid gap-3">
          {typeof body === "string" ? <p>{body}</p> : body}
          {error && <FormStatus tone="error">{error}</FormStatus>}
        </div>
      </Dialog>
    </>
  );
}
