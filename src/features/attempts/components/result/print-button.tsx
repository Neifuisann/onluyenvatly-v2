"use client";

import { Printer } from "lucide-react";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { reviewListCopy as t } from "../../review-list-copy";

/** How long a slow figure may hold up the print dialog. */
const IMAGES_MS = 4000;

/** Figures further down load on scroll; on paper they must be there. */
async function loadImages(): Promise<void> {
  const images = [
    ...document.querySelectorAll<HTMLImageElement>("article img"),
  ].filter((img) => !img.complete);
  for (const img of images) img.loading = "eager";
  await Promise.race([
    Promise.allSettled(images.map((img) => img.decode())),
    new Promise((done) => setTimeout(done, IMAGES_MS)),
  ]);
}

/** Prints the paper, always on white: the dark theme steps aside. */
export function PrintButton() {
  useEffect(() => {
    const html = document.documentElement;
    let dark = false;
    const before = () => {
      // Some browsers announce the same printout twice.
      dark ||= html.classList.contains("dark");
      html.classList.remove("dark");
    };
    const after = () => {
      if (dark) html.classList.add("dark");
      dark = false;
    };
    addEventListener("beforeprint", before);
    addEventListener("afterprint", after);
    return () => {
      removeEventListener("beforeprint", before);
      removeEventListener("afterprint", after);
    };
  }, []);
  return (
    <Button
      type="button"
      variant="secondary"
      onClick={() => void loadImages().then(() => window.print())}
      className="px-4 print:hidden"
    >
      <Printer aria-hidden />
      {t.print}
    </Button>
  );
}
