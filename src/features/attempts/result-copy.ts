/**
 * Extra words of the result page, server-rendered only: kept out of
 * `messages.ts`, which the page's client code loads.
 */
export const resultNextCopy = {
  heading: "Bước tiếp theo",
  /** Everything right: nothing to review. */
  perfect: "Đúng hết mọi câu. Chọn một bài khác để đi tiếp.",
  reviewFirst: (n: number) =>
    `Còn ${n} câu chưa đúng trọn vẹn. Xem lại trước khi làm tiếp.`,
  hidden: "Bạn có thể xem lại lựa chọn của mình ở bên dưới.",
  time: "Thời gian làm bài",
  correct: "câu đúng",
  points: "điểm",
} as const;
