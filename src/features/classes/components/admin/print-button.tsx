"use client";

import { Printer } from "lucide-react";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

/** Prints the page, always on white paper: the dark theme steps aside. */
export function PrintButton({ label }: { label: string }) {
  useEffect(() => {
    const html = document.documentElement;
    let dark = false;
    const before = () => {
      dark = html.classList.contains("dark");
      html.classList.remove("dark");
    };
    const after = () => {
      if (dark) html.classList.add("dark");
    };
    addEventListener("beforeprint", before);
    addEventListener("afterprint", after);
    return () => {
      removeEventListener("beforeprint", before);
      removeEventListener("afterprint", after);
    };
  }, []);
  return (
    <Button type="button" onClick={() => window.print()}>
      <Printer aria-hidden />
      {label}
    </Button>
  );
}
