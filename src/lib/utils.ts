import { type ClassValue, clsx } from "clsx";
import { mergeClasses } from "./merge-classes";

/** Joins classes; of two that set the same thing, the later one wins. */
export function cn(...inputs: ClassValue[]) {
  return mergeClasses(clsx(inputs));
}
