/**
 * Short vibrations (B-16), so a tap, a result and the last seconds are felt.
 * Android only (iOS has no such API); silent with reduced motion.
 */
export const BUZZ = {
  tap: 18,
  right: [30, 40, 30, 40, 70],
  wrong: 160,
  beat: 25,
} as const;

export function buzz(pattern: number | readonly number[]) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  try {
    navigator.vibrate?.(typeof pattern === "number" ? pattern : [...pattern]);
  } catch {
    // Not allowed here: the screen already says it.
  }
}
