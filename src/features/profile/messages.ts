import type { ChapterState } from "./domain/mastery";

/** Vietnamese copy for `/profile` (07 §2 "Tôi"). */
export const profileCopy = {
  title: "Hồ sơ của tôi",
  gradeLabel: (g: number) => `Lớp ${g}`,
  overview: "Tổng quan",
  rating: "Rating",
  peak: (n: string) => `Cao nhất ${n}`,
  noRating: "Chưa có",
  tests: "Bài đã làm",
  average: "Điểm trung bình",
  streak: "Chuỗi ngày học",
  days: "ngày",
  chartTitle: "Diễn biến rating",
  chartSummary: (from: string, to: string, n: number) =>
    `Từ ${from} đến ${to} qua ${n} lần tính rating.`,
  chartEmpty: "Làm thêm bài tính rating để xem biểu đồ.",
  chartLoading: "Đang tải biểu đồ",
  accuracyTitle: "Độ chính xác",
  accuracyLead: (n: number) =>
    `Tính trên ${n} bài gần nhất, mỗi câu lấy lần làm mới nhất.`,
  byType: "Theo dạng câu hỏi",
  byChapter: "Đề tổng hợp và chủ đề khác",
  mixedTests: "Đề tổng hợp",
  questionsCount: (n: number) => `${n} câu`,
  // Knowledge map (B-07)
  mapTitle: "Bản đồ kiến thức",
  mapLead:
    "Mỗi chương là một bóng đèn mắc song song. Bạn làm đúng càng nhiều, bóng của chương càng sáng.",
  mapEmpty:
    "Mỗi chương là một bóng đèn đang chờ bạn đóng công tắc. Làm bài đầu tiên để thắp sáng nhé.",
  mapStart: "Chọn bài đầu tiên",
  mapCircuit: (grade: number) => `Vật lí ${grade}`,
  mapOtherGrade: "Chương lớp khác bạn đã làm",
  mapStates: {
    strong: "Vững",
    growing: "Đang lên",
    weak: "Cần ôn",
    measuring: "Chưa đủ dữ liệu",
    untouched: "Chưa làm bài",
  } satisfies Record<ChapterState, string>,
  mapCount: (n: number, label: string) => `${n} ${label.toLowerCase()}`,
  mapAnswered: (n: number) => `${n} câu`,
  mapMeasuring: (n: number, of: number) => `${n}/${of} câu`,
  mapNext: "Nên học trước",
  mapPractice: (n: number) => `Ôn ${n} câu sai`,
  mapPracticeShort: (n: number) => `Ôn ${n} câu`,
  mapTheory: "Đọc lý thuyết",
  mapTheoryOf: (topic: string) => `Đọc lý thuyết: ${topic}`,
  mapLab: "Thí nghiệm",
  mapLabOf: (chapter: string) => `Thí nghiệm của chương ${chapter}`,
  mapPracticeOf: (n: number, chapter: string) =>
    `Ôn ${n} câu sai của chương ${chapter}`,
  mapSwitchNote: (n: number) =>
    `Công tắc đóng lại khi bạn đã làm đủ ${n} câu khác nhau trong chương.`,
  mapHidden: (n: number) =>
    `${n} bài chưa công bố đáp án nên chưa được tính vào đây.`,
  historyTitle: "Lịch sử làm bài",
  historyEmptyTitle: "Bạn chưa làm bài nào",
  historyEmptyBody: "Các bài đã nộp sẽ hiện ở đây kèm điểm và thay đổi rating.",
  findLesson: "Chọn bài",
  score: "Điểm",
  ratingChange: "Rating",
  loadMore: "Xem thêm",
  loading: "Đang tải hồ sơ",
  errorTitle: "Không tải được hồ sơ",
  errorBody: "Vui lòng thử lại sau ít phút.",
  retry: "Thử lại",
} as const;
