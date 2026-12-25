import type { Formula } from "../domain/types";
import { grade10 } from "./grade-10";
import { grade11 } from "./grade-11";
import { grade12 } from "./grade-12";

/** Every formula, in the order of the programme. Server and tests only. */
export const formulas: readonly Formula[] = [
  ...grade10,
  ...grade11,
  ...grade12,
];
