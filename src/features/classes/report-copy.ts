/**
 * Vietnamese copy of the class report, its slips and "Cần chú ý" (B-04).
 * Apart from `messages.ts`, which client components download.
 */
import { formatDateOnly } from "../../lib/dates";
import { formatScore } from "../../lib/format";
import type { AttentionReason } from "./domain/attention";
import type { ClassReportData, ReportParams } from "./domain/report";

export const reportCopy = {
  metaTitle: "Báo cáo lớp",
  open: "Báo cáo lớp",
  loading: "Đang tải báo cáo lớp",
  title: (name: string) => `Báo cáo: ${name}`,
  back: "Về lớp",
  print: "In báo cáo",
  slips: "Phiếu kết quả",

  students: (n: number) => `${n} học sinh`,
  newest: (n: number, total: number) =>
    n < total ? `${n} bài mới nhất trong ${total} bài đã giao` : `${n} bài`,
  between: (from: string | null, to: string | null) =>
    from && to
      ? `giao từ ${from} đến ${to}`
      : from
        ? `giao từ ${from}`
        : `giao đến ${to}`,

  rangeLabel: "Số bài",
  ranges: { "10": "10 bài mới", "20": "20 bài mới", all: "Tất cả" },
  dates: "Theo ngày giao",
  from: "Từ ngày",
  to: "Đến ngày",
  apply: "Xem",
  scoreLabel: "Điểm tính theo",
  scores: { latest: "Lần cuối", best: "Cao nhất" },
  scoreNote: {
    latest: "Điểm lần nộp cuối của mỗi bài",
    best: "Điểm cao nhất của mỗi bài",
  },
  sortLabel: "Sắp xếp học sinh",
  sorts: {
    name: "Theo tên",
    average: "Điểm thấp",
    missing: "Thiếu bài",
  },

  summaryLabel: "Tóm tắt",
  classAverage: "Điểm trung bình lớp",
  submitRate: "Tỉ lệ nộp bài",
  complete: "Nộp đủ bài",
  completeOf: (n: number, all: number) => `${n}/${all} em`,
  missingTotal: "Lượt chưa nộp",

  legendLabel: "Chú thích",
  bands: { high: "Từ 8", mid: "Từ 5 đến dưới 8", low: "Dưới 5" },
  missing: "Chưa nộp",
  done: "Đã nộp, bài không tính điểm",
  upcoming: "Chưa đến giờ làm",
  averageNote: "Điểm trung bình chỉ tính các bài đã nộp.",

  tableLabel: "Điểm của từng học sinh theo bài",
  student: "Học sinh",
  average: "TB",
  averageFull: "Điểm trung bình",
  missingShort: "Thiếu",
  missingFull: "Số bài chưa nộp",
  lessonAverage: "Trung bình bài",
  lessonMissing: "Số em chưa nộp",
  lessonLink: (title: string) => `${title}: xem kết quả bài`,
  slipLink: (name: string) => `Phiếu kết quả của ${name}`,
  cellLink: (lesson: string, tries: number) =>
    tries > 1 ? `${lesson} · ${tries} lần nộp` : lesson,

  cardMissing: (n: number) => (n ? `Thiếu ${n} bài` : "Đã nộp đủ"),
  lessonsHeading: "Từng bài",
  lessonLine: (submitted: number, all: number) => `${submitted}/${all} em nộp`,

  capped: (n: number) =>
    `Chỉ hiện ${n} bài mới nhất. Chọn khoảng ngày để xem các bài trước đó.`,
  studentsCapped: (n: number) => `Chỉ hiện ${n} học sinh.`,
  noStudentsTitle: "Lớp chưa có học sinh",
  noStudentsBody: "Mời học sinh vào lớp, báo cáo sẽ hiện điểm từng em.",
  noLessonsTitle: "Chưa có bài nào để báo cáo",
  noLessonsBody: "Giao bài cho lớp, điểm của các em sẽ hiện ở đây.",
  noRangeTitle: "Không có bài nào giao trong khoảng này",
  noRangeBody: "Thử khoảng ngày rộng hơn, hoặc xem các bài mới nhất.",
  showNewest: "Xem 20 bài mới nhất",

  printTitle: "Báo cáo kết quả học tập",
  printClass: "Lớp",
  printTeacher: "Giáo viên",
  printDate: "Ngày in",
  printKey:
    "Ô nền xám, chữ đậm: dưới 5 điểm. Dấu –: chưa nộp. Dấu ✓: đã nộp, không tính điểm. Dấu ·: chưa đến giờ làm.",
} as const;

