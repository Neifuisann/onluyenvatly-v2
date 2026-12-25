/** Up to 2 decimals, comma separator, no trailing zeros: 7,75 · 8 · 0,5. */
export function formatScore(value: number): string {
  return (Math.round(value * 100) / 100).toString().replace(".", ",");
}

/** `mm:ss`, or `h:mm:ss` from one hour. Negative input shows 00:00. */
export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}
