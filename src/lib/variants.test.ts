import { expect, it } from "vitest";
import { variants } from "./variants";

const styles = variants("p-2 text-sm", {
  variants: {
    tone: { quiet: "bg-muted", loud: "bg-primary" },
    size: { default: "h-9", lg: "h-12 text-base" },
  },
  defaults: { tone: "quiet", size: "default" },
});

it("uses the defaults, also for null and undefined", () => {
  expect(styles()).toBe("p-2 text-sm bg-muted h-9");
  expect(styles({ tone: null, size: undefined })).toBe(styles());
});

it("lets a size, then the caller's classes, replace the base", () => {
  expect(styles({ tone: "loud", size: "lg", className: "p-4" })).toBe(
    "bg-primary h-12 text-base p-4",
  );
});
