/**
 * Copy of the landing page's scenes (server-only markup, so it costs no
 * JavaScript). Honest: only what the site does today; samples are labelled.
 */
export const filmCopy = {
  headline: ["Luyện đề Vật lý,", "hiểu tới đâu", "chắc tới đó"],
  scroll: "Cuộn để thời gian trôi",

  format: {
    motion: "Dao động điều hoà",
    title: "Ba dạng câu hỏi, đúng cấu trúc thi mới",
    sample: "Bài làm mẫu",
    mcq: {
      name: "Trắc nghiệm",
      body: "Bốn phương án, chọn một.",
      stem: "Vật rơi tự do từ độ cao 20 m, lấy g = 10 m/s². Thời gian rơi là",
      options: ["1 s", "2 s", "4 s", "20 s"],
      picked: 1,
    },
    tf: {
      name: "Đúng/Sai",
      body: "Bốn ý, xét riêng từng ý.",
      stem: "Nén đẳng nhiệt một lượng khí lí tưởng tới khi thể tích còn một nửa.",
      yes: "Đúng",
      no: "Sai",
      /** What the sample paper answered; the third is its mistake. */
      statements: [
        { text: "Áp suất tăng gấp đôi.", chosen: true, right: true },
        { text: "Nhiệt độ của khí không đổi.", chosen: true, right: true },
        { text: "Mật độ phân tử giảm một nửa.", chosen: true, right: false },
        {
          text: "Động năng trung bình của phân tử tăng.",
          chosen: false,
          right: true,
        },
      ],
    },
    short: {
      name: "Trả lời ngắn",
      body: "Tự tính, tự điền số.",
      stem: "Một chất phóng xạ có chu kì bán rã 8 ngày. Sau 24 ngày, còn lại bao nhiêu phần trăm số hạt nhân ban đầu?",
      answer: "12,5",
      unit: "%",
    },
  },

  marking: {
    title: "Nộp bài, có điểm ngay",
    body: "Câu Đúng/Sai được tính điểm theo số ý đúng, như thang điểm THPT 2025.",
    release: "Đáp án và lời giải mở theo lịch giáo viên công bố.",
    sheet: "Điểm bài làm mẫu",
    score: "1,0",
    outOf: "trên 1,5 điểm",
    share: 1 / 1.5,
    rows: [
      { name: "Câu 1 · Trắc nghiệm", note: "Đúng", points: "0,25", full: true },
      {
        name: "Câu 2 · Đúng/Sai",
        note: "Đúng 3 trong 4 ý",
        points: "0,5",
        full: false,
      },
      {
        name: "Câu 3 · Trả lời ngắn",
        note: "Đúng",
        points: "0,25",
        full: true,
      },
    ],
    ladderLabel: "Điểm câu Đúng/Sai theo số ý đúng",
    ladder: [
      { count: "1 ý", points: "0,1", share: 0.1 },
      { count: "2 ý", points: "0,25", share: 0.25 },
      { count: "3 ý", points: "0,5", share: 0.5 },
      { count: "4 ý", points: "1", share: 1 },
    ],
    reached: 2,
  },

  review: {
    motion: "Dao động tắt dần",
    title: "Để lỗi sai tắt dần",
    body: "Câu làm sai được gom vào mục Ôn tập. Làm đúng hai lần liên tiếp, câu đó được tính là đã ôn xong.",
    marks: ["Làm sai", "Đúng lần 1", "Đúng lần 2"],
  },

  labs: {
    motion: "Cộng hưởng",
    title: "Cuộn để tăng tần số",
    body: "Dây dài 1,2 m, hai đầu cố định, sóng truyền 24 m/s. Chỉ ở những tần số đúng, dây mới rung thành bụng.",
    loops: (n: number) => `${n} bụng`,
    hertz: (n: number) => `${n} Hz`,
    open: "Tự tay làm thí nghiệm này",
    listTitle: (n: number) => `${n} thí nghiệm để nghịch cho hiểu`,
    listBody:
      "Kéo thanh trượt, xem hiện tượng đổi theo và làm thử thách. Mở được trên điện thoại, không cần tài khoản.",
    all: "Vào phòng thí nghiệm",
  },

  theory: {
    title: "trang lý thuyết, đi theo chương trình 2018",
    body: "Mở ra đọc ngay, không cần tài khoản.",
    grade: (g: number) => `Lớp ${g}`,
    pages: (n: number) => `${n} trang`,
    all: "Mở trang lý thuyết",
    cardsTitle: (n: number) => `${n} thẻ công thức`,
    cardsBody:
      "Lật thẻ để tự nhớ. Thẻ chưa thuộc quay lại sớm, thẻ đã thuộc quay lại sau. In được bảng A4 cho từng lớp.",
    cardsLink: "Học bằng thẻ",
  },

  race: {
    title: "Cả lớp chung một đường đua",
    body: "Giáo viên mở phòng, bạn nhập mã 6 số rồi chọn tay đua. Đúng thì tiến lên; đúng mà nhanh thì tiến xa hơn.",
    label: "Đường đua minh hoạ",
    points: (n: number) => `${n.toLocaleString("vi-VN")} điểm`,
  },

  how: { motion: "Về vị trí cân bằng" },

  closing: "Đến lượt bạn",
} as const;
