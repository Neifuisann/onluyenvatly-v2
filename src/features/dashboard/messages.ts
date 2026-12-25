/** Vietnamese copy for the student dashboard (07 §5.1, B-07). */
export const dashboardCopy = {
  continueLabel: "Đang làm dở",
  questions: "câu",
  timeLeft: (clock: string) => `còn ${clock}`,
  timeUp: "đã hết giờ, mở để nộp bài",
  noLimit: "không giới hạn thời gian",
  continue: "Tiếp tục làm bài",
  ratingHeading: "Rating của bạn",
  lastChange: "Lần gần nhất",
  recentCaption: (n: number) => `${n} lần gần nhất`,
  noRating: "Bạn chưa có rating. Làm một bài kiểm tra tính rating để bắt đầu.",
  mistakes: (n: number) => `${n} câu sai`,
  mistakesSub: "cần ôn",
  noMistakes: "Không có câu sai",
  noMistakesSub: "Chưa có gì cần ôn",
  rank: (n: number) => `Hạng #${n}`,
  rankSub: (className: string | null) => className ?? "chưa vào lớp",
  notRanked: "Chưa xếp hạng",
  recommended: "Gợi ý cho bạn",
  nextLesson: "Bài tiếp theo",
  firstLesson: "Bài đầu tiên",
  openLesson: "Vào bài",
  leadContinue: "Bạn còn một bài đang làm dở. Làm tiếp nhé!",
  leadMistakes: (n: number) => `Có ${n} câu đang chờ bạn ôn lại.`,
  leadDefault: "Hôm nay mình luyện bài nào nhỉ?",
  leadWelcome: "Chào mừng bạn đến với Ôn Luyện Vật Lý!",
  leadFirstLesson: "Chào mừng bạn! Mình bắt đầu với bài này nhé.",
  seeAll: "Xem các lớp",
  seeClasses: "Xem lớp học",
  noClassTitle: "Bạn chưa ở lớp nào",
  noClassBody:
    "Gửi số điện thoại bạn dùng để đăng nhập cho giáo viên để được thêm vào lớp. Bài của lớp sẽ hiện ở đây.",
  allDoneTitle: "Bạn đã làm hết bài được gợi ý",
  allDoneBody: "Xem lại các bài đã làm hoặc chọn bài ở lớp khác.",
  noLessonsTitle: "Chưa có bài tập nào",
  noLessonsBody: "Giáo viên sẽ sớm đăng bài tập. Bạn quay lại sau nhé.",
  // First visit
  stepsTitle: "Bắt đầu trong ba bước",
  steps: (className: string | null) =>
    [
      className === null
        ? {
            title: "Vào lớp của bạn",
            body: "Gửi số điện thoại bạn dùng để đăng nhập cho giáo viên, hoặc mở link mời của lớp.",
          }
        : { title: "Vào lớp của bạn", body: `Bạn đang ở ${className}.` },
      {
        title: "Làm bài đầu tiên",
        body: "Bài làm tự lưu, nộp xong có điểm ngay.",
      },
      {
        title: "Ôn lại câu sai",
        body: "Câu làm chưa đúng được gom sẵn ở mục Ôn tập.",
      },
    ] as const,
  stepDone: "đã xong",
  whileWaitingTitle: "Trong lúc chờ vào lớp",
  whileWaitingBody:
    "Lý thuyết và thí nghiệm mở sẵn, không cần chờ giáo viên thêm vào lớp.",
  readTheory: "Đọc lý thuyết",
  openLabs: "Vào phòng thí nghiệm",
  // The way to the knowledge map
  mapTitle: "Bản đồ kiến thức",
  mapCoverage: (done: number, total: number) => `${done}/${total} chương`,
  mapSub: (grade: number) => `Vật lí ${grade} đã có bài làm`,
  mapNone: "Thắp sáng chương đầu tiên",
  mapNoneSub: (total: number, grade: number) =>
    `${total} chương Vật lí ${grade} đang chờ bạn`,
  loading: "Đang tải trang chủ",
  errorTitle: "Không tải được trang chủ",
  errorBody: "Vui lòng thử lại sau ít phút.",
  retry: "Thử lại",
} as const;
