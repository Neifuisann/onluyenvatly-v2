export const collisionCopy = {
  title: "Va chạm",
  lead: "Hai xe trên đệm khí. Đổi khối lượng, vận tốc và độ đàn hồi: tổng động lượng có bao giờ thay đổi không?",
  m1: "Khối lượng xe 1",
  v1: "Vận tốc xe 1",
  m2: "Khối lượng xe 2",
  v2: "Vận tốc xe 2",
  e: "Độ đàn hồi (0: dính nhau, 1: đàn hồi)",
  before: "Động lượng trước",
  after: "Động lượng sau",
  speeds: "Vận tốc sau (xe 1; xe 2)",
  lost: "Động năng mất đi",
  total: "Tổng động lượng",
  never: "Hai xe không gặp nhau: xe 1 phải nhanh hơn xe 2.",
  missions: [
    "Làm xe 1 dừng hẳn sau va chạm.",
    "Làm cả hai xe đứng yên sau va chạm.",
  ],
} as const;
