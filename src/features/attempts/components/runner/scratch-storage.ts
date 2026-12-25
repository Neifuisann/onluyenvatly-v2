import {
  decodeSheets,
  encodeSheets,
  isStale,
  type Sheets,
} from "../../domain/scratch";
import { isClosed, SCRATCH_PREFIX } from "./local-copy";

/**
 * The scratch paper's copy in this browser, one entry per attempt. It never
 * leaves the device. Best effort: storage can be full, disabled or private.
 */
export function readSheets(attemptId: string, count: number): Sheets {
  try {
    const now = Date.now();
    // Tests that ended elsewhere leave their paper behind.
    for (const key of Object.keys(localStorage))
      if (
        key.startsWith(SCRATCH_PREFIX) &&
        isStale(localStorage.getItem(key) ?? "", now)
      )
        localStorage.removeItem(key);
    return decodeSheets(
      localStorage.getItem(SCRATCH_PREFIX + attemptId),
      count,
    );
  } catch {
    return {};
  }
}

/** False when the drawing no longer fits; the last copy that did stays. */
export function writeSheets(attemptId: string, sheets: Sheets): boolean {
  if (isClosed(attemptId)) return true;
  const text = encodeSheets(sheets, Date.now());
  if (text === null) return false;
  try {
    localStorage.setItem(SCRATCH_PREFIX + attemptId, text);
    return true;
  } catch {
    return false;
  }
}