/** Which lessons a report covers: "20 bài mới nhất trong 34 bài đã giao". */
export function reportPeriod(
  p: Pick<ReportParams, "from" | "to">,
  data: Pick<ClassReportData, "lessons" | "lessonsInRange">,
): string {
  const lessons = reportCopy.newest(data.lessons.length, data.lessonsInRange);
  if (!p.from && !p.to) return lessons;
  const day = (d: string | null) => d && formatDateOnly(d);
  return `${lessons} ${reportCopy.between(day(p.from), day(p.to))}`;
}

export const slipCopy = {
  metaTitle: "Phiếu kết quả",
  loading: "Đang tải phiếu kết quả",
  title: "Phiếu kết quả",
  lead: "Mỗi em một trang A4 để gửi phụ huynh. Phiếu không ghi số điện thoại hay ngày sinh.",
  back: "Về báo cáo",
  studentLabel: "In phiếu của",
  everyone: (n: number) => `Cả lớp (${n} em)`,
  show: "Xem",
  print: (n: number) => (n === 1 ? "In phiếu này" : `In ${n} phiếu`),
  heading: "Phiếu kết quả học tập",
  sheetLabel: (name: string) => `Phiếu kết quả của ${name}`,
  className: "Lớp",
  schoolClass: "Lớp ở trường",
  teacher: "Giáo viên",
  average: "Điểm trung bình",
  outOf: "trên 10",
  submitted: "Bài đã nộp",
  submittedOf: (n: number, all: number) => `${n}/${all}`,
  noScore: "Chưa có điểm",
  lesson: "Bài",
  submittedOn: "Ngày nộp",
  score: "Điểm",
  classAverage: "TB lớp",
  scale: "Trên thang 10",
  missing: "Chưa nộp",
  done: "Đã nộp",
  empty: "Chưa có bài nào trong khoảng này.",
  omitted: (n: number) =>
    `Phiếu liệt kê các bài mới nhất; ${n} bài trước đó vẫn được tính vào điểm trung bình và số bài đã nộp.`,
  footnote: (score: string) =>
    `${score}, thang 10. Điểm trung bình chỉ tính các bài đã nộp. Vạch đứng là điểm trung bình của lớp, chỉ ghi khi có từ 5 em có điểm.`,
  remark: "Nhận xét của giáo viên",
  parent: "Phụ huynh",
  sign: "(Ký, ghi rõ họ tên)",
  today: (day: string, month: string, year: string) =>
    `Ngày ${day} tháng ${month} năm ${year}`,
} as const;

export const attentionCopy = {
  title: "Cần chú ý",
  lead: "Các em có thể đang cần một lời hỏi thăm.",
  none: "Hiện chưa thấy em nào cần chú ý.",
  listLabel: "Học sinh cần chú ý",
  tags: {
    stopped: "Gần đây ngừng nộp",
    missing: "Thiếu nhiều bài",
    dropped: "Điểm đang giảm",
  },
  reason: (r: AttentionReason): string => {
    switch (r.kind) {
      case "stopped":
        return `Chưa nộp ${r.streak} bài gần nhất, trước đó em nộp ${r.submitted}/${r.of} bài.`;
      case "missing":
        return r.missing === r.of
          ? `Chưa nộp bài nào trong ${r.of} bài gần đây.`
          : `Chưa nộp ${r.missing} trong ${r.of} bài gần đây.`;
      case "dropped":
        return `Ba bài gần nhất trung bình ${formatScore(r.recent)}, trước đó ${formatScore(r.before)}.`;
    }
  },
  profile: (name: string) => `Hồ sơ của ${name}`,
  slip: "Xem phiếu",
  slipFor: (name: string) => `Xem phiếu kết quả của ${name}`,
  more: (n: number) => `Còn ${n} em nữa. Mở báo cáo của từng lớp để xem hết.`,
  showRest: (n: number) => `Xem thêm ${n} em`,
  classLink: (name: string) => `Lớp ${name}`,
  how: "Cách tính",
  howBody:
    "Chỉ tính bài đã giao từ 7 ngày trở lên và có ít nhất nửa lớp đã nộp. Điểm giảm được so với cả lớp trên cùng bài, lấy lần làm tốt nhất, nên bài khó không làm em nào bị nhắc tên. Đây là gợi ý, không phải đánh giá.",
} as const;
