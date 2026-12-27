import { CircleAlert, CircleCheck } from "lucide-react";
import type * as React from "react";
import { cn } from "@/lib/utils";

/**
 * The line that says what an action did, next to the button that did it:
 * "Đã lưu", "Đã thêm 3 học sinh", or why it was refused. An icon with the
 * words, never color alone (07 §1). Always rendered, so the live region is
 * in the page before the message arrives and screen readers announce it.
 */
export function FormStatus({
  tone = "success",
  children,
  className,
}: {
  tone?: "success" | "error" | "neutral";
  children?: React.ReactNode;
  className?: string;
}) {
  const empty =
    children === undefined ||
    children === null ||
    children === false ||
    children === "";
  const Icon = tone === "error" ? CircleAlert : CircleCheck;
  return (
    <output
      aria-live="polite"
      data-slot="form-status"
      data-tone={tone}
      className={cn(
        "flex min-h-5 items-start gap-1.5 text-sm",
        tone === "error"
          ? "text-danger-text"
          : tone === "success"
            ? "text-success-text"
            : "text-muted-foreground",
        className,
      )}
    >
      {!empty && (
        <>
          {tone !== "neutral" && (
            <Icon aria-hidden className="mt-0.5 size-4 shrink-0" />
          )}
          <span className="min-w-0">{children}</span>
        </>
      )}
    </output>
  );
}
