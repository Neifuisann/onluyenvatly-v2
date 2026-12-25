import { circuitCopy } from "./copy/circuit";
import { circularCopy } from "./copy/circular";
import { collisionCopy } from "./copy/collision";
import { decayCopy } from "./copy/decay";
import { fallCopy } from "./copy/fall";
import { fieldCopy } from "./copy/field";
import { gasCopy } from "./copy/gas";
import { inductionCopy } from "./copy/induction";
import { pendulumCopy } from "./copy/pendulum";
import { phaseCopy } from "./copy/phase";
import { projectileCopy } from "./copy/projectile";
import { rippleCopy } from "./copy/ripple";
import { springCopy } from "./copy/spring";
import { stringCopy } from "./copy/string";
import { youngCopy } from "./copy/young";
import type { LabId } from "./domain/topics";

/**
 * Names and leads for pages drawn on the server. In the browser each
 * experiment brings its own words from `copy/`: do not import this there.
 */
export const labCopy = {
  fall: fallCopy,
  projectile: projectileCopy,
  collision: collisionCopy,
  circular: circularCopy,
  spring: springCopy,
  pendulum: pendulumCopy,
  ripple: rippleCopy,
  young: youngCopy,
  string: stringCopy,
  field: fieldCopy,
  circuit: circuitCopy,
  phase: phaseCopy,
  gas: gasCopy,
  induction: inductionCopy,
  decay: decayCopy,
} as const satisfies Record<LabId, { title: string; lead: string }>;
