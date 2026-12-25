"use client";

import { Check, Copy, ExternalLink } from "lucide-react";
import { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { externalBrowserUrl, type InAppBrowser } from "@/lib/in-app-browser";
import { inAppBrowserCopy as t } from "@/lib/messages";

/** The sheet of `InAppBrowserPrompt`, in its own chunk (see there). */
export function InAppBrowserSheet({
  browser,
  onDismiss,
}: {
  browser: InAppBrowser;
  onDismiss: () => void;
}) {
  const [open, setOpen] = useState(true);
  const [copied, setCopied] = useState(false);
  const href = externalBrowserUrl(location.href, browser.os);

  const close = () => {
    setOpen(false);
    onDismiss();
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      setCopied(true);
    } catch {
      // Older webviews block the clipboard; the app menu route still works.
    }
  };

  const manual =
    browser.os === "ios"
      ? t.manualIos
      : browser.os === "android"
        ? t.manualAndroid
        : t.manualOther;

  return (
    <Dialog
      open={open}
      onClose={close}
      title={t.title}
      closeLabel={t.stay}
      variant="sheet"
    >
      <div className="space-y-4 text-sm leading-relaxed">
        <p>{t.lead(t.apps[browser.app])}</p>
        <p className="font-semibold">{t.advice}</p>
        <div className="flex flex-col gap-2">
          {href && (
            <a
              href={href}
              rel="noopener"
              className={buttonVariants({ size: "lg", className: "w-full" })}
            >
              <ExternalLink aria-hidden />
              {t.open}
            </a>
          )}
          <Button
            type="button"
            variant="secondary"
            size="lg"
            className="w-full"
            onClick={copy}
          >
            {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
            {copied ? t.copied : t.copy}
          </Button>
        </div>
        <p className="text-muted-foreground">{manual}</p>
        <div className="text-center">
          <Button type="button" variant="link" onClick={close}>
            {t.stay}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
