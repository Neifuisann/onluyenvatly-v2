"use client";

import { type ReactNode, useEffect, useState } from "react";
import { detectInAppBrowser } from "@/lib/in-app-browser";

/** "Continue here" lasts for the tab, so the sheet does not nag on every page. */
const DISMISS_KEY = "ovl-in-app-dismissed";

const dismiss = () => {
  try {
    sessionStorage.setItem(DISMISS_KEY, "1");
  } catch {}
};

/**
 * Asks students who opened a shared link inside Zalo, Messenger… to reopen
 * it in a real browser (`lib/in-app-browser.ts`). Mounted once in the root
 * layout; renders nothing on the server and in real browsers, which never
 * download the sheet: its dialog and buttons cost every page 20 KB.
 */
export function InAppBrowserPrompt() {
  const [sheet, setSheet] = useState<ReactNode>(null);

  useEffect(() => {
    const browser = detectInAppBrowser(navigator.userAgent);
    if (!browser) return;
    try {
      if (sessionStorage.getItem(DISMISS_KEY)) return;
    } catch {}
    let gone = false;
    import("./in-app-browser-sheet").then(
      ({ InAppBrowserSheet }) => {
        if (!gone)
          setSheet(<InAppBrowserSheet browser={browser} onDismiss={dismiss} />);
      },
      // Only advice: without it the page still works.
      () => {},
    );
    return () => {
      gone = true;
    };
  }, []);

  return sheet;
}
