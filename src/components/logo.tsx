import Link from "next/link";
import { shellCopy } from "@/lib/messages";
import { cn } from "@/lib/utils";
import { LogoMark } from "./logo-mark";

export function Logo({
  href = "/",
  className,
  narrow = false,
}: {
  href?: string;
  className?: string;
  /** Hide the wordmark on very small screens (it stays for screen readers). */
  narrow?: boolean;
}) {
  return (
    <Link
      href={href}
      prefetch={false}
      className={cn(
        "inline-flex min-h-11 items-center gap-2.5 rounded-md text-foreground",
        className,
      )}
    >
      <LogoMark />
      <span
        className={cn(
          "whitespace-nowrap font-bold font-display text-[1.0625rem] leading-tight tracking-tight",
          narrow && "max-[420px]:sr-only",
        )}
      >
        {shellCopy.appName}
      </span>
    </Link>
  );
}
