/**
 * Display formats (07 §6): dates as `28/09/2026 21:30`, always in Vietnam
 * time; scores with a comma decimal (`7,75`).
 */

const dateTime = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export function formatDateTime(date: Date): string {
  const parts = Object.fromEntries(
    dateTime.formatToParts(date).map((p) => [p.type, p.value]),
  );
  return `${parts.day}/${parts.month}/${parts.year} ${parts.hour}:${parts.minute}`;
}

// Apart: client code needs these without the `Intl` formatters.
export { formatClock, formatScore } from "./format";

const dayKey = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Ho_Chi_Minh",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** `YYYY-MM-DD` of the day in Vietnam time (streaks, per-day stats). */
export function vnDateKey(date: Date): string {
  return dayKey.format(date);
}

/** A `YYYY-MM-DD` date column as `28/09/2026` (no time zone involved). */
export function formatDateOnly(value: string): string {
  const [y, m, d] = value.split("-");
  return y && m && d ? `${d}/${m}/${y}` : value;
}
