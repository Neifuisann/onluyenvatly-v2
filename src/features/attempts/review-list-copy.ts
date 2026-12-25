/** The filter above the reviewed questions; client code loads only this. */
export const reviewListCopy = {
  heading: "Xem lại từng câu",
  filterLabel: "Lọc câu hỏi",
  all: (n: number) => `Tất cả ${n}`,
  wrong: (n: number) => `Sai ${n}`,
  right: (n: number) => `Đúng ${n}`,
  emptyWrong: "Không có câu sai nào. Làm tốt lắm!",
  emptyRight: "Chưa có câu nào đúng hoàn toàn. Xem lại các câu bên dưới nhé.",
} as const;
