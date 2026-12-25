import type { QuestionType } from "../lessons/schema.ts";

const ROMAN = ["I", "II", "III"] as const;

/** Words printed on the papers (B-16). */
export const paperCopy = {
  schoolBlank: "TRƯỜNG THPT ………………………",
  subject: (name: string) => `Môn: ${name}`,
  minutes: (n: number) =>
    `Thời gian làm bài: ${n} phút (không kể thời gian phát đề)`,
  candidate: "Họ và tên: ……………………………………… Lớp: ……………",
  code: (code: string) => `Mã đề ${code}`,
  page: "Trang",
  question: (n: number) => `Câu ${n}. `,
  partNumber: (index: number) => `PHẦN ${ROMAN[index] ?? index + 1}.`,
  /** Title and instruction, in the words of the national exam. */
  part: (type: QuestionType, count: number): [string, string] => {
    const range =
      count === 1
        ? "Thí sinh trả lời câu 1."
        : `Thí sinh trả lời từ câu 1 đến câu ${count}.`;
    switch (type) {
      case "mcq":
        return [
          "Câu trắc nghiệm nhiều phương án lựa chọn.",
          `${range} Mỗi câu hỏi thí sinh chỉ chọn một phương án.`,
        ];
      case "tf":
        return [
          "Câu trắc nghiệm đúng sai.",
          `${range} Trong mỗi ý ở mỗi câu, thí sinh chọn đúng hoặc sai.`,
        ];
      case "short":
        return ["Câu trắc nghiệm trả lời ngắn.", range];
    }
  },
  end: "———— HẾT ————",
  solution: "Hướng dẫn giải:",
  noSolution: "Câu này chưa có hướng dẫn giải.",
  answerIs: (answer: string) => `Đáp án: ${answer}`,
  statementTrue: "(Đúng)",
  statementFalse: "(Sai)",
  solutionsTitle: (title: string) => `Hướng dẫn giải – ${title}`,
  answersTitle: "BẢNG ĐÁP ÁN",
  numberColumn: "Câu",
  tfLegend:
    "Câu đúng sai: viết lần lượt đáp án các ý a, b, c, d (Đ = đúng, S = sai).",
  missingImage: (name: string) => `[Hình: ${name}]`,
} as const;

