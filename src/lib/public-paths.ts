import { catalog } from "@/content/ly-thuyet/catalog";
import { FORMULA_PATHS } from "@/features/formulas/domain/sheet";
import { LAB_IDS, labHref } from "@/features/labs/domain/topics";
import { allTopics } from "@/features/materials/domain/materials";

/**
 * Static public pages listed in the sitemap (S8-05). Add each public page as
 * it ships. Share pages (`/share/lessons/[id]`) are reached from links only.
 */
export const PUBLIC_PATHS: readonly string[] = [
  "/",
  "/ly-thuyet",
  ...FORMULA_PATHS,
  "/thi-nghiem",
  "/gallery",
  "/privacy",
  "/terms",
  ...LAB_IDS.map(labHref),
  ...allTopics(catalog).map((r) => r.href),
];
