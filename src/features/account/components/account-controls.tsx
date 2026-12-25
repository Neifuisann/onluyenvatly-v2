"use client";

import { type ReactNode, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import {
  cancelAccountDeletion,
  revokeMySession,
  setMyPrivacy,
} from "../actions";
import { accountFormCopy as t } from "../form-copy";

/** "Chỉ hiện tên viết tắt": saved as soon as it is toggled. */
export function PrivacyToggle({ initial }: { initial: boolean }) {
  const [checked, setChecked] = useState(initial);
  const [message, setMessage] = useState<{ ok: boolean; text: string }>();
  const [pending, start] = useTransition();
  return (
    <div className="space-y-2">
      <label className="flex min-h-11 cursor-pointer items-start gap-3">
        <input
          type="checkbox"
          checked={checked}
          disabled={pending}
          aria-describedby="initials-hint"
          onChange={(e) => {
            const next = e.target.checked;
            setChecked(next);
            start(async () => {
              const r = await setMyPrivacy({ leaderboardInitials: next });
              if (!r.ok) setChecked(!next);
              setMessage(
                r.ok
                  ? { ok: true, text: t.privacySaved }
                  : { ok: false, text: r.message },
              );
            });
          }}
          className="mt-0.5 size-5 shrink-0 accent-primary"
        />
        <span>
          <span className="font-medium">{t.initialsLabel}</span>
          <span
            id="initials-hint"
            className="block text-muted-foreground text-sm"
          >
            {t.initialsHint}
          </span>
        </span>
      </label>
      <p
        aria-live="polite"
        className={
          message?.ok === false
            ? "text-danger-text text-sm"
            : "text-muted-foreground text-sm"
        }
      >
        {message?.text}
      </p>
    </div>
  );
}

/** "Đăng xuất" for one of my other devices; `icon` comes from the server. */
export function RevokeSessionButton({
  handle,
  device,
  icon,
}: {
  handle: string;
  device: string;
  icon: ReactNode;
}) {
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();
  return (
    <div className="flex flex-col items-end gap-1">
      <Button
        type="button"
        variant="secondary"
        size="sm"
        disabled={pending}
        aria-label={t.revokeLabel(device)}
        onClick={() =>
          start(async () => {
            const r = await revokeMySession(handle);
            if (!r.ok) setError(r.message);
          })
        }
      >
        {icon}
        {t.revoke}
      </Button>
      {error && (
        <p role="alert" className="text-danger-text text-sm">
          {error}
        </p>
      )}
    </div>
  );
}

/**
 * The deletion request: a button to the dialog that asks for the password
 * (loaded when it opens), or to take a pending request back.
 */
export function DeletionPanel({ requested }: { requested: boolean }) {
  const [dialog, setDialog] = useState<ReactNode>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string }>();
  const [pending, start] = useTransition();

  const open = () =>
    start(async () => {
      setMessage(undefined);
      const loaded = await import("./deletion-dialog").catch(() => null);
      if (loaded)
        setDialog(<loaded.DeletionDialog onClose={() => setDialog(null)} />);
      else setMessage({ ok: false, text: t.deleteOpenFailed });
    });
  const cancel = () =>
    start(async () => {
      const r = await cancelAccountDeletion();
      setMessage(
        r.ok
          ? { ok: true, text: t.deleteCancelled }
          : { ok: false, text: r.message },
      );
    });

  return (
    <div className="space-y-3">
      <Button
        type="button"
        variant="secondary"
        className={requested ? undefined : "text-danger-text"}
        disabled={pending}
        onClick={requested ? cancel : open}
      >
        {requested ? t.deleteCancel : t.deleteOpen}
      </Button>
      <p
        aria-live="polite"
        className={
          message?.ok === false
            ? "text-danger-text text-sm"
            : "text-muted-foreground text-sm"
        }
      >
        {message?.text}
      </p>
      {!requested && dialog}
    </div>
  );
}
