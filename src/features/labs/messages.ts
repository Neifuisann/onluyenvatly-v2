/** The frame around an experiment; it is on the page before the lab loads. */
export const labFrameCopy = {
  eyebrow: "Thí nghiệm tương tác",
  loading: "Đang chuẩn bị thí nghiệm…",
  failed: "Không mở được thí nghiệm. Kiểm tra mạng rồi tải lại trang nhé.",
  badge: "Có thí nghiệm",
  grade: (g: number) => `Lớp ${g}`,
  indexTitle: "Phòng thí nghiệm",
  indexLead:
    "Kéo thanh trượt, xem hiện tượng thay đổi và làm thử thách. Mở được trên điện thoại, không cần tài khoản.",
  heroCaption:
    "15 con lắc dài ngắn khác nhau, thả cùng lúc từ cùng một góc. Cứ sau 40 s chúng lại thẳng hàng.",
  pauseMotion: "Dừng chuyển động",
  labTitle: (name: string) => `Thí nghiệm: ${name}`,
  back: "Phòng thí nghiệm",
  theory: "Đọc lý thuyết",
  others: "Thí nghiệm khác",
  dashboardTitle: "Phòng thí nghiệm",
  seeAll: "Xem tất cả",
} as const;
