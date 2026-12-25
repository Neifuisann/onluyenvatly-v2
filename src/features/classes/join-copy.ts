/** `/join/<code>`; apart so its button does not load the teachers' copy. */
export const joinCopy = {
  title: "Vào lớp học",
  lead: (teacher: string) => `${teacher} mời bạn vào lớp:`,
  lessonNote:
    "Khi giáo viên duyệt, mở lại liên kết này để vào thẳng bài giáo viên đã gửi.",
  join: "Xin vào lớp",
  joining: "Đang gửi…",
  pendingTitle: "Đã gửi yêu cầu vào lớp",
  pendingBody:
    "Giáo viên cần duyệt trước khi bạn vào lớp. Khi được duyệt, lớp sẽ hiện ở mục Lớp học của bạn.",
  toClasses: "Xem lớp của tôi",
  notFoundTitle: "Liên kết mời không còn dùng được",
  notFoundBody:
    "Lớp này không tồn tại, đã lưu trữ hoặc giáo viên đã đổi liên kết. Bạn xin giáo viên liên kết mới nhé.",
  staff:
    "Tài khoản giáo viên không vào lớp bằng liên kết mời. Đăng nhập bằng tài khoản học sinh để vào lớp.",
  staffTitle: "Đây là liên kết dành cho học sinh",
  toHome: "Về trang của tôi",
} as const;
