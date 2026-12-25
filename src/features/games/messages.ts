/** Vietnamese copy for game rooms (B-05). */

import type { Pace, Racer } from "./domain/rules";
import type { MarkKind } from "./domain/scoring";

const vi = (n: number) => n.toLocaleString("vi-VN");

export const racerNames: Record<Racer, string> = {
  rabbit: "Thỏ",
  rocket: "Tên lửa",
  car: "Xe đua",
  bike: "Xe đạp",
  plane: "Máy bay",
  sailboat: "Thuyền buồm",
  turtle: "Rùa",
  cat: "Mèo",
};

export const colorNames = [
  "San hô",
  "Cam",
  "Vàng",
  "Lá",
  "Ngọc",
  "Biển",
  "Tím",
  "Hồng",
] as const;

export const paceCopy: Record<
  Pace,
  { name: string; hint: (mcq: number) => string }
> = {
  fast: { name: "Nhanh", hint: (s) => `${s} giây mỗi câu trắc nghiệm` },
  normal: { name: "Vừa", hint: (s) => `${s} giây mỗi câu trắc nghiệm` },
  relaxed: { name: "Thong thả", hint: (s) => `${s} giây mỗi câu trắc nghiệm` },
};

export const markCopy: Record<MarkKind, string> = {
  correct: "Chính xác!",
  partial: "Đúng một phần",
  wrong: "Chưa đúng",
  blank: "Bỏ qua",
  timeout: "Hết giờ!",
};

