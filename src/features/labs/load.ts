import type { LabId } from "./domain/topics";
import type { Lab } from "./kit";

/** Each experiment is its own chunk, fetched when its stage comes near. */
export const LOAD: Record<LabId, () => Promise<{ default: Lab }>> = {
  fall: () => import("./experiments/fall"),
  projectile: () => import("./experiments/projectile"),
  collision: () => import("./experiments/collision"),
  circular: () => import("./experiments/circular"),
  spring: () => import("./experiments/spring"),
  pendulum: () => import("./experiments/pendulum"),
  ripple: () => import("./experiments/ripple"),
  young: () => import("./experiments/young"),
  string: () => import("./experiments/string"),
  field: () => import("./experiments/field"),
  circuit: () => import("./experiments/circuit"),
  phase: () => import("./experiments/phase"),
  gas: () => import("./experiments/gas"),
  induction: () => import("./experiments/induction"),
  decay: () => import("./experiments/decay"),
};
