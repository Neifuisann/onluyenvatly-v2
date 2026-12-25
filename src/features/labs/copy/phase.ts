export const phaseCopy = {
  title: "Sự chuyển thể của nước",
  lead: "Đun nước đá từ −20 °C tới khi bay hơi hết. Vì sao có hai đoạn nhiệt độ đứng yên dù bếp vẫn cháy?",
  m: "Khối lượng nước đá m",
  power: "Công suất bếp P",
  melted: "Tan hết sau",
  boiling: "Bắt đầu sôi sau",
  gone: "Bay hơi hết sau",
  heat: "Tổng nhiệt lượng",
  solid: "Nước đá",
  melting: "Đang tan",
  liquid: "Nước",
  boilingNow: "Đang sôi",
  vapour: "Hơi nước",
  time: (s: number) =>
    `${Math.floor(Math.round(s) / 60)} phút ${Math.round(s) % 60} s`,
  missions: [
    "Làm nước đá tan hết sau đúng 3 phút (lệch không quá 5 s).",
    "Làm 1 kg nước đá bay hơi hết trong chưa tới 20 phút.",
  ],
} as const;
