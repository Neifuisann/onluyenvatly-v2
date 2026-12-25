/** The words around every experiment; loaded with the stage. */
export const stageCopy = {
  play: "Chạy",
  pause: "Dừng",
  restart: "Làm lại",
  reset: "Về ban đầu",
  controls: "Điều chỉnh",
  facts: "Kết quả đo",
  mission: (n: number, of: number) => `Thử thách ${n}/${of}`,
  missionDone: "Chính xác!",
  missionNext: "Thử thách tiếp theo",
  grabHint: "Mẹo:",
  allDone: "Bạn đã hoàn thành mọi thử thách của thí nghiệm này.",
} as const;
