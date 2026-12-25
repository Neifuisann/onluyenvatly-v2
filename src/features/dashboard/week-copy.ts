import type { GoalMood } from "./domain/week";

/** The weekly goal card (B-07); apart from `messages.ts`, as it ships to the browser. */
export const weekCopy = {
  title: "Mục tiêu tuần này",
  goalLabel: "Đổi mục tiêu tuần",
  goalOption: (n: number) => `${n} ngày`,
  progress: (done: number, goal: number) => `${done}/${goal}`,
  progressUnit: "ngày học",
  days: ["T2", "T3", "T4", "T5", "T6", "T7", "CN"],
  dayNames: [
    "Thứ Hai",
    "Thứ Ba",
    "Thứ Tư",
    "Thứ Năm",
    "Thứ Sáu",
    "Thứ Bảy",
    "Chủ nhật",
  ],
  dayState: { done: "có học", today: "hôm nay", none: "chưa học" },
  submitted: (n: number) => `${n} bài đã nộp`,
  streak: (n: number, max: number) =>
    `${n >= max ? `${max}+` : n} tuần liền đạt mục tiêu`,
  /** Warm and short; never about what was missed. */
  mood: {
    met: () => "Đủ mục tiêu rồi, pin đã đầy! Học thêm là phần thưởng.",
    rest: (left: number) =>
      `Hôm nay bạn học rồi, giỏi lắm. Thêm ${left} ngày nữa là đủ.`,
    back: () => "Vui vì bạn quay lại! Làm một bài ngắn để khởi động nhé.",
    fresh: () => "Bắt đầu nhẹ nhàng thôi: một bài ngắn hôm nay là có đà.",
    going: (left: number) => `Đang đều nhịp. Thêm ${left} ngày nữa là đủ.`,
    short: () => "Tuần này bận cũng không sao. Học được ngày nào hay ngày ấy.",
  } satisfies Record<GoalMood, (left: number) => string>,
} as const;
