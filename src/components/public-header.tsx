import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { homePath } from "@/features/auth/core/login-policy";
import { getCurrentUser } from "@/features/auth/queries";
import { shellCopy } from "@/lib/messages";
import { cn } from "@/lib/utils";

/**
 * Public top bar (07 §2): logo, "Lý thuyết", then "Đăng nhập" + primary
 * "Đăng ký" for visitors, or a way back to their home for a signed-in user
 * (a student opening a shared lesson link must not look logged out).
 */
export function PublicHeader() {
  return (
    <header className="sticky top-0 z-30 border-border/60 border-b bg-background/95 backdrop-blur-xl">
      <a
        href="#main"
        className="sr-only z-50 rounded-full bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        {shellCopy.skipToContent}
      </a>
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:px-6">
        <Logo narrow />
        <nav
          aria-label={shellCopy.mainNav}
          className="ml-auto flex items-center gap-1"
        >
          {[
            { href: "/ly-thuyet", label: shellCopy.theory },
            { href: "/thi-nghiem", label: shellCopy.labs },
          ].map((l) => (
            <Link
              key={l.href}
              href={l.href}
              prefetch={false}
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "hidden sm:inline-flex",
              )}
            >
              {l.label}
            </Link>
          ))}
          {/* The cookie read is a dynamic hole: the rest stays static. */}
          <Suspense fallback={null}>
            <AccountLinks />
          </Suspense>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}

/**
 * Visitors (no session cookie) cost no query; only a signed-in user's
 * session is looked up, deduped per request with the page's own reads.
 */
async function AccountLinks() {
  const user = await getCurrentUser();
  if (user)
    return (
      <Link
        href={homePath(user.role)}
        prefetch={false}
        className={buttonVariants({ size: "sm" })}
      >
        {shellCopy.toHome}
      </Link>
    );
  return (
    <>
      <Link
        href="/login"
        prefetch={false}
        className={buttonVariants({ variant: "ghost", size: "sm" })}
      >
        {shellCopy.login}
      </Link>
      <Link
        href="/register"
        prefetch={false}
        className={buttonVariants({ size: "sm" })}
      >
        {shellCopy.register}
      </Link>
    </>
  );
}
