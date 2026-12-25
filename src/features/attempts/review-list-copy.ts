/** The filter above the reviewed questions; client code loads only this. */
export const reviewListCopy = {
  heading: "Xem lại từng câu",
  filterLabel: "Lọc câu hỏi",
  filters: {
    all: "Tất cả",
    wrong: "Sai",
    blank: "Bỏ trống",
    right: "Đúng",
    hint: "Có gợi ý",
  },
  chip: (name: string, n: number) => `${name} ${n}`,
  empty: {
    wrong: "Không có câu nào trả lời sai.",
    right: "Chưa có câu nào đúng trọn vẹn.",
  },
  moveLabel: "Chuyển giữa các câu chưa đúng",
  previous: "Câu chưa đúng trước",
  next: "Câu chưa đúng tiếp theo",
  print: "In bài",
  /** On paper, when a filter leaves some questions out. */
  printed: (name: string, n: number, all: number) =>
    `Bản in này chỉ có nhóm “${name}”: ${n}/${all} câu.`,
} as const;
