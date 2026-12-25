/** Theory pages (S8-02): `/ly-thuyet`, its topic pages and the MDX labels. */
export const materialsCopy = {
  grade: (g: number) => `Lớp ${g}`,
  externalHint: "(trang ngoài)",
  table: "Bảng",
  callout: {
    definition: "Định nghĩa",
    example: "Ví dụ",
    note: "Ghi chú",
    warning: "Lưu ý",
    practice: "Bài tập",
    solution: "Lời giải",
    related: "Bài liên quan",
    formula: "Công thức",
  },
  indexTitle: "Lý thuyết Vật lý",
  indexLead:
    "Tóm tắt lý thuyết, công thức và ví dụ có lời giải cho chương trình Vật lý 10, 11 và 12. Đọc tự do, không cần tài khoản.",
  gradeNav: "Chọn lớp",
  topicCount: (n: number) => `${n} bài`,
  gradeCount: (chapters: number, topics: number) =>
    `${chapters} chương · ${topics} bài`,
  /** What the grade's map is a drawing of. */
  mapCaption: {
    10: "Quỹ đạo vật ném xiên: hai chương cạnh nhau cách nhau cùng một khoảng thời gian.",
    11: "Sóng hình sin: hai chương cạnh nhau cách nửa bước sóng nên dao động ngược pha.",
    12: "Đường phân rã: qua mỗi chương là một chu kì bán rã, lượng còn lại giảm một nửa.",
  },
  mapNav: (g: number) => `Các chương lớp ${g}`,
  labLegend: "Bài có thí nghiệm để tự làm",
  contents: "Mục lục",
  position: (i: number, n: number, chapter: string) =>
    `${chapter} · Bài ${i}/${n}`,
  chapterLinks: "Tài liệu tham khảo",
  searchLabel: "Tìm bài lý thuyết",
  searchPlaceholder: "Ví dụ: con lắc đơn, dao dong…",
  searchResults: (n: number, q: string) =>
    n ? `${n} bài khớp với “${q}”` : `Không có bài nào khớp với “${q}”`,
  searchEmptyHint: "Thử từ khóa ngắn hơn, có thể gõ không dấu.",
  breadcrumb: "Vị trí trang",
  subtopics: "Trong bài này",
  previous: "Bài trước",
  next: "Bài tiếp theo",
  pager: "Bài trong chương",
  backToIndex: "Tất cả bài lý thuyết",
  practiceTitle: "Luyện đề sau khi đọc",
  practiceBody:
    "Làm bài tập theo chương để nhớ lâu hơn và biết mình còn sai ở đâu.",
  practiceCta: "Luyện đề",
  studyTitle: "Lý thuyết của bài này",
} as const;
