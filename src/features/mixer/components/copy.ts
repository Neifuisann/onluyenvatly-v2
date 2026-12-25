/** Words of the shuffle map, the download finish and the picker's intro. */
export const mapCopy = {
  lead: "Mỗi hàng là một mã đề. Rê hoặc kéo trên hàng “Đề gốc” để theo một câu qua mọi mã.",
  original: "Đề gốc",
  position: "Câu",
  face: "Ô hiện",
  faces: { source: "Câu gốc", answer: "Đáp án" },
  trace: "Theo dõi một câu của đề gốc",
  tracing: (n: number) => `Câu ${n} đề gốc`,
  place: (code: string, number: number, answer: string) =>
    `${code}: câu ${number} (${answer})`,
  unused: "chưa mã nào rút câu này",
  more: (n: number) => `và ${n} mã nữa`,
} as const;

export const finishCopy = {
  contents: (exams: number, solutions: boolean) =>
    `${exams} đề, ${solutions ? `${exams} lời giải, ` : ""}1 bảng đáp án.`,
  answersShort: "Đáp án",
} as const;

export const introCopy = {
  steps: [
    { title: "Chọn đề gốc", body: "Một bài có sẵn hoặc cả ngân hàng câu hỏi." },
    {
      title: "Trộn",
      body: "Đảo câu, đảo phương án, hoặc rút vài câu từ mỗi phần.",
    },
    { title: "Tải file Word", body: "Các mã đề và một bảng đáp án chung." },
  ],
} as const;
