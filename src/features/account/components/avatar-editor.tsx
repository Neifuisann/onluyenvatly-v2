"use client";

import { type ReactNode, useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { removeMyAvatar } from "../actions";
import { accountFormCopy as t } from "../form-copy";
import type { AvatarStatus } from "./upload-avatar";

/**
 * Avatar (S8-04): pick → crop/resize here → signed upload → save. The old
 * picture is deleted by the server. Initials stand in when there is none.
 */
export function AvatarEditor({
  hasAvatar,
  src,
  initials,
  icons,
}: {
  hasAvatar: boolean;
  /** Null without a picture, or where Storage is not configured. */
  src: string | null;
  initials: string;
  /** Drawn on the server, so the page ships no icon code for them. */
  icons: { choose: ReactNode; remove: ReactNode };
}) {
  const [status, setStatus] = useState<AvatarStatus | null>(null);
  const [pending, start] = useTransition();
  const input = useRef<HTMLInputElement>(null);

  function upload(file: File) {
    start(async () => {
      setStatus({ tone: "ok", text: t.avatarUploading });
      const steps = await import("./upload-avatar").catch(() => null);
      setStatus(
        steps
          ? await steps.uploadAvatar(file)
          : { tone: "error", text: t.avatarUploadFailed },
      );
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-5">
      {src ? (
        // biome-ignore lint/performance/noImgElement: ADR-006, pre-sized upload
        <img
          src={src}
          alt={t.avatarAlt}
          width={96}
          height={96}
          className="size-24 rounded-full bg-muted object-cover"
        />
      ) : (
        <span
          aria-hidden
          className="flex size-24 items-center justify-center rounded-full bg-primary font-bold font-display text-3xl text-primary-foreground"
        >
          {initials}
        </span>
      )}
      <div className="space-y-2">
        <div className="flex flex-wrap gap-2">
          <input
            ref={input}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="sr-only"
            tabIndex={-1}
            aria-hidden
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) upload(file);
            }}
          />
          <Button
            type="button"
            variant="secondary"
            disabled={pending}
            onClick={() => input.current?.click()}
          >
            {icons.choose}
            {src ? t.avatarChange : t.avatarChoose}
          </Button>
          {hasAvatar && (
            <Button
              type="button"
              variant="ghost"
              disabled={pending}
              onClick={() =>
                start(async () => {
                  const r = await removeMyAvatar();
                  setStatus(
                    r.ok
                      ? { tone: "ok", text: t.avatarRemoved }
                      : { tone: "error", text: r.message },
                  );
                })
              }
            >
              {icons.remove}
              {t.avatarRemove}
            </Button>
          )}
        </div>
        <p
          aria-live="polite"
          className={
            status?.tone === "error"
              ? "text-danger-text text-sm"
              : "text-muted-foreground text-sm"
          }
        >
          {status?.text}
        </p>
      </div>
    </div>
  );
}
