import { formatScore } from "@/lib/format";

/**
 * Extra words of the result page, server-rendered only: kept out of
 * `messages.ts`, which the page's client code loads.
 */
export const resultNextCopy = {
  heading: "Bước tiếp theo",
  /** Everything right: nothing to review. */
  perfect: "Đúng hết mọi câu. Chọn một bài khác để đi tiếp.",
  hidden: "Bạn có thể xem lại lựa chọn của mình ở bên dưới.",
  lost: (total: number) => `Bạn mất ${formatScore(total)} điểm`,
  lostMost: (part: string, lost: number) =>
    `, nhiều nhất ở phần ${part} (${formatScore(lost)}đ)`,
  /** The teacher reads the same card about the student. */
  teacherHeading: "Nên xem trước",
  teacherLost: (total: number) => `Học sinh mất ${formatScore(total)} điểm`,
  teacherPerfect: "Học sinh đúng hết mọi câu.",
  reviewStep: (n: number) => `Xem lại ${n} câu chưa đúng`,
  reviewHint: "Bắt đầu từ câu mất nhiều điểm nhất:",
  question: (n: number) => `Câu ${n}`,
  minus: (lost: number) => `−${formatScore(lost)}đ`,
  questionLabel: (n: number, lost: number) =>
    `Câu ${n}, mất ${formatScore(lost)}đ`,
  theoryStep: "Đọc lại lý thuyết",
  practiseStep: "Luyện lại câu sai",
  practiseHint:
    "Các câu này đã nằm trong mục Ôn tập. Làm đúng hai lần liên tiếp là xong một câu.",
  time: "Thời gian làm bài",
  correct: "câu đúng",
  points: "điểm",
} as const;

/** The head of the printed paper. */
export const resultPrintCopy = {
  student: "Học sinh",
  score: "Kết quả",
  outOfTen: (score: string) => `${score}/10`,
  submitted: "Nộp lúc",
  time: "Thời gian",
} as const;
