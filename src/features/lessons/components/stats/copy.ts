/** Words of the charts on the stats page; the rest is `statsCopy`. */
export const chartCopy = {
  title: "Câu nào làm khó cả lớp?",
  lead: "Cột càng thấp, càng ít bạn đạt đủ điểm. Bấm vào cột để xem chi tiết câu.",
  fullMarksIn: (n: number, type: string) => `đủ điểm ở câu ${n} · ${type}`,
  detail: (full: number, seen: number, average: string, blank: number) =>
    `${full}/${seen} lượt đủ điểm · Điểm TB ${average} · ${blank} lượt bỏ trống`,
  column: (n: number, rate: string, detail: string) =>
    `Câu ${n}: ${rate} đủ điểm. ${detail}`,
  allFull: "Mọi lượt nộp đều đạt đủ điểm ở mọi câu.",
  hardest: (n: number) => (n === 1 ? "Câu khó nhất" : `${n} câu khó nhất`),
  others: "Các câu khác",
  average: "Điểm trung bình của câu",
  axis: "Tỉ lệ lượt đủ điểm",
  questionAxis: "Câu",
  scoreAxis: "Điểm /10, số trên cột là số lượt",
  mean: (score: string) => `TB ${score}`,
  right: "Đúng",
  wrong: "Sai",
  blank: "Bỏ trống",
  misleading: "Chọn nhiều hơn đáp án",
  print: "In thống kê",
} as const;
