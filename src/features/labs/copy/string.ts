export const stringCopy = {
  title: "Sóng dừng trên dây",
  lead: "Dây dài 1,2 m, hai đầu cố định. Tăng dần tần số và tìm những giá trị làm dây rung mạnh.",
  f: "Tần số f",
  v: "Tốc độ truyền sóng v",
  wavelength: "Bước sóng λ = v/f",
  ratio: "Số nửa bước sóng trên dây",
  state: "Trạng thái",
  on: (n: number) => `Sóng dừng, ${n} bụng`,
  off: "Chưa có sóng dừng",
  node: "nút",
  antinode: "bụng",
  missions: ["Tạo sóng dừng có đúng 3 bụng.", "Tạo sóng dừng có 5 bụng."],
} as const;
