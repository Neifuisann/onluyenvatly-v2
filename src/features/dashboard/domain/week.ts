/**
 * The weekly goal (B-07): days with a submitted test, practice, game or video
 * lesson, against a small number of days. A week runs Monday to Sunday in
 * Vietnam time. Pure, and light: the goal card runs `goalView` in the browser
 * when the student picks another goal.
 */

/** Days a week a student can aim for. */
export const GOALS = [2, 3, 4, 5, 6] as const;
export type Goal = (typeof GOALS)[number];
export const DEFAULT_GOAL: Goal = 3;

export const parseGoal = (v: unknown): Goal =>
  GOALS.find((g) => String(g) === String(v)) ?? DEFAULT_GOAL;

/** Weeks read, this one included: a longer run of weeks shows as "12+". */
export const WEEKS_READ = 12;

/** One day (`YYYY-MM-DD`, Vietnam time) and what was handed in on it. */
export type ActiveDay = { day: string; count: number };

const DAY_MS = 24 * 60 * 60 * 1000;
const utc = (key: string) => Date.parse(`${key}T00:00:00Z`);

/** Calendar days after `key` (before it when negative). */
export const addDays = (key: string, n: number) =>
  new Date(utc(key) + n * DAY_MS).toISOString().slice(0, 10);

/** 0 for Monday … 6 for Sunday. */
export const weekday = (key: string) =>
  (new Date(utc(key)).getUTCDay() + 6) % 7;

/** The Monday of that day's week. */
export const mondayOf = (key: string) => addDays(key, -weekday(key));

/**
 * The first instant of the weeks read: midnight in Vietnam (UTC+7, no
 * daylight saving) on the Monday `WEEKS_READ - 1` weeks before this one.
 */
export const activitySince = (today: string) =>
  new Date(`${addDays(mondayOf(today), -7 * (WEEKS_READ - 1))}T00:00:00+07:00`);

export type Week = {
  /** Monday to Sunday: anything handed in that day. */
  active: boolean[];
  /** Today's index in `active`. */
  today: number;
  /** Tests, practices, games and video lessons handed in this week. */
  submitted: number;
  /** Per goal: weeks in a row that met it, ending now (see `weeksInARow`). */
  streaks: Record<Goal, number>;
  /** Nothing in the last full week but something before it. */
  away: boolean;
};

/**
 * Weeks in a row with at least `goal` active days. This week counts once it
 * has met the goal, and doesn't break the run before it is over.
 */
export function weeksInARow(
  days: readonly ActiveDay[],
  today: string,
  goal: number,
): number {
  const perWeek = new Map<string, number>();
  for (const d of days) {
    const monday = mondayOf(d.day);
    perWeek.set(monday, (perWeek.get(monday) ?? 0) + 1);
  }
  const met = (monday: string) => (perWeek.get(monday) ?? 0) >= goal;
  let monday = mondayOf(today);
  if (!met(monday)) monday = addDays(monday, -7);
  let n = 0;
  while (met(monday)) {
    n++;
    monday = addDays(monday, -7);
  }
  return n;
}

/** @param activity One entry per day, any order; days with none are absent. */
export function weekOf(activity: readonly ActiveDay[], today: string): Week {
  const days = activity.filter((d) => d.count > 0 && d.day <= today);
  const monday = mondayOf(today);
  const byDay = new Map(days.map((d) => [d.day, d.count]));
  const counts = Array.from(
    { length: 7 },
    (_, i) => byDay.get(addDays(monday, i)) ?? 0,
  );
  const lastMonday = addDays(monday, -7);
  return {
    active: counts.map((n) => n > 0),
    today: weekday(today),
    submitted: counts.reduce((a, b) => a + b, 0),
    streaks: Object.fromEntries(
      GOALS.map((g) => [g, weeksInARow(days, today, g)]),
    ) as Record<Goal, number>,
    away: days.length > 0 && !days.some((d) => d.day >= lastMonday),
  };
}

/**
 * What to say. Never about what was missed:
 * - `met` the goal is reached · `rest` today is done, more days to go
 * - `back` first visit after a week or more · `fresh` nothing this week yet
 * - `going` part of the way · `short` too few days left to reach it
 */
export type GoalMood = "met" | "rest" | "back" | "fresh" | "going" | "short";

export type GoalView = {
  /** Active days this week. */
  done: number;
  /** Days still needed, 0 once met. */
  left: number;
  /** Days that can still count: today unless it already did, and after it. */
  daysLeft: number;
  mood: GoalMood;
};

export function goalView(
  week: Pick<Week, "active" | "today" | "away">,
  goal: number,
): GoalView {
  const done = week.active.filter(Boolean).length;
  const left = Math.max(0, goal - done);
  const practisedToday = week.active[week.today] === true;
  const daysLeft = 7 - week.today - (practisedToday ? 1 : 0);
  const mood = (): GoalMood => {
    if (left === 0) return "met";
    if (done === 0 && week.away) return "back";
    if (left > daysLeft) return "short";
    if (practisedToday) return "rest";
    return done === 0 ? "fresh" : "going";
  };
  return { done, left, daysLeft, mood: mood() };
}