/** The mixer's screens. */
export const mixerCopy = {
  metaTitle: "Trộn đề",
  title: (lesson: string) => `Trộn đề: ${lesson}`,
  lead: "Một đề gốc ra nhiều mã đề và bảng đáp án. File Word tải về vẫn sửa được công thức.",
  back: "Chọn bài khác",
  // The picker.
  pickTitle: "Trộn đề",
  pickLead:
    "Chọn đề gốc hoặc ngân hàng câu hỏi. Hệ thống trộn thành nhiều mã đề, xuất file Word và bảng đáp án.",
  search: "Tìm bài",
  searchPlaceholder: "Tên bài…",
  noMatch: "Không có bài nào khớp.",
  showAll: (n: number) => `Xem cả ${n} bài`,
  pickLabel: "Bài có thể trộn",
  counts: (mcq: number, tf: number, short: number) =>
    [
      mcq && `${mcq} trắc nghiệm`,
      tf && `${tf} đúng/sai`,
      short && `${short} trả lời ngắn`,
    ]
      .filter(Boolean)
      .join(" · "),
  questions: (n: number) => `${n} câu`,
  emptyTitle: "Chưa có bài nào để trộn",
  emptyBody: "Tạo một bài có câu hỏi trước, rồi quay lại đây để trộn đề.",
  createLesson: "Tạo bài mới",
  noQuestionsTitle: "Bài này chưa có câu hỏi",
  noQuestionsBody: "Soạn câu hỏi cho bài rồi quay lại trộn đề.",
  openEditor: "Mở trình soạn",
  errorTitle: "Không mở được trang trộn đề",
  loading: "Đang tải đề gốc",
  link: "Trộn đề",
  linkFor: (title: string) => `Trộn đề: ${title}`,
  // Settings.
  settings: "Cách trộn",
  mode: "Kiểu trộn",
  modes: {
    shuffle: { title: "Đảo đề gốc", body: "Mã nào cũng đủ câu, khác thứ tự." },
    draw: {
      title: "Rút theo phần",
      body: "Chia câu thành các phần, mỗi phần rút vài câu.",
    },
  },
  count: "Số mã đề",
  less: "Bớt một mã đề",
  more: "Thêm một mã đề",
  firstCode: "Mã đề đầu tiên",
  codeRange: (first: string, last: string) =>
    first === last ? `Mã ${first}` : `Mã ${first} đến ${last}`,
  codeInvalid: "Mã đề gồm 1–6 chữ số.",
  shuffleQuestions: "Đảo thứ tự câu",
  shuffleQuestionsHint: "Trong từng phần I, II, III.",
  shuffleOptions: "Đảo phương án A, B, C, D",
  shuffleOptionsHint: "Đáp án và lời giải đổi theo.",
  shuffleStatements: "Đảo ý a, b, c, d",
  shuffleStatementsHint: "Chỉ câu đúng/sai.",
  header: "Đầu đề thi",
  school: "Trường",
  schoolPlaceholder: "TRƯỜNG THPT …",
  examTitle: "Tên bài kiểm tra",
  subject: "Môn",
  minutes: "Thời gian (phút)",
  kept: {
    title: "Đã tự giữ đúng nghĩa",
    linked: (list: string) =>
      `Câu ${list} dùng chung dữ kiện hoặc nhắc tới câu trước nên luôn đi liền.`,
    pinned: (list: string) =>
      `Câu ${list} có phương án nhắc tới phương án khác nên giữ thứ tự.`,
    last: (list: string) =>
      `Câu ${list} có phương án kiểu “Tất cả đều đúng” nên phương án đó luôn ở cuối.`,
    statements: (list: string) =>
      `Câu ${list} có lời giải nhắc tới từng ý nên giữ thứ tự các ý.`,
  },
  // Sections.
  sections: "Chia phần",
  sectionsLead:
    "Bấm vào khe giữa hai câu để cắt hoặc nối phần. Mỗi đề rút đủ số câu ở từng phần.",
  splitInto: "Chia đều thành",
  splitUnit: "phần",
  split: "Chia",
  section: (n: number) => `Phần ${n}`,
  range: (from: number, to: number) =>
    from === to ? `câu ${from}` : `câu ${from}–${to}`,
  end: (n: number) => `Câu cuối của phần ${n}`,
  to: "đến câu",
  take: (n: number) => `Số câu rút từ phần ${n}`,
  takeShort: "rút",
  of: (n: number) => `/ ${n} câu`,
  cutHere: (n: number) => `Cắt phần trước câu ${n}`,
  joinHere: (n: number) => `Nối hai phần tại câu ${n}`,
  perExam: (n: number) => `Mỗi đề ${n} câu`,
  reuse: (min: number, max: number) =>
    min === max
      ? `Mỗi câu xuất hiện trong ${min} đề`
      : `Mỗi câu xuất hiện trong ${min}–${max} đề`,
  short: (n: number) =>
    `Phần ${n} không rút được đúng số câu này: các câu dùng chung dữ kiện phải đi cùng nhau.`,
  nothing: "Đặt số câu rút lớn hơn 0 ở ít nhất một phần.",
  // Results.
  results: "Các mã đề",
  remix: "Trộn lại",
  map: "Bản đồ trộn",
  mapLead:
    "Mỗi hàng là một mã đề, mỗi ô là số câu trong đề gốc. Rê vào một câu để thấy nó nằm ở đâu trong các mã khác.",
  mapRow: (code: string) => `Mã đề ${code}, thứ tự câu gốc`,
  views: "Xem",
  answers: "Bảng đáp án",
  exam: (code: string) => `Mã ${code}`,
  source: (n: number) => `Câu ${n} đề gốc`,
  paperLabel: (code: string) => `Xem trước đề ${code}`,
  downloadAll: (n: number) => `Tải ${n} đề và đáp án`,
  downloadHint: "File .zip gồm các file Word",
  downloadExam: "Tải đề này",
  downloadSolution: "Tải lời giải",
  downloadAnswers: "Tải bảng đáp án",
  withSolutions: "Kèm hướng dẫn giải",
  withSolutionsHint: (have: number, total: number) =>
    have === total
      ? "Mỗi mã đề có thêm một file lời giải."
      : `${have}/${total} câu đã có hướng dẫn giải.`,
  writeSolutions: "Viết thêm",
  building: "Đang tạo file Word…",
  done: (name: string) => `Đã tải ${name}.`,
  missingImages: (n: number) =>
    `${n} hình không tải được, trong file Word chỉ có tên hình. Kiểm tra mạng rồi tải lại.`,
  rawFormulas: (n: number) =>
    `${n} công thức chưa đổi được sang Word nên in ở dạng mã LaTeX. Tải lại, hoặc sửa các công thức đó trong file.`,
  handedOut: {
    title: (codes: string) => `Mã ${codes} đã khác bản bạn tải`,
    settings: (when: string) =>
      `Bộ đề tải lúc ${when} được trộn theo cách khác. Nếu đã in, đừng chấm bằng bảng đáp án đang hiện ở đây.`,
    lesson: (when: string) =>
      `Câu hỏi trong bài đã thêm, bớt hoặc đổi chỗ sau khi bạn tải bộ đề lúc ${when}. Nếu đã in, hãy chấm bằng bảng đáp án tải khi đó.`,
    back: "Quay lại bộ đã tải",
  },
  failed: "Chưa tạo được file Word. Thử lại, hoặc mở trang bằng Chrome.",
  files: {
    exam: (code: string) => `De-${code}`,
    solution: (code: string) => `Loi-giai-${code}`,
    solutionFolder: "Huong-dan-giai",
    answers: "Bang-dap-an",
  },
  showKeys: "Hiện đáp án",
} as const;
