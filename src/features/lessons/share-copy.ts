/** Public share page `/share/lessons/[id]` and its preview image (S8-03). */
export const shareCopy = {
  eyebrow: "Đề luyện tập Vật lý",
  facts: "Thông tin bài",
  questions: "Số câu",
  duration: "Thời gian",
  noLimit: "Không giới hạn",
  previewTitle: (n: number) =>
    n > 1 ? `Xem trước ${n} câu đầu` : "Xem trước đề bài",
  previewLead: "Đáp án và lời giải chỉ hiện sau khi nộp bài.",
  noPreview:
    "Bài này không có câu xem trước: đề thi và bài theo lịch chỉ mở khi bắt đầu làm.",
  question: (n: number) => `Câu ${n}`,
  shortHint: "Học sinh tự điền đáp số.",
  ctaTitle: "Làm trọn bài này",
  ctaBody:
    "Đăng nhập để làm bài, được chấm điểm ngay khi nộp và ôn lại câu sai.",
  ctaBodySignedIn: "Làm bài ngay, được chấm điểm khi nộp và ôn lại câu sai.",
  ctaStart: "Làm bài",
  ctaRegister: "Tạo tài khoản",
  imageAlt: (title: string) => `Đề Vật lý: ${title}`,
  imageQuestions: (n: number) => `${n} câu`,
  shareButton: "Chia sẻ",
  copied: "Đã sao chép liên kết chia sẻ.",
  copyFailed: "Không sao chép được, bạn tự sao chép liên kết này:",
} as const;
