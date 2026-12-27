"use client";

import { useEffect } from "react";

/**
 * While a form has changes that are not saved, reloading or closing the tab
 * asks first (the browser's own prompt; its text can't be changed). Every
 * editor that keeps a draft in memory uses this, so the guard behaves the
 * same on every teacher screen.
 */
export function useUnsavedChanges(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
}