export const gameCopy = {
  admin: {
    title: "Thi đấu trực tiếp",
    lead: "Tạo phòng đua từ bài tập, chiếu mã phòng lên bảng và để cả lớp cùng tranh tài.",
    create: "Tạo phòng mới",
    listLabel: "Các phòng gần đây",
    emptyTitle: "Chưa có phòng nào",
    emptyBody:
      "Chọn bài và số câu, hệ thống trộn ngẫu nhiên thành một bộ đề cho cuộc đua.",
    pin: (pin: string) => `Mã ${pin}`,
    players: (n: number) => `${vi(n)} người chơi`,
    questions: (n: number) => `${vi(n)} câu`,
    open: "Mở màn hình chiếu",
    status: {
      lobby: "Đang chờ",
      running: "Đang đua",
      finished: "Đã kết thúc",
    } as const,
    zombie: "Bắn zombie",
    scheduled: (at: string) => `Hẹn giờ ${at}`,
    loading: "Đang tải danh sách phòng",
    errorTitle: "Không tải được danh sách phòng",
  },
  create: {
    title: "Tạo phòng thi đấu",
    lead: "Bộ đề được rút ngẫu nhiên từ các bài bạn chọn. Mỗi học sinh nhận thứ tự câu và phương án riêng.",
    back: "Thi đấu",
    nameLabel: "Tên phòng",
    nameHint: "Không bắt buộc. Mặc định là tên bài đầu tiên.",
    namePlaceholder: "Ví dụ: Đua tốc độ chương Dao động",
    lessonsLabel: "Chọn bài",
    lessonsHint: (max: number) => `Tối đa ${max} bài.`,
    lessonSearch: "Tìm bài",
    lessonSearchPlaceholder: "Gõ tên bài, không cần dấu",
    lessonNone: "Không có bài nào khớp.",
    lessonHidden: "Đáp án đang ẩn",
    lessonHiddenHint:
      "Bài đang ẩn đáp án hoặc chưa đến giờ thi nên không dùng được: trò chơi hiện đáp án sau mỗi câu.",
    lessonCounts: (mcq: number, tf: number, short: number) =>
      [
        mcq && `${vi(mcq)} TN`,
        tf && `${vi(tf)} Đ/S`,
        short && `${vi(short)} TLN`,
      ]
        .filter(Boolean)
        .join(" · ") || "Chưa có câu hỏi",
    selected: (n: number) => `Đã chọn ${vi(n)} bài`,
    clear: "Bỏ chọn",
    typesLabel: "Loại câu hỏi",
    typeNames: {
      mcq: "Trắc nghiệm",
      tf: "Đúng/Sai",
      short: "Trả lời ngắn",
    } as const,
    countLabel: "Số câu trong bộ đề",
    countPresets: "Chọn nhanh số câu",
    countHint: (min: number, max: number) =>
      `Từ ${vi(min)} đến ${vi(max)} câu.`,
    modeLabel: "Chế độ chơi",
    modes: {
      race: {
        name: "Đua tốc độ",
        hint: "Trả lời nhanh và đúng để về đích trước.",
      },
      zombie: {
        name: "Bắn zombie",
        hint: "Bắn zombie cầm đáp án đúng. Ai trụ lâu nhất thắng.",
      },
    } as const,
    zombieTypes:
      "Bắn zombie dùng câu trắc nghiệm và đúng/sai (mỗi ý là một đợt).",
    zombieLives: "Số mạng",
    zombieLivesOptions: {
      3: "Ba mạng: nhầm đến lần thứ ba thì thua",
      1: "Một mạng: bắn nhầm một lần là thua",
    } as const,
    zombieSeconds: "Thời gian mỗi đợt",
    zombieSecondsOption: (s: number) => `${vi(s)} giây`,
    zombieSecondsNone: "Không giới hạn (zombie đứng chờ)",
    zombieSecondsHint:
      "Hết giờ thì zombie chạm hàng rào, học sinh mất một mạng.",
    paceLabel: "Nhịp độ",
    rulesLabel: "Luật chơi",
    sameQuestion: "Cả lớp làm cùng một câu",
    sameQuestionHint:
      "Mọi người cùng thấy một câu, cùng lúc. Trả lời xong thì chờ hết giờ để sang câu tiếp.",
    lockJoin: "Khóa phòng khi bắt đầu",
    lockJoinHint: "Học sinh không vào thêm được sau khi cuộc đua bắt đầu.",
    zombieSharedClock: "Cả lớp làm cùng một câu cần thời gian cho mỗi đợt.",
    schedule: "Hẹn giờ mở phòng",
    scheduleHint:
      "Gửi liên kết trước cho học sinh. Ai vào sớm sẽ chờ trong phòng, đến giờ cả phòng cùng bắt đầu.",
    scheduleAt: "Thời gian bắt đầu",
    scheduleWindow:
      "Chọn thời điểm sau ít nhất 1 phút và trong vòng 30 ngày tới.",
    lives: "Loại khi sai nhiều",
    livesHint: (n: number) =>
      `Sai, bỏ trống hoặc hết giờ ${vi(n)} lần là bị loại.`,
    livesCount: "Số lần sai được phép",
    available: (n: number) => `${vi(n)} câu phù hợp trong các bài đã chọn`,
    summary: (count: number, pool: number) =>
      pool >= count
        ? `Rút ngẫu nhiên ${vi(count)} câu từ ${vi(pool)} câu.`
        : `Chỉ có ${vi(pool)} câu phù hợp: bộ đề sẽ có ${vi(pool)} câu.`,
    submit: "Tạo phòng",
    submitting: "Đang tạo phòng…",
    lessonUnavailable:
      "Có bài không còn dùng được. Tải lại trang rồi chọn lại.",
    notEnough: (n: number) =>
      `Cần ít nhất 5 câu phù hợp, các bài đã chọn chỉ có ${vi(n)} câu.`,
    defaultTitle: (first: string, more: number) =>
      more > 0 ? `${first} (+${more} bài)` : first,
    errorTitle: "Không mở được trang tạo phòng",
  },
  host: {
    pageTitle: "Màn hình chiếu",
    joinAt: "Vào trang",
    pinLabel: "Mã phòng",
    copyLink: "Sao chép liên kết",
    copied: "Đã sao chép",
    qrLabel: (url: string) => `Mã QR dẫn tới ${url}`,
    waiting: "Đang chờ học sinh vào phòng…",
    playerCount: (n: number) => `${vi(n)} người chơi`,
    start: "Bắt đầu đua",
    startNow: "Bắt đầu ngay",
    starting: "Đang bắt đầu…",
    scheduledFor: (at: string) => `Tự động bắt đầu lúc ${at}`,
    startsIn: "Bắt đầu sau",
    noPlayers: "Cần ít nhất một người chơi để bắt đầu.",
    remove: (name: string) => `Mời ${name} rời phòng`,
    removeAction: "Mời rời phòng",
    removeConfirm: (name: string) =>
      `Mời ${name} rời phòng? Bạn ấy sẽ không vào lại được.`,
    end: "Kết thúc",
    endConfirm: "Kết thúc cuộc đua cho cả lớp?",
    ending: "Đang kết thúc…",
    cancel: "Hủy",
    finishedCount: (done: number, total: number) =>
      `${vi(done)}/${vi(total)} đã về đích`,
    leaderboard: "Bảng xếp hạng",
    track: "Đường đua",
    podium: "Bục vinh quang",
    results: "Kết quả",
    hardest: "Câu cả lớp hay sai",
    accuracy: (pct: number) => `${vi(pct)}% đúng`,
    noAnswers: "Chưa ai trả lời",
    answeredOf: (n: number, total: number) =>
      `${vi(n)}/${vi(total)} người đã trả lời`,
    key: "Đáp án",
    replay: "Chơi lại",
    replaying: "Đang tạo phòng…",
    backToList: "Danh sách phòng",
    settings: (
      count: number,
      pace: string,
      rules: { sameQuestion: boolean; lockJoin: boolean; lives: number | null },
    ) =>
      [
        `${vi(count)} câu`,
        `Nhịp ${pace}`,
        rules.sameQuestion && "Cùng một câu",
        rules.lockJoin && "Khóa phòng khi bắt đầu",
        rules.lives !== null && `Sai ${vi(rules.lives)} lần bị loại`,
      ]
        .filter(Boolean)
        .join(" · "),
    eliminatedCount: (n: number) => `${vi(n)} bị loại`,
    aliveCount: (n: number, total: number) =>
      `${vi(n)}/${vi(total)} người còn trụ`,
    zombieTrack: "Chống zombie",
    /** The race scene's caption (B-16). */
    onLine: "Vào vạch xuất phát",
    leading: "Dẫn đầu",
    level: (n: number) => `${vi(n)} bạn cùng dẫn đầu`,
    ahead: (gap: number) => `Hơn người thứ hai ${vi(gap)} điểm`,
    newsLead: "Vượt lên dẫn đầu!",
    newsLeadZombie: "Trụ lâu nhất lúc này!",
    newsHome: "Về đích đầu tiên!",
    newsHomeZombie: "Thoát vòng vây đầu tiên!",
    newsClimb: (n: number) => `Vượt ${vi(n)} bậc!`,
    nextQuestion: (s: number) => `Câu tiếp theo sau ${vi(s)} giây`,
    zombieSettings: (
      count: number,
      waves: number,
      lives: number,
      seconds: number | null,
      rules: { sameQuestion: boolean; lockJoin: boolean },
    ) =>
      [
        "Bắn zombie",
        `${vi(count)} câu (${vi(waves)} đợt)`,
        `${vi(lives)} mạng`,
        seconds === null ? "Không giới hạn giờ" : `${vi(seconds)} giây mỗi đợt`,
        rules.sameQuestion && "Cùng một câu",
        rules.lockJoin && "Khóa phòng khi bắt đầu",
      ]
        .filter(Boolean)
        .join(" · "),
    elapsed: "Thời gian",
    nobody: "Không có ai về đích.",
    connection: "Mất kết nối, đang thử lại…",
  },
  play: {
    pageTitle: "Thi đấu",
    enterTitle: "Vào phòng thi đấu",
    enterLead: "Nhập mã 6 chữ số giáo viên chiếu trên bảng.",
    pinLabel: "Mã phòng",
    pinPlaceholder: "123456",
    enter: "Vào phòng",
    badPin: "Mã phòng gồm 6 chữ số.",
    notFound: "Không tìm thấy phòng với mã này. Kiểm tra lại mã trên bảng nhé.",
    tooManyMisses: "Bạn nhập sai mã quá nhiều lần. Đợi vài phút rồi thử lại.",
    removed: "Giáo viên đã mời bạn rời phòng này.",
    finishedTitle: "Cuộc đua đã kết thúc",
    finishedBody: "Phòng này không nhận thêm người chơi.",
    lockedTitle: "Cuộc đua đã bắt đầu",
    lockedBody: "Phòng đã khóa, không nhận thêm người chơi.",
    lives: (n: number) => `Còn ${vi(n)} mạng`,
    lifeLost: (n: number) =>
      n > 0 ? `Mất một mạng, còn ${vi(n)}.` : "Bạn đã hết mạng.",
    eliminatedTitle: "Bị loại!",
    eliminatedBody: "Bạn đã hết lượt sai. Xem các bạn khác đua tiếp nhé.",
    eliminated: "Bị loại",
    survivedWaves: (n: number) => `Trụ ${vi(n)} đợt`,
    wavesShort: (n: number) => `${vi(n)} đợt`,
    survivedOf: (n: number, total: number) =>
      `Trụ được ${vi(n)}/${vi(total)} đợt`,
    aliveOf: (n: number, total: number) =>
      `${vi(n)}/${vi(total)} người còn trụ`,
    zombieOutTitle: "Bị zombie bắt!",
    zombieOutBody: "Bạn đã hết mạng. Xem các bạn khác trụ đến đâu nhé.",
    zombieDoneTitle: "Trụ vững!",
    zombieWait: "Các bạn khác vẫn đang chống zombie…",
    rulesZombie: (lives: number, seconds: number | null) =>
      `Bắn zombie: ${vi(lives)} mạng, ${
        seconds === null ? "không giới hạn giờ" : `${vi(seconds)} giây mỗi đợt`
      }. Ai trụ được nhiều đợt nhất sẽ thắng.`,
    waitNext: (s: number) => `Câu tiếp theo sau ${vi(s)} giây`,
    rulesSameQuestion: "Cả lớp làm cùng một câu, cùng lúc.",
    rulesLives: (n: number) => `Sai ${vi(n)} lần là bị loại.`,
    back: "Về trang chủ",
    joinTitle: "Chọn tay đua của bạn",
    joinLead: (title: string) => `Phòng “${title}”`,
    racerLabel: "Tay đua",
    colorLabel: "Màu",
    join: "Vào phòng",
    joining: "Đang vào…",
    running: "Cuộc đua đang diễn ra. Vào là đua ngay!",
    lobbyTitle: "Bạn đã vào phòng!",
    lobbyWait: "Chờ giáo viên bắt đầu cuộc đua…",
    startsAt: (at: string) => `Phòng bắt đầu lúc ${at}`,
    startsIn: "Bắt đầu sau",
    startingNow: "Bắt đầu!",
    musicOn: "Bật nhạc",
    musicOff: "Tắt nhạc",
    lobbyPlayers: (n: number) => `${vi(n)} người chơi trong phòng`,
    change: "Đổi tay đua",
    save: "Lưu",
    you: "Bạn",
    countdownGo: "Chạy!",
    getReady: "Chuẩn bị…",
    position: (i: number, n: number) => `Câu ${i}/${n}`,
    points: (n: number) => `${vi(n)} điểm`,
    pointsShort: (n: number) => vi(n),
    plusPoints: (n: number) => `+${vi(n)}`,
    streak: (n: number) => `Chuỗi ${vi(n)}`,
    timeLeft: (s: number) => `Còn ${vi(s)} giây`,
    answerLabel: (i: number) => `Các phương án của câu ${i}`,
    submit: "Chốt đáp án",
    shortPlaceholder: "Nhập đáp số",
    shortHint: "Dùng dấu phẩy hoặc dấu chấm cho phần thập phân.",
    tfTrue: "Đúng",
    tfFalse: "Sai",
    statement: (letter: string) => `Mệnh đề ${letter}`,
    keyWas: "Đáp án đúng",
    keyTf: (pairs: string) => `Đáp án: ${pairs}`,
    rank: (r: number) => `Hạng ${vi(r)}`,
    rankOf: (r: number, n: number) => `Hạng ${vi(r)}/${vi(n)}`,
    behind: (name: string, gap: number) => `Kém ${name} ${vi(gap)} điểm`,
    leading: "Bạn đang dẫn đầu!",
    climbed: (n: number) => `Lên ${vi(n)} bậc`,
    finishTitle: "Về đích!",
    finishWait: "Chờ các bạn khác về đích…",
    finalTitle: "Kết quả chung cuộc",
    finalRank: (r: number) => `Hạng ${vi(r)}`,
    correctOf: (c: number, n: number) => `${vi(c)}/${vi(n)} câu đúng`,
    bestStreak: (n: number) => `Chuỗi dài nhất ${vi(n)}`,
    toDashboard: "Về trang chủ",
    another: "Vào phòng khác",
    retry: "Gửi lại",
    sending: "Đang gửi…",
    offline: "Mất kết nối. Đang gửi lại đáp án…",
    conflict: "Đang đồng bộ lại cuộc đua…",
    standingsLabel: "Bảng xếp hạng trực tiếp",
    dashboardTitle: "Thi đấu cùng lớp",
    dashboardBody: "Có mã phòng từ giáo viên? Vào đua ngay.",
    dashboardCta: "Nhập mã phòng",
  },
} as const;
