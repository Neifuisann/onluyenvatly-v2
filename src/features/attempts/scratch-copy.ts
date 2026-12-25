/** The scratch paper in the runner; loaded with it, on first use. */
export const scratchCopy = {
  title: (n: number) => `Nháp câu ${n}`,
  /** On the paper's bar, beside the tools. */
  short: (n: number) => `Câu ${n}`,
  tools: "Công cụ nháp",
  pen: "Bút",
  eraser: "Tẩy",
  undo: "Hoàn tác",
  clear: "Xóa hết",
  larger: "Mở rộng giấy nháp",
  smaller: "Thu nhỏ giấy nháp",
  close: "Đóng nháp",
  paper: (n: number, strokes: number) =>
    strokes
      ? `Giấy nháp câu ${n}, đã có nét vẽ`
      : `Giấy nháp câu ${n}, còn trống`,
  empty: "Viết hoặc vẽ ở đây",
  emptyNote: "Nháp chỉ lưu trên máy này và bị xóa khi nộp bài.",
  switchTo: (n: number) => `Sang nháp câu ${n}`,
  cleared: "Đã xóa hết. Bấm Hoàn tác để lấy lại.",
  full: "Nháp đã quá dài: phần mới sẽ mất nếu tải lại trang. Xóa bớt nháp ở các câu đã xong.",
} as const;
