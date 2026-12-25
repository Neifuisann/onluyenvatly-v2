import { type Formula, NO_UNIT } from "../domain/types";

/** Grade 10, in the order of the 2018 programme. */
export const grade10: Formula[] = [
  {
    id: "sai-so-tuong-doi",
    grade: 10,
    topic: "mo-dau/phep-do-va-sai-so",
    name: "Sai số của phép đo",
    lines: [
      {
        label: "Sai số tuyệt đối",
        tex: "\\Delta A=\\overline{\\Delta A}+\\Delta A_{\\text{dc}}",
      },
      {
        label: "Sai số tương đối",
        tex: "\\delta A=\\frac{\\Delta A}{\\overline{A}}\\cdot100\\%",
      },
    ],
    symbols: [
      {
        tex: "\\Delta A",
        meaning: "sai số tuyệt đối của phép đo",
        unit: "đơn vị của A",
      },
      {
        tex: "\\overline{\\Delta A}",
        meaning: "sai số tuyệt đối trung bình của các lần đo",
        unit: "đơn vị của A",
      },
      {
        tex: "\\Delta A_{\\text{dc}}",
        meaning: "sai số dụng cụ",
        unit: "đơn vị của A",
      },
      {
        tex: "\\overline{A}",
        meaning: "giá trị trung bình của các lần đo",
        unit: "đơn vị của A",
      },
      { tex: "\\delta A", meaning: "sai số tương đối", unit: NO_UNIT },
    ],
    condition:
      "Đo trực tiếp nhiều lần. Sai số dụng cụ thường lấy bằng nửa hoặc một độ chia nhỏ nhất. Kết quả viết là $A=\\overline{A}\\pm\\Delta A$.",
  },
  {
    id: "toc-do-van-toc-trung-binh",
    grade: 10,
    topic: "chuyen-dong/do-dich-chuyen-va-van-toc",
    name: "Tốc độ trung bình và vận tốc trung bình",
    lines: [
      { label: "Tốc độ", tex: "v_{\\text{tb}}=\\frac{s}{\\Delta t}" },
      {
        label: "Vận tốc",
        tex: "\\vec{v}_{\\text{tb}}=\\frac{\\vec{d}}{\\Delta t}",
      },
    ],
    symbols: [
      { tex: "v_{\\text{tb}}", meaning: "tốc độ trung bình", unit: "m/s" },
      {
        tex: "\\vec{v}_{\\text{tb}}",
        meaning: "vận tốc trung bình",
        unit: "m/s",
      },
      { tex: "s", meaning: "quãng đường đi được", unit: "m" },
      { tex: "\\vec{d}", meaning: "độ dịch chuyển", unit: "m" },
      { tex: "\\Delta t", meaning: "khoảng thời gian chuyển động", unit: "s" },
    ],
    condition:
      "Đúng với mọi chuyển động. Hai độ lớn chỉ bằng nhau khi vật đi thẳng và không đổi chiều.",
  },
  {
    id: "chuyen-dong-thang-deu",
    grade: 10,
    topic: "chuyen-dong/chuyen-dong-thang-deu",
    name: "Phương trình chuyển động thẳng đều",
    lines: [{ tex: "x=x_0+vt" }],
    symbols: [
      { tex: "x", meaning: "tọa độ của vật ở thời điểm t", unit: "m" },
      { tex: "x_0", meaning: "tọa độ ban đầu, lúc t = 0", unit: "m" },
      { tex: "v", meaning: "vận tốc", unit: "m/s" },
      { tex: "t", meaning: "thời điểm", unit: "s" },
    ],
    condition:
      "Chuyển động thẳng, vận tốc không đổi. $v$ âm khi vật đi ngược chiều dương.",
  },
  {
    id: "gia-toc",
    grade: 10,
    topic: "chuyen-dong/chuyen-dong-bien-doi-deu",
    name: "Gia tốc và vận tốc trong chuyển động thẳng biến đổi đều",
    lines: [
      { label: "Gia tốc", tex: "a=\\frac{v-v_0}{t}" },
      { label: "Vận tốc", tex: "v=v_0+at" },
    ],
    symbols: [
      { tex: "a", meaning: "gia tốc", unit: "m/s²" },
      { tex: "v", meaning: "vận tốc ở thời điểm t", unit: "m/s" },
      { tex: "v_0", meaning: "vận tốc ban đầu", unit: "m/s" },
      {
        tex: "t",
        meaning: "thời gian, tính từ lúc vật có vận tốc đầu",
        unit: "s",
      },
    ],
    condition:
      "Chuyển động thẳng, gia tốc không đổi. Nhanh dần khi $a$ và $v$ cùng dấu, chậm dần khi trái dấu.",
  },
  {
    id: "quang-duong-bien-doi-deu",
    grade: 10,
    topic: "chuyen-dong/chuyen-dong-bien-doi-deu",
    name: "Quãng đường trong chuyển động thẳng biến đổi đều",
    lines: [{ tex: "s=v_0t+\\frac{1}{2}at^2" }],
    symbols: [
      { tex: "s", meaning: "quãng đường đi được", unit: "m" },
      { tex: "v_0", meaning: "vận tốc ban đầu", unit: "m/s" },
      { tex: "a", meaning: "gia tốc", unit: "m/s²" },
      { tex: "t", meaning: "thời gian chuyển động", unit: "s" },
    ],
    condition:
      "Gia tốc không đổi, vật không đổi chiều, chiều dương là chiều chuyển động. Nếu vật đổi chiều, công thức này cho độ dịch chuyển.",
  },
  {
    id: "lien-he-v-a-s",
    grade: 10,
    topic: "chuyen-dong/chuyen-dong-bien-doi-deu",
    name: "Liên hệ vận tốc, gia tốc và quãng đường",
    lines: [{ tex: "v^2-v_0^2=2as" }],
    symbols: [
      { tex: "v", meaning: "vận tốc lúc sau", unit: "m/s" },
      { tex: "v_0", meaning: "vận tốc ban đầu", unit: "m/s" },
      { tex: "a", meaning: "gia tốc", unit: "m/s²" },
      { tex: "s", meaning: "quãng đường đi được", unit: "m" },
    ],
    condition:
      "Gia tốc không đổi, vật không đổi chiều, chiều dương là chiều chuyển động. Tiện khi đề không cho thời gian.",
  },
  {
    id: "roi-tu-do",
    grade: 10,
    topic: "chuyen-dong/roi-tu-do",
    name: "Rơi tự do",
    lines: [
      { label: "Vận tốc", tex: "v=gt" },
      { label: "Quãng đường rơi", tex: "s=\\frac{1}{2}gt^2" },
    ],
    symbols: [
      { tex: "v", meaning: "vận tốc sau thời gian rơi t", unit: "m/s" },
      { tex: "g", meaning: "gia tốc rơi tự do, khoảng 9,8", unit: "m/s²" },
      { tex: "t", meaning: "thời gian rơi", unit: "s" },
      { tex: "s", meaning: "quãng đường rơi", unit: "m" },
    ],
    condition:
      "Thả không vận tốc đầu, bỏ qua sức cản không khí, chiều dương hướng xuống.",
  },
  {
    id: "nem-ngang",
    grade: 10,
    topic: "chuyen-dong/chuyen-dong-nem",
    name: "Chuyển động ném ngang",
    lines: [
      { label: "Thời gian rơi", tex: "t=\\sqrt{\\frac{2h}{g}}" },
      { label: "Tầm xa", tex: "L=v_0\\sqrt{\\frac{2h}{g}}" },
    ],
    symbols: [
      { tex: "t", meaning: "thời gian rơi", unit: "s" },
      { tex: "h", meaning: "độ cao của điểm ném so với đất", unit: "m" },
      { tex: "g", meaning: "gia tốc rơi tự do", unit: "m/s²" },
      { tex: "L", meaning: "tầm xa theo phương ngang", unit: "m" },
      { tex: "v_0", meaning: "tốc độ ném", unit: "m/s" },
    ],
    condition:
      "Vận tốc ném nằm ngang, bỏ qua sức cản không khí. Thời gian rơi không phụ thuộc $v_0$.",
  },
  {
    id: "nem-xien",
    grade: 10,
    topic: "chuyen-dong/chuyen-dong-nem",
    name: "Chuyển động ném xiên",
    lines: [
      { label: "Tầm cao", tex: "H=\\frac{v_0^2\\sin^2\\alpha}{2g}" },
      { label: "Tầm xa", tex: "L=\\frac{v_0^2\\sin2\\alpha}{g}" },
    ],
    symbols: [
      { tex: "H", meaning: "độ cao lớn nhất so với điểm ném", unit: "m" },
      { tex: "L", meaning: "tầm xa theo phương ngang", unit: "m" },
      { tex: "v_0", meaning: "tốc độ ném", unit: "m/s" },
      {
        tex: "\\alpha",
        meaning: "góc giữa vận tốc ném và phương ngang",
        unit: "độ hoặc rad",
      },
      { tex: "g", meaning: "gia tốc rơi tự do", unit: "m/s²" },
    ],
    condition:
      "Bỏ qua sức cản không khí. Công thức tầm xa cần điểm rơi ngang với điểm ném.",
  },
  {
    id: "cong-van-toc",
    grade: 10,
    topic: "chuyen-dong/tinh-tuong-doi-cua-chuyen-dong",
    name: "Công thức cộng vận tốc",
    lines: [{ tex: "\\vec{v}_{13}=\\vec{v}_{12}+\\vec{v}_{23}" }],
    symbols: [
      {
        tex: "\\vec{v}_{13}",
        meaning: "vận tốc của vật 1 so với hệ đứng yên 3 (tuyệt đối)",
        unit: "m/s",
      },
      {
        tex: "\\vec{v}_{12}",
        meaning: "vận tốc của vật 1 so với hệ chuyển động 2 (tương đối)",
        unit: "m/s",
      },
      {
        tex: "\\vec{v}_{23}",
        meaning: "vận tốc của hệ 2 so với hệ 3 (kéo theo)",
        unit: "m/s",
      },
    ],
    condition:
      "Cộng theo quy tắc vectơ. Chỉ cộng thẳng các độ lớn khi hai vận tốc cùng hướng.",
  },
  {
    id: "dinh-luat-2-newton",
    grade: 10,
    topic: "luc-va-dong-luc-hoc/luc-va-dinh-luat-newton",
    name: "Định luật II Newton",
    lines: [{ tex: "\\vec{F}=m\\vec{a}" }],
    symbols: [
      {
        tex: "\\vec{F}",
        meaning: "hợp lực của tất cả các lực tác dụng lên vật",
        unit: "N",
      },
      { tex: "m", meaning: "khối lượng của vật", unit: "kg" },
      { tex: "\\vec{a}", meaning: "gia tốc của vật", unit: "m/s²" },
    ],
    condition:
      "Khối lượng của vật không đổi. $\\vec{a}$ cùng hướng $\\vec{F}$.",
  },
  {
    id: "trong-luong",
    grade: 10,
    topic: "luc-va-dong-luc-hoc/cac-loai-luc",
    name: "Trọng lượng",
    lines: [{ tex: "P=mg" }],
    symbols: [
      { tex: "P", meaning: "trọng lượng (độ lớn của trọng lực)", unit: "N" },
      { tex: "m", meaning: "khối lượng của vật", unit: "kg" },
      { tex: "g", meaning: "gia tốc rơi tự do", unit: "m/s²" },
    ],
    condition:
      "Vật ở nơi có gia tốc rơi tự do $g$. Trọng lực đặt tại trọng tâm, thẳng đứng, hướng xuống.",
  },
  {
    id: "ma-sat-truot",
    grade: 10,
    topic: "luc-va-dong-luc-hoc/cac-loai-luc",
    name: "Lực ma sát trượt",
    lines: [{ tex: "F_{\\text{ms}}=\\mu N" }],
    symbols: [
      { tex: "F_{\\text{ms}}", meaning: "độ lớn lực ma sát trượt", unit: "N" },
      { tex: "\\mu", meaning: "hệ số ma sát trượt", unit: NO_UNIT },
      { tex: "N", meaning: "áp lực vật ép lên bề mặt", unit: "N" },
    ],
    condition:
      "Vật đang trượt trên bề mặt. $N$ chỉ bằng $mg$ khi mặt nằm ngang và không có lực khác theo phương thẳng đứng.",
  },
  {
    id: "hop-luc",
    grade: 10,
    topic: "luc-va-dong-luc-hoc/can-bang-luc-moment-luc",
    name: "Hợp lực của hai lực đồng quy",
    lines: [{ tex: "F=\\sqrt{F_1^2+F_2^2+2F_1F_2\\cos\\alpha}" }],
    symbols: [
      { tex: "F", meaning: "độ lớn hợp lực", unit: "N" },
      { tex: "F_1, F_2", meaning: "độ lớn hai lực thành phần", unit: "N" },
      { tex: "\\alpha", meaning: "góc giữa hai lực", unit: "độ hoặc rad" },
    ],
    condition:
      "Hai lực cùng tác dụng lên một vật, giá cắt nhau tại một điểm. Khi vuông góc: $F=\\sqrt{F_1^2+F_2^2}$.",
  },
  {
    id: "moment-luc",
    grade: 10,
    topic: "luc-va-dong-luc-hoc/can-bang-luc-moment-luc",
    name: "Moment lực",
    lines: [{ tex: "M=Fd" }],
    symbols: [
      { tex: "M", meaning: "moment của lực đối với trục quay", unit: "N·m" },
      { tex: "F", meaning: "độ lớn của lực", unit: "N" },
      {
        tex: "d",
        meaning: "cánh tay đòn: khoảng cách từ trục quay đến giá của lực",
        unit: "m",
      },
    ],
    condition:
      "Lực nằm trong mặt phẳng vuông góc với trục quay. Vật không quay khi tổng moment theo hai chiều bằng nhau.",
  },
  {
    id: "khoi-luong-rieng",
    grade: 10,
    topic: "luc-va-dong-luc-hoc/ap-suat-chat-long",
    name: "Khối lượng riêng",
    lines: [{ tex: "\\rho=\\frac{m}{V}" }],
    symbols: [
      { tex: "\\rho", meaning: "khối lượng riêng", unit: "kg/m³" },
      { tex: "m", meaning: "khối lượng của vật", unit: "kg" },
      { tex: "V", meaning: "thể tích của vật", unit: "m³" },
    ],
    condition:
      "Vật đồng chất. Với vật rỗng hoặc ghép nhiều chất, đây là khối lượng riêng trung bình.",
  },
  {
    id: "ap-suat",
    grade: 10,
    topic: "luc-va-dong-luc-hoc/ap-suat-chat-long",
    name: "Áp suất",
    lines: [{ tex: "p=\\frac{F}{S}" }],
    symbols: [
      { tex: "p", meaning: "áp suất", unit: "Pa" },
      { tex: "F", meaning: "độ lớn áp lực", unit: "N" },
      { tex: "S", meaning: "diện tích bị ép", unit: "m²" },
    ],
    condition: "Áp lực vuông góc với diện tích bị ép và phân bố đều.",
  },
  {
    id: "ap-suat-chat-long",
    grade: 10,
    topic: "luc-va-dong-luc-hoc/ap-suat-chat-long",
    name: "Áp suất trong chất lỏng",
    lines: [
      { label: "Ở độ sâu h", tex: "p=p_{\\text{a}}+\\rho gh" },
      { label: "Độ chênh lệch", tex: "\\Delta p=\\rho g\\Delta h" },
    ],
    symbols: [
      { tex: "p", meaning: "áp suất tại điểm đang xét", unit: "Pa" },
      {
        tex: "p_{\\text{a}}",
        meaning: "áp suất khí quyển ở mặt thoáng",
        unit: "Pa",
      },
      {
        tex: "\\rho",
        meaning: "khối lượng riêng của chất lỏng",
        unit: "kg/m³",
      },
      { tex: "g", meaning: "gia tốc rơi tự do", unit: "m/s²" },
      { tex: "h", meaning: "độ sâu tính từ mặt thoáng", unit: "m" },
      {
        tex: "\\Delta p",
        meaning: "chênh lệch áp suất giữa hai điểm",
        unit: "Pa",
      },
      {
        tex: "\\Delta h",
        meaning: "chênh lệch độ sâu giữa hai điểm",
        unit: "m",
      },
    ],
    condition: "Chất lỏng đứng yên, khối lượng riêng không đổi.",
  },
  {
    id: "luc-day-archimedes",
    grade: 10,
    topic: "luc-va-dong-luc-hoc/ap-suat-chat-long",
    name: "Lực đẩy Archimedes",
    lines: [{ tex: "F_{\\text{A}}=\\rho gV" }],
    symbols: [
      { tex: "F_{\\text{A}}", meaning: "độ lớn lực đẩy", unit: "N" },
      {
        tex: "\\rho",
        meaning: "khối lượng riêng của chất lỏng",
        unit: "kg/m³",
      },
      { tex: "g", meaning: "gia tốc rơi tự do", unit: "m/s²" },
      {
        tex: "V",
        meaning: "thể tích phần chất lỏng bị vật chiếm chỗ",
        unit: "m³",
      },
    ],
    condition:
      "Vật nằm trong chất lỏng đứng yên. Vật nổi thì $V$ chỉ là phần chìm.",
  },
  {
    id: "cong-co-hoc",
    grade: 10,
    topic: "nang-luong/cong-va-cong-suat",
    name: "Công của một lực",
    lines: [{ tex: "A=Fs\\cos\\alpha" }],
    symbols: [
      { tex: "A", meaning: "công của lực", unit: "J" },
      { tex: "F", meaning: "độ lớn của lực", unit: "N" },
      { tex: "s", meaning: "quãng đường dịch chuyển", unit: "m" },
      {
        tex: "\\alpha",
        meaning: "góc giữa lực và hướng chuyển động",
        unit: "độ hoặc rad",
      },
    ],
    condition:
      "Lực không đổi, vật chuyển động thẳng theo một chiều. Lực vuông góc với chuyển động thì $A=0$.",
  },
  {
    id: "cong-suat",
    grade: 10,
    topic: "nang-luong/cong-va-cong-suat",
    name: "Công suất",
    lines: [
      { label: "Trung bình", tex: "P=\\frac{A}{t}" },
      { label: "Tức thời", tex: "P=Fv\\cos\\alpha" },
    ],
    symbols: [
      { tex: "P", meaning: "công suất", unit: "W" },
      { tex: "A", meaning: "công thực hiện", unit: "J" },
      { tex: "t", meaning: "thời gian thực hiện công", unit: "s" },
      { tex: "F", meaning: "độ lớn của lực", unit: "N" },
      { tex: "v", meaning: "tốc độ tức thời của vật", unit: "m/s" },
      {
        tex: "\\alpha",
        meaning: "góc giữa lực và vận tốc",
        unit: "độ hoặc rad",
      },
    ],
    condition:
      "Lực cùng hướng với vận tốc thì $P=Fv$. Đừng nhầm công suất $P$ với trọng lượng $P$.",
  },
  {
    id: "hieu-suat",
    grade: 10,
    topic: "nang-luong/cong-va-cong-suat",
    name: "Hiệu suất",
    lines: [
      {
        tex: "H=\\frac{A_{\\text{ci}}}{A_{\\text{tp}}}\\cdot100\\%=\\frac{P_{\\text{ci}}}{P_{\\text{tp}}}\\cdot100\\%",
      },
    ],
    symbols: [
      { tex: "H", meaning: "hiệu suất", unit: NO_UNIT },
      {
        tex: "A_{\\text{ci}}, A_{\\text{tp}}",
        meaning: "công có ích, công toàn phần",
        unit: "J",
      },
      {
        tex: "P_{\\text{ci}}, P_{\\text{tp}}",
        meaning: "công suất có ích, công suất toàn phần",
        unit: "W",
      },
    ],
    condition:
      "Hai công tính trong cùng một thời gian. Máy thật luôn có $H<100\\%$.",
  },
  {
    id: "dong-nang",
    grade: 10,
    topic: "nang-luong/dong-nang-the-nang",
    name: "Động năng",
    lines: [{ tex: "W_{\\text{đ}}=\\frac{1}{2}mv^2" }],
    symbols: [
      { tex: "W_{\\text{đ}}", meaning: "động năng", unit: "J" },
      { tex: "m", meaning: "khối lượng của vật", unit: "kg" },
      { tex: "v", meaning: "tốc độ của vật", unit: "m/s" },
    ],
    condition:
      "Giá trị phụ thuộc hệ quy chiếu dùng để đo $v$, thường là mặt đất.",
  },
  {
    id: "dinh-li-dong-nang",
    grade: 10,
    topic: "nang-luong/dong-nang-the-nang",
    name: "Định lí động năng",
    lines: [{ tex: "A=\\frac{1}{2}mv_2^2-\\frac{1}{2}mv_1^2" }],
    symbols: [
      {
        tex: "A",
        meaning: "tổng công của tất cả các lực tác dụng lên vật",
        unit: "J",
      },
      { tex: "m", meaning: "khối lượng của vật", unit: "kg" },
      { tex: "v_1, v_2", meaning: "tốc độ lúc đầu, lúc sau", unit: "m/s" },
    ],
    condition: "Đúng với mọi lực, kể cả lực ma sát.",
  },
  {
    id: "the-nang-trong-truong",
    grade: 10,
    topic: "nang-luong/dong-nang-the-nang",
    name: "Thế năng trọng trường",
    lines: [{ tex: "W_{\\text{t}}=mgz" }],
    symbols: [
      { tex: "W_{\\text{t}}", meaning: "thế năng trọng trường", unit: "J" },
      { tex: "m", meaning: "khối lượng của vật", unit: "kg" },
      { tex: "g", meaning: "gia tốc rơi tự do", unit: "m/s²" },
      { tex: "z", meaning: "độ cao so với mốc thế năng", unit: "m" },
    ],
    condition:
      "Vật ở gần mặt đất, nơi $g$ coi như không đổi. Vật ở dưới mốc thì $z$ âm.",
  },
  {
    id: "bao-toan-co-nang",
    grade: 10,
    topic: "nang-luong/co-nang-bao-toan",
    name: "Bảo toàn cơ năng trong trọng trường",
    lines: [
      { label: "Cơ năng", tex: "W=\\frac{1}{2}mv^2+mgz" },
      {
        label: "Bảo toàn",
        tex: "\\frac{1}{2}mv_1^2+mgz_1=\\frac{1}{2}mv_2^2+mgz_2",
      },
    ],
    symbols: [
      { tex: "W", meaning: "cơ năng", unit: "J" },
      { tex: "m", meaning: "khối lượng của vật", unit: "kg" },
      {
        tex: "v, v_1, v_2",
        meaning: "tốc độ tại vị trí đang xét, vị trí 1, vị trí 2",
        unit: "m/s",
      },
      { tex: "g", meaning: "gia tốc rơi tự do", unit: "m/s²" },
      {
        tex: "z, z_1, z_2",
        meaning: "độ cao so với cùng một mốc thế năng",
        unit: "m",
      },
    ],
    condition:
      "Cơ năng bảo toàn khi chỉ có trọng lực sinh công: bỏ qua ma sát và sức cản.",
  },
  {
    id: "dong-luong",
    grade: 10,
    topic: "dong-luong/dong-luong-xung-luong",
    name: "Động lượng",
    lines: [{ tex: "\\vec{p}=m\\vec{v}" }],
    symbols: [
      { tex: "\\vec{p}", meaning: "động lượng", unit: "kg·m/s" },
      { tex: "m", meaning: "khối lượng của vật", unit: "kg" },
      { tex: "\\vec{v}", meaning: "vận tốc của vật", unit: "m/s" },
    ],
    condition: "Động lượng là vectơ cùng hướng với vận tốc.",
  },
  {
    id: "xung-luong",
    grade: 10,
    topic: "dong-luong/dong-luong-xung-luong",
    name: "Liên hệ động lượng và xung lượng của lực",
    lines: [{ tex: "\\Delta\\vec{p}=\\vec{F}\\Delta t" }],
    symbols: [
      {
        tex: "\\Delta\\vec{p}",
        meaning: "độ biến thiên động lượng",
        unit: "kg·m/s",
      },
      { tex: "\\vec{F}", meaning: "hợp lực tác dụng lên vật", unit: "N" },
      { tex: "\\Delta t", meaning: "thời gian lực tác dụng", unit: "s" },
    ],
    condition:
      "Lực không đổi trong thời gian $\\Delta t$; nếu lực thay đổi thì $\\vec{F}$ là lực trung bình.",
  },
  {
    id: "bao-toan-dong-luong",
    grade: 10,
    topic: "dong-luong/bao-toan-dong-luong",
    name: "Bảo toàn động lượng của hệ hai vật",
    lines: [
      {
        tex: "m_1\\vec{v}_1+m_2\\vec{v}_2=m_1\\vec{v}_1'+m_2\\vec{v}_2'",
      },
    ],
    symbols: [
      { tex: "m_1, m_2", meaning: "khối lượng hai vật", unit: "kg" },
      {
        tex: "\\vec{v}_1, \\vec{v}_2",
        meaning: "vận tốc trước tương tác",
        unit: "m/s",
      },
      {
        tex: "\\vec{v}_1', \\vec{v}_2'",
        meaning: "vận tốc sau tương tác",
        unit: "m/s",
      },
    ],
    condition:
      "Hệ kín: tổng ngoại lực bằng 0, hoặc rất nhỏ so với nội lực như khi va chạm, nổ. Hai vật dính vào nhau thì $\\vec{v}_1'=\\vec{v}_2'$.",
  },
  {
    id: "toc-do-goc",
    grade: 10,
    topic: "chuyen-dong-tron/chuyen-dong-tron-deu",
    name: "Tốc độ góc, chu kì và tần số",
    lines: [
      {
        tex: "\\omega=\\frac{\\Delta\\varphi}{\\Delta t}=\\frac{2\\pi}{T}=2\\pi f",
      },
    ],
    symbols: [
      { tex: "\\omega", meaning: "tốc độ góc", unit: "rad/s" },
      { tex: "\\Delta\\varphi", meaning: "góc quét được", unit: "rad" },
      { tex: "\\Delta t", meaning: "thời gian quét góc đó", unit: "s" },
      { tex: "T", meaning: "chu kì: thời gian đi hết một vòng", unit: "s" },
      { tex: "f", meaning: "tần số: số vòng trong một giây", unit: "Hz" },
    ],
    condition: "Chuyển động tròn đều.",
  },
  {
    id: "toc-do-dai",
    grade: 10,
    topic: "chuyen-dong-tron/chuyen-dong-tron-deu",
    name: "Liên hệ tốc độ và tốc độ góc",
    lines: [{ tex: "v=\\omega r" }],
    symbols: [
      { tex: "v", meaning: "tốc độ (tốc độ dài)", unit: "m/s" },
      { tex: "\\omega", meaning: "tốc độ góc", unit: "rad/s" },
      { tex: "r", meaning: "bán kính quỹ đạo", unit: "m" },
    ],
    condition: "Chuyển động tròn, $\\omega$ phải tính bằng rad/s.",
  },
  {
    id: "gia-toc-huong-tam",
    grade: 10,
    topic: "chuyen-dong-tron/chuyen-dong-tron-deu",
    name: "Gia tốc hướng tâm",
    lines: [{ tex: "a_{\\text{ht}}=\\frac{v^2}{r}=\\omega^2r" }],
    symbols: [
      { tex: "a_{\\text{ht}}", meaning: "gia tốc hướng tâm", unit: "m/s²" },
      { tex: "v", meaning: "tốc độ của vật", unit: "m/s" },
      { tex: "r", meaning: "bán kính quỹ đạo", unit: "m" },
      { tex: "\\omega", meaning: "tốc độ góc", unit: "rad/s" },
    ],
    condition: "Chuyển động tròn đều. Gia tốc luôn hướng vào tâm quỹ đạo.",
  },
  {
    id: "luc-huong-tam",
    grade: 10,
    topic: "luc-va-dong-luc-hoc/cac-loai-luc",
    chapter: "chuyen-dong-tron",
    name: "Lực hướng tâm",
    lines: [{ tex: "F_{\\text{ht}}=\\frac{mv^2}{r}=m\\omega^2r" }],
    symbols: [
      { tex: "F_{\\text{ht}}", meaning: "độ lớn lực hướng tâm", unit: "N" },
      { tex: "m", meaning: "khối lượng của vật", unit: "kg" },
      { tex: "v", meaning: "tốc độ của vật", unit: "m/s" },
      { tex: "r", meaning: "bán kính quỹ đạo", unit: "m" },
      { tex: "\\omega", meaning: "tốc độ góc", unit: "rad/s" },
    ],
    condition:
      "Chuyển động tròn đều. Đây là hợp lực của các lực đã có (lực căng, ma sát…), không phải một loại lực mới.",
  },
  {
    id: "dinh-luat-hooke",
    grade: 10,
    topic: "bien-dang-vat-ran/dinh-luat-hooke",
    name: "Định luật Hooke",
    lines: [
      { tex: "F_{\\text{đh}}=k\\left|\\Delta l\\right|" },
      { label: "Độ biến dạng", tex: "\\Delta l=l-l_0" },
    ],
    symbols: [
      {
        tex: "F_{\\text{đh}}",
        meaning: "độ lớn lực đàn hồi của lò xo",
        unit: "N",
      },
      { tex: "k", meaning: "độ cứng của lò xo", unit: "N/m" },
      { tex: "\\Delta l", meaning: "độ biến dạng", unit: "m" },
      { tex: "l", meaning: "chiều dài khi biến dạng", unit: "m" },
      { tex: "l_0", meaning: "chiều dài tự nhiên", unit: "m" },
    ],
    condition: "Trong giới hạn đàn hồi của lò xo.",
  },
  {
    id: "the-nang-dan-hoi",
    grade: 10,
    topic: "bien-dang-vat-ran/dinh-luat-hooke",
    name: "Thế năng đàn hồi của lò xo",
    lines: [{ tex: "W_{\\text{đh}}=\\frac{1}{2}k(\\Delta l)^2" }],
    symbols: [
      { tex: "W_{\\text{đh}}", meaning: "thế năng đàn hồi", unit: "J" },
      { tex: "k", meaning: "độ cứng của lò xo", unit: "N/m" },
      { tex: "\\Delta l", meaning: "độ biến dạng", unit: "m" },
    ],
    condition:
      "Trong giới hạn đàn hồi, mốc thế năng tại vị trí lò xo không biến dạng.",
  },
];
