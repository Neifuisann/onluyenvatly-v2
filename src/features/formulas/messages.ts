/** "Thẻ công thức": the sheets, the search and the cards to learn from. */
export const formulasCopy = {
  title: "Thẻ công thức",
  lead: (n: number) =>
    `${n} công thức Vật lý 10, 11 và 12, kèm ý nghĩa, đơn vị SI và điều kiện áp dụng. Tra nhanh, in ra giấy hoặc lật thẻ để nhớ lâu.`,
  grade: (g: number) => `Lớp ${g}`,
  sheetTitle: (g: number) => `Công thức Vật lý ${g}`,
  sheetLead: (n: number, chapters: number) =>
    `${n} công thức trong ${chapters} chương, theo thứ tự chương trình 2018.`,
  sheetDescription: (g: number) =>
    `Bảng công thức Vật lý ${g}: tên, công thức, ý nghĩa và đơn vị SI của từng đại lượng, điều kiện áp dụng. In được trên giấy A4.`,
  gradeNav: "Chọn lớp",
  chapterNav: "Các chương",
  count: (n: number) => `${n} công thức`,
  openSheet: "Xem bảng",
  learn: "Học bằng thẻ",
  learnGrade: (g: number) => `Học thẻ lớp ${g}`,
  sheetOf: (g: number) => `Xem bảng công thức lớp ${g}`,
  learnChapter: "Học chương này",
  learnChapterOf: (chapter: string) => `Học thẻ chương ${chapter}`,
  print: "In bảng A4",
  symbols: "Các đại lượng",
  condition: "Điều kiện",
  theory: "Lý thuyết:",
  allGrades: "Thẻ công thức",
  backToTheory: "Lý thuyết",

  searchLabel: "Tìm công thức",
  searchPlaceholder: "Ví dụ: dong nang, F = ma…",
  searchResults: (n: number, q: string) =>
    n
      ? `${n} công thức khớp với “${q}”`
      : `Không có công thức nào khớp với “${q}”`,
  searchMore: (n: number) => `Còn ${n} công thức nữa, hãy gõ thêm để lọc.`,
  searchEmptyHint: "Thử từ ngắn hơn, có thể gõ không dấu.",
  searchAll: "Tìm trong cả ba lớp",

  progressTitle: "Tiến độ của bạn",
  learned: (s: { total: number; fresh: number; known: number }) =>
    `Đã học ${s.total - s.fresh}/${s.total}, thuộc ${s.known}`,
  dueToday: (n: number) => `${n} thẻ cần ôn hôm nay`,
  fresh: (n: number) => `${n} thẻ chưa học`,
  comeBack: (days: number) =>
    days === 1 ? "Ngày mai có thẻ cần ôn" : `${days} ngày nữa có thẻ cần ôn`,
  howItWorks:
    "Thẻ bạn nhớ sẽ quay lại sau 1, 3, 7, 16 rồi 35 ngày. Thẻ chưa nhớ quay lại ngay trong lượt học. Tiến độ chỉ lưu trên máy này.",

  theoryLinkTitle: "Thẻ công thức",
  theoryLinkBody: "Tra nhanh, in A4 và lật thẻ để nhớ",
  ofTopic: "Công thức của bài này",
} as const;

/** The deck, loaded only when someone starts to learn. */
export const deckCopy = {
  close: "Đóng",
  progress: (done: number, total: number) => `Đã nhớ ${done}/${total} thẻ`,
  front: (name: string) => `Mặt trước: ${name}`,
  back: (name: string) => `Mặt sau: ${name}`,
  recall: "Nhớ lại công thức, đơn vị và điều kiện rồi lật thẻ.",
  flip: "Lật thẻ",
  flipBack: "Lật lại",
  forgot: "Chưa nhớ",
  knew: "Nhớ rồi",
  keys: "Phím cách: lật thẻ · ←: chưa nhớ · →: nhớ rồi",
  swipe: "Chạm để lật, vuốt phải nếu nhớ rồi, vuốt trái nếu chưa nhớ.",
  practice: "Ôn thêm",
  doneTitle: "Xong lượt này!",
  doneAll: (n: number) => `Bạn nhớ cả ${n} thẻ ngay lần đầu.`,
  doneSome: (first: number, n: number) =>
    `${first}/${n} thẻ nhớ ngay lần đầu. Các thẻ còn lại sẽ quay lại vào ngày mai.`,
  again: "Học tiếp",
  practiceAgain: "Ôn thêm lượt nữa",
  notSaved: "Trình duyệt không cho lưu, nên tiến độ sẽ mất khi bạn đóng trang.",
} as const;
