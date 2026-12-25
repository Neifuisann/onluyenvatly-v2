const arranged = (verb: string, questions: number, answered: number) => [
  `Đã ${verb} ${questions} câu`,
  answered === questions
    ? "câu nào cũng có đáp án"
    : `${questions - answered} câu chưa có đáp án`,
];

/**
 * Toolbars and commands of the full-screen editor (07 §5.6). Kept out of
 * `../../messages.ts`, which student pages import, so they don't ship it
 * (08 §1 JS budget).
 */
export const workspaceCopy = {
  previewTools: "Công cụ xem trước",
  editorTools: "Công cụ soạn thảo",
  goToLabel: "Đi tới câu",
  goTo: "Đến",
  goToMissing: (n: number) => `Bài chưa có câu ${n}.`,
  zoomOut: "Thu nhỏ",
  zoomIn: "Phóng to",
  zoomLevel: (n: number) => `Cỡ hiển thị ${n}%`,
  showExplanations: "Hiện lời giải",
  expandPreview: "Mở rộng khung xem trước",
  expandEditor: "Mở rộng khung soạn thảo",
  restoreSplit: "Hiện cả hai khung",
  splitLabel: "Kéo để đổi độ rộng hai khung",
  undo: "Hoàn tác (Ctrl+Z)",
  redo: "Làm lại (Ctrl+Y)",
  formula: "Công thức",
  formulaInline: "Công thức trong dòng  $…$",
  formulaDisplay: "Công thức riêng dòng  $$…$$",
  symbolsTitle: "Ký hiệu thường dùng",
  symbols: {
    frac: "Phân số",
    sqrt: "Căn bậc hai",
    pow: "Lũy thừa",
    sub: "Chỉ số dưới",
    vec: "Vectơ",
    delta: "Delta",
    omega: "Omega",
    lambda: "Lambda",
    pi: "Pi",
    degree: "Độ",
    times: "Nhân",
    approx: "Xấp xỉ",
  },
  addQuestion: "Thêm câu",
  addQuestionAs: (type: string) => `Thêm câu ${type.toLowerCase()} mẫu`,
  addedQuestion: (n: number) =>
    `Đã thêm câu ${n} mẫu, sửa nội dung cho phù hợp.`,
  more: "Thêm thao tác",
  renumber: "Sửa số thứ tự câu",
  renumbered: (n: number) =>
    n ? `Đã sửa số thứ tự ${n} câu.` : "Số thứ tự câu đã đúng.",
  tidy: "Sắp xếp đề dán từ Word",
  tidied: (questions: number, answered: number, pictures: number) =>
    `${[
      ...arranged("sắp xếp", questions, answered),
      pictures && `${pictures} hình không dán được (chỗ ghi [Hình])`,
    ]
      .filter(Boolean)
      .join(", ")}. Bấm “Hoàn tác” để lấy lại bản gốc.`,
  openWord: "File Word",
  openWordHint:
    "Đọc đề từ file .docx, kể cả hình và công thức. Hoặc kéo thả file vào trình soạn thảo.",
  wordReading: "Đang đọc file Word…",
  wordUnreadable:
    "Không đọc được file này. File phải có đuôi .docx (mở file .doc bằng Word rồi lưu lại) và dưới 30 MB.",
  wordEmpty: "Không thấy câu hỏi nào trong file (cần có “Câu 1”, “Câu 2”…).",
  wordOpened: (
    questions: number,
    answered: number,
    lost: { pictures: number; formulas: number },
  ) =>
    `${[
      ...arranged("đọc", questions, answered),
      lost.pictures && `${lost.pictures} hình cần chèn lại (chỗ ghi [Hình])`,
      lost.formulas &&
        `${lost.formulas} công thức MathType cần gõ lại (chỗ ghi [Công thức])`,
    ]
      .filter(Boolean)
      .join(", ")}.`,
  tidyUnchanged: "Không có gì cần sắp xếp.",
  reformat: "Định dạng lại toàn bộ",
  reformatBlocked: "Sửa hết lỗi và cảnh báo trước khi định dạng lại.",
  reformatted: "Đã định dạng lại nội dung. Nhấn Ctrl+Z để hoàn tác.",
  reformatUnchanged: "Nội dung đã đúng định dạng.",
  guide: "Hướng dẫn định dạng",
  guideClose: "Đóng",
  guideRows: [
    ["Câu 1: Nội dung", "Bắt đầu một câu hỏi (số thứ tự tùy ý)."],
    ["A. … *B. …", "Trắc nghiệm A–F, dấu * trước đáp án đúng."],
    ["*a) … b) …", "Đúng/Sai a–h, dấu * trước mệnh đề đúng."],
    ["Answer: 0,63 ± 0,01", "Trả lời ngắn, có thể kèm sai số."],
    ["[0.5 pts]", "Điểm của câu (mặc định 1 điểm)."],
    [
      "Gợi ý: …",
      "Gợi ý cho học sinh mở khi đang làm, nếu bật “Cho xem gợi ý” ở phần cài đặt.",
    ],
    [
      "Giải thích: …",
      "Lời giải, hiện sau khi nộp bài. “Hướng dẫn giải:” hay “Lời giải:” cũng được.",
    ],
    [
      "[Video 1:23]",
      "Bài học qua video: hỏi câu này khi video chạy tới 1:23. Không có thì hỏi cuối video.",
    ],
    ["$v = s/t$", "Công thức LaTeX; $$…$$ để riêng một dòng."],
    ["![](media:…)", "Ảnh: dán, kéo thả hoặc bấm “Chèn ảnh”."],
    ["\\A. …", "Dấu \\ ở đầu dòng: giữ nguyên là chữ thường."],
  ],
  cursorAt: (line: number, col: number) => `Dòng ${line}, cột ${col}`,
  markHint: "Bấm chữ cái để đổi đáp án đúng.",
  markOption: (letter: string) => `Chọn ${letter} là đáp án đúng`,
  unmarkOption: (letter: string) => `Bỏ chọn ${letter} là đáp án đúng`,
  toggleStatement: (letter: string, now: string) =>
    `Mệnh đề ${letter}: ${now}. Bấm để đổi`,
  issuesShow: "Hiện danh sách lỗi",
  issuesHide: "Ẩn danh sách lỗi",
} as const;
