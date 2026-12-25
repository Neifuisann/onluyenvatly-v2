import { type Formula, NO_UNIT } from "../domain/types";

/** Grade 11, in the order of the 2018 programme. */
export const grade11: Formula[] = [
  {
    id: "phuong-trinh-dao-dong",
    grade: 11,
    topic: "dao-dong/bai-1-dao-dong-dieu-hoa",
    name: "Phương trình dao động điều hòa",
    lines: [{ tex: "x=A\\cos(\\omega t+\\varphi)" }],
    symbols: [
      { tex: "x", meaning: "li độ ở thời điểm t", unit: "m" },
      { tex: "A", meaning: "biên độ, luôn dương", unit: "m" },
      { tex: "\\omega", meaning: "tần số góc", unit: "rad/s" },
      { tex: "t", meaning: "thời điểm", unit: "s" },
      { tex: "\\varphi", meaning: "pha ban đầu", unit: "rad" },
    ],
    condition: "Vật dao động điều hòa, gốc tọa độ tại vị trí cân bằng.",
  },
  {
    id: "tan-so-goc",
    grade: 11,
    topic: "dao-dong/bai-1-dao-dong-dieu-hoa",
    name: "Tần số góc, chu kì và tần số",
    lines: [{ tex: "\\omega=2\\pi f=\\frac{2\\pi}{T}" }],
    symbols: [
      { tex: "\\omega", meaning: "tần số góc", unit: "rad/s" },
      { tex: "f", meaning: "tần số", unit: "Hz" },
      { tex: "T", meaning: "chu kì", unit: "s" },
    ],
    condition: "Đúng với mọi dao động điều hòa.",
  },
  {
    id: "van-toc-dao-dong",
    grade: 11,
    topic: "dao-dong/bai-1-dao-dong-dieu-hoa",
    name: "Vận tốc trong dao động điều hòa",
    lines: [
      { tex: "v=-\\omega A\\sin(\\omega t+\\varphi)" },
      { label: "Tốc độ cực đại", tex: "v_{\\max}=\\omega A" },
    ],
    symbols: [
      { tex: "v", meaning: "vận tốc ở thời điểm t", unit: "m/s" },
      {
        tex: "v_{\\max}",
        meaning: "tốc độ cực đại, tại vị trí cân bằng",
        unit: "m/s",
      },
      { tex: "\\omega", meaning: "tần số góc", unit: "rad/s" },
      { tex: "A", meaning: "biên độ", unit: "m" },
      { tex: "t", meaning: "thời điểm", unit: "s" },
      { tex: "\\varphi", meaning: "pha ban đầu của li độ", unit: "rad" },
    ],
    condition:
      "Li độ viết dạng $x=A\\cos(\\omega t+\\varphi)$. Vận tốc sớm pha $\\frac{\\pi}{2}$ so với li độ.",
  },
  {
    id: "gia-toc-dao-dong",
    grade: 11,
    topic: "dao-dong/bai-1-dao-dong-dieu-hoa",
    name: "Gia tốc trong dao động điều hòa",
    lines: [
      { tex: "a=-\\omega^2x" },
      { label: "Độ lớn cực đại", tex: "a_{\\max}=\\omega^2A" },
    ],
    symbols: [
      { tex: "a", meaning: "gia tốc khi vật ở li độ x", unit: "m/s²" },
      {
        tex: "a_{\\max}",
        meaning: "độ lớn gia tốc cực đại, tại hai biên",
        unit: "m/s²",
      },
      { tex: "\\omega", meaning: "tần số góc", unit: "rad/s" },
      { tex: "x", meaning: "li độ", unit: "m" },
      { tex: "A", meaning: "biên độ", unit: "m" },
    ],
    condition: "Vật dao động điều hòa. Gia tốc luôn hướng về vị trí cân bằng.",
  },
  {
    id: "he-thuc-doc-lap",
    grade: 11,
    topic: "dao-dong/bai-1-dao-dong-dieu-hoa",
    name: "Hệ thức độc lập với thời gian",
    lines: [{ tex: "A^2=x^2+\\frac{v^2}{\\omega^2}" }],
    symbols: [
      { tex: "A", meaning: "biên độ", unit: "m" },
      { tex: "x", meaning: "li độ", unit: "m" },
      { tex: "v", meaning: "vận tốc tại li độ x", unit: "m/s" },
      { tex: "\\omega", meaning: "tần số góc", unit: "rad/s" },
    ],
    condition: "Vật dao động điều hòa; $x$ và $v$ lấy tại cùng một thời điểm.",
  },
  {
    id: "co-nang-dao-dong",
    grade: 11,
    topic: "dao-dong/bai-1-dao-dong-dieu-hoa",
    name: "Cơ năng của dao động điều hòa",
    lines: [{ tex: "W=\\frac{1}{2}m\\omega^2A^2" }],
    symbols: [
      { tex: "W", meaning: "cơ năng", unit: "J" },
      { tex: "m", meaning: "khối lượng của vật", unit: "kg" },
      { tex: "\\omega", meaning: "tần số góc", unit: "rad/s" },
      { tex: "A", meaning: "biên độ", unit: "m" },
    ],
    condition:
      "Bỏ qua ma sát, mốc thế năng tại vị trí cân bằng. Với con lắc lò xo: $W=\\frac{1}{2}kA^2$.",
  },
  {
    id: "con-lac-lo-xo",
    grade: 11,
    topic: "dao-dong/bai-2-con-lac-lo-xo",
    name: "Con lắc lò xo",
    lines: [
      { label: "Tần số góc", tex: "\\omega=\\sqrt{\\frac{k}{m}}" },
      { label: "Chu kì", tex: "T=2\\pi\\sqrt{\\frac{m}{k}}" },
    ],
    symbols: [
      { tex: "\\omega", meaning: "tần số góc", unit: "rad/s" },
      { tex: "T", meaning: "chu kì dao động", unit: "s" },
      { tex: "k", meaning: "độ cứng của lò xo", unit: "N/m" },
      { tex: "m", meaning: "khối lượng của vật nặng", unit: "kg" },
    ],
    condition:
      "Trong giới hạn đàn hồi, bỏ qua ma sát và khối lượng lò xo. Chu kì không phụ thuộc biên độ.",
  },
  {
    id: "con-lac-don",
    grade: 11,
    topic: "dao-dong/bai-3-con-lac-don",
    name: "Chu kì con lắc đơn",
    lines: [{ tex: "T=2\\pi\\sqrt{\\frac{l}{g}}" }],
    symbols: [
      { tex: "T", meaning: "chu kì dao động", unit: "s" },
      { tex: "l", meaning: "chiều dài dây treo", unit: "m" },
      { tex: "g", meaning: "gia tốc rơi tự do", unit: "m/s²" },
    ],
    condition:
      "Biên độ góc nhỏ (không quá 10°), bỏ qua ma sát. Chu kì không phụ thuộc khối lượng.",
  },
  {
    id: "toc-do-truyen-song",
    grade: 11,
    topic: "song/bai-1-song-co-va-su-truyen-song",
    name: "Tốc độ truyền sóng",
    lines: [{ tex: "v=\\lambda f=\\frac{\\lambda}{T}" }],
    symbols: [
      { tex: "v", meaning: "tốc độ truyền sóng", unit: "m/s" },
      { tex: "\\lambda", meaning: "bước sóng", unit: "m" },
      { tex: "f", meaning: "tần số sóng", unit: "Hz" },
      { tex: "T", meaning: "chu kì sóng", unit: "s" },
    ],
    condition:
      "Sóng tuần hoàn. $v$ do môi trường quyết định, không phải tốc độ dao động của phần tử môi trường.",
  },
  {
    id: "phuong-trinh-song",
    grade: 11,
    topic: "song/bai-1-song-co-va-su-truyen-song",
    name: "Phương trình sóng",
    lines: [
      {
        tex: "u_M=A\\cos\\left(\\omega t+\\varphi_0-\\frac{2\\pi x}{\\lambda}\\right)",
      },
    ],
    symbols: [
      { tex: "u_M", meaning: "li độ của phần tử tại M", unit: "m" },
      { tex: "A", meaning: "biên độ sóng", unit: "m" },
      { tex: "\\omega", meaning: "tần số góc", unit: "rad/s" },
      { tex: "t", meaning: "thời điểm", unit: "s" },
      { tex: "\\varphi_0", meaning: "pha ban đầu của nguồn O", unit: "rad" },
      { tex: "x", meaning: "khoảng cách từ nguồn O đến M", unit: "m" },
      { tex: "\\lambda", meaning: "bước sóng", unit: "m" },
    ],
    condition:
      "Sóng hình sin truyền từ O đến M, biên độ coi như không đổi, nguồn dao động $u_O=A\\cos(\\omega t+\\varphi_0)$.",
  },
  {
    id: "do-lech-pha",
    grade: 11,
    topic: "song/bai-1-song-co-va-su-truyen-song",
    name: "Độ lệch pha giữa hai điểm",
    lines: [{ tex: "\\Delta\\varphi=\\frac{2\\pi d}{\\lambda}" }],
    symbols: [
      { tex: "\\Delta\\varphi", meaning: "độ lệch pha", unit: "rad" },
      { tex: "d", meaning: "khoảng cách giữa hai điểm", unit: "m" },
      { tex: "\\lambda", meaning: "bước sóng", unit: "m" },
    ],
    condition: "Hai điểm nằm trên cùng một phương truyền sóng.",
  },
  {
    id: "giao-thoa-song",
    grade: 11,
    topic: "song/bai-2-giao-thoa-song",
    name: "Cực đại và cực tiểu giao thoa",
    lines: [
      { label: "Cực đại", tex: "d_2-d_1=k\\lambda" },
      {
        label: "Cực tiểu",
        tex: "d_2-d_1=\\left(k+\\frac{1}{2}\\right)\\lambda",
      },
    ],
    symbols: [
      {
        tex: "d_1, d_2",
        meaning: "khoảng cách từ điểm đang xét đến hai nguồn",
        unit: "m",
      },
      { tex: "k", meaning: "số nguyên: 0, ±1, ±2…", unit: NO_UNIT },
      { tex: "\\lambda", meaning: "bước sóng", unit: "m" },
    ],
    condition:
      "Hai nguồn kết hợp cùng pha. Nếu ngược pha, hai điều kiện đổi chỗ.",
  },
  {
    id: "khoang-van",
    grade: 11,
    topic: "song/giao-thoa-anh-sang",
    name: "Khoảng vân và vị trí vân",
    lines: [
      { label: "Khoảng vân", tex: "i=\\frac{\\lambda D}{a}" },
      { label: "Vân sáng", tex: "x_{\\text{s}}=ki" },
      {
        label: "Vân tối",
        tex: "x_{\\text{t}}=\\left(k+\\frac{1}{2}\\right)i",
      },
    ],
    symbols: [
      { tex: "i", meaning: "khoảng vân", unit: "m" },
      { tex: "\\lambda", meaning: "bước sóng ánh sáng", unit: "m" },
      { tex: "D", meaning: "khoảng cách từ hai khe đến màn", unit: "m" },
      { tex: "a", meaning: "khoảng cách giữa hai khe", unit: "m" },
      {
        tex: "x_{\\text{s}}, x_{\\text{t}}",
        meaning: "vị trí vân sáng, vân tối tính từ vân trung tâm",
        unit: "m",
      },
      { tex: "k", meaning: "số nguyên: 0, ±1, ±2…", unit: NO_UNIT },
    ],
    condition:
      "Thí nghiệm Young với ánh sáng đơn sắc, $a$ rất nhỏ so với $D$, màn song song với mặt phẳng hai khe.",
  },
  {
    id: "song-dung",
    grade: 11,
    topic: "song/bai-3-song-dung",
    name: "Điều kiện có sóng dừng trên dây",
    lines: [
      { label: "Hai đầu cố định", tex: "l=k\\frac{\\lambda}{2}" },
      {
        label: "Một đầu cố định, một đầu tự do",
        tex: "l=(2k+1)\\frac{\\lambda}{4}",
      },
    ],
    symbols: [
      { tex: "l", meaning: "chiều dài dây", unit: "m" },
      { tex: "k", meaning: "số nguyên không âm", unit: NO_UNIT },
      { tex: "\\lambda", meaning: "bước sóng", unit: "m" },
    ],
    condition:
      "Hai đầu cố định: $k=1,2,3…$ là số bụng. Một đầu tự do: $k=0,1,2…$, số bụng là $k+1$.",
  },
  {
    id: "cuong-do-am",
    grade: 11,
    topic: "song/bai-4-song-am",
    name: "Cường độ âm",
    lines: [{ tex: "I=\\frac{P}{4\\pi r^2}" }],
    symbols: [
      { tex: "I", meaning: "cường độ âm", unit: "W/m²" },
      { tex: "P", meaning: "công suất của nguồn âm", unit: "W" },
      { tex: "r", meaning: "khoảng cách đến nguồn", unit: "m" },
    ],
    condition:
      "Nguồn điểm phát âm đều theo mọi hướng, môi trường không hấp thụ và không phản xạ âm.",
  },
  {
    id: "dinh-luat-coulomb",
    grade: 11,
    topic: "dien-truong/bai-1-dien-tich-dinh-luat-coulomb",
    name: "Định luật Coulomb",
    lines: [{ tex: "F=\\frac{k\\left|q_1q_2\\right|}{\\varepsilon r^2}" }],
    symbols: [
      { tex: "F", meaning: "độ lớn lực tương tác", unit: "N" },
      { tex: "k", meaning: "hằng số điện, bằng 9·10⁹", unit: "N·m²/C²" },
      { tex: "q_1, q_2", meaning: "hai điện tích", unit: "C" },
      {
        tex: "\\varepsilon",
        meaning: "hằng số điện môi; chân không và không khí: 1",
        unit: NO_UNIT,
      },
      { tex: "r", meaning: "khoảng cách giữa hai điện tích", unit: "m" },
    ],
    condition:
      "Hai điện tích điểm đứng yên trong môi trường điện môi đồng tính.",
  },
  {
    id: "cuong-do-dien-truong",
    grade: 11,
    topic: "dien-truong/bai-2-dien-truong-cuong-do-dien-truong",
    name: "Cường độ điện trường",
    lines: [{ tex: "E=\\frac{F}{\\left|q\\right|}" }],
    symbols: [
      { tex: "E", meaning: "cường độ điện trường", unit: "V/m" },
      { tex: "F", meaning: "độ lớn lực điện lên điện tích thử", unit: "N" },
      { tex: "q", meaning: "điện tích thử", unit: "C" },
    ],
    condition:
      "$E$ không phụ thuộc điện tích thử. $\\vec{E}$ cùng chiều $\\vec{F}$ khi $q>0$, ngược chiều khi $q<0$.",
  },
  {
    id: "dien-truong-dien-tich-diem",
    grade: 11,
    topic: "dien-truong/bai-2-dien-truong-cuong-do-dien-truong",
    name: "Điện trường của điện tích điểm",
    lines: [{ tex: "E=\\frac{k\\left|Q\\right|}{r^2}" }],
    symbols: [
      { tex: "E", meaning: "cường độ điện trường", unit: "V/m" },
      { tex: "k", meaning: "hằng số điện, bằng 9·10⁹", unit: "N·m²/C²" },
      { tex: "Q", meaning: "điện tích gây ra điện trường", unit: "C" },
      { tex: "r", meaning: "khoảng cách đến điện tích", unit: "m" },
    ],
    condition:
      "Điện tích điểm trong chân không hoặc không khí. $\\vec{E}$ hướng ra xa $Q>0$, hướng về $Q<0$.",
  },
  {
    id: "cong-luc-dien",
    grade: 11,
    topic: "dien-truong/bai-3-dien-the-hieu-dien-the",
    name: "Công của lực điện",
    lines: [{ tex: "A_{MN}=qEd" }],
    symbols: [
      {
        tex: "A_{MN}",
        meaning: "công khi điện tích đi từ M đến N",
        unit: "J",
      },
      { tex: "q", meaning: "điện tích di chuyển", unit: "C" },
      { tex: "E", meaning: "cường độ điện trường", unit: "V/m" },
      {
        tex: "d",
        meaning: "hình chiếu của MN lên hướng đường sức, có dấu",
        unit: "m",
      },
    ],
    condition: "Điện trường đều. Công không phụ thuộc hình dạng đường đi.",
  },
  {
    id: "hieu-dien-the",
    grade: 11,
    topic: "dien-truong/bai-3-dien-the-hieu-dien-the",
    name: "Điện thế và hiệu điện thế",
    lines: [
      { label: "Điện thế tại M", tex: "V_M=\\frac{W_M}{q}" },
      {
        label: "Hiệu điện thế",
        tex: "U_{MN}=V_M-V_N=\\frac{A_{MN}}{q}",
      },
    ],
    symbols: [
      { tex: "V_M, V_N", meaning: "điện thế tại M, tại N", unit: "V" },
      { tex: "W_M", meaning: "thế năng điện của q tại M", unit: "J" },
      { tex: "U_{MN}", meaning: "hiệu điện thế giữa M và N", unit: "V" },
      {
        tex: "A_{MN}",
        meaning: "công của lực điện khi q đi từ M đến N",
        unit: "J",
      },
      { tex: "q", meaning: "điện tích, lấy cả dấu", unit: "C" },
    ],
    condition:
      "Đúng với mọi điện trường tĩnh. Hiệu điện thế không phụ thuộc mốc điện thế.",
  },
  {
    id: "lien-he-e-u",
    grade: 11,
    topic: "dien-truong/bai-3-dien-the-hieu-dien-the",
    name: "Liên hệ cường độ điện trường và hiệu điện thế",
    lines: [{ tex: "E=\\frac{U}{d}" }],
    symbols: [
      { tex: "E", meaning: "cường độ điện trường", unit: "V/m" },
      { tex: "U", meaning: "hiệu điện thế giữa hai điểm", unit: "V" },
      {
        tex: "d",
        meaning: "khoảng cách hai điểm tính dọc theo đường sức",
        unit: "m",
      },
    ],
    condition: "Điện trường đều, ví dụ giữa hai bản phẳng song song.",
  },
  {
    id: "dien-dung",
    grade: 11,
    topic: "dien-truong/bai-4-tu-dien",
    name: "Điện dung của tụ điện",
    lines: [{ tex: "C=\\frac{Q}{U}" }],
    symbols: [
      { tex: "C", meaning: "điện dung", unit: "F" },
      { tex: "Q", meaning: "điện tích của tụ", unit: "C" },
      { tex: "U", meaning: "hiệu điện thế giữa hai bản", unit: "V" },
    ],
    condition: "$C$ do cấu tạo của tụ quyết định, không phụ thuộc $Q$ và $U$.",
  },
  {
    id: "ghep-tu-dien",
    grade: 11,
    topic: "dien-truong/bai-4-tu-dien",
    name: "Ghép tụ điện",
    lines: [
      {
        label: "Nối tiếp",
        tex: "\\frac{1}{C_{\\text{b}}}=\\frac{1}{C_1}+\\frac{1}{C_2}",
      },
      { label: "Song song", tex: "C_{\\text{b}}=C_1+C_2" },
    ],
    symbols: [
      { tex: "C_{\\text{b}}", meaning: "điện dung của bộ tụ", unit: "F" },
      { tex: "C_1, C_2", meaning: "điện dung từng tụ", unit: "F" },
    ],
    condition:
      "Nối tiếp: các tụ chưa tích điện trước khi ghép nên có cùng điện tích. Song song: cùng hiệu điện thế. Nhiều tụ thì cộng thêm số hạng.",
  },
  {
    id: "nang-luong-tu-dien",
    grade: 11,
    topic: "dien-truong/bai-4-tu-dien",
    name: "Năng lượng của tụ điện",
    lines: [
      {
        tex: "W=\\frac{1}{2}QU=\\frac{1}{2}CU^2=\\frac{Q^2}{2C}",
      },
    ],
    symbols: [
      { tex: "W", meaning: "năng lượng tích trữ trong tụ", unit: "J" },
      { tex: "Q", meaning: "điện tích của tụ", unit: "C" },
      { tex: "U", meaning: "hiệu điện thế giữa hai bản", unit: "V" },
      { tex: "C", meaning: "điện dung", unit: "F" },
    ],
    condition: "Tụ đã tích điện đến hiệu điện thế $U$.",
  },
  {
    id: "cuong-do-dong-dien",
    grade: 11,
    topic: "dong-dien/bai-1-dong-dien-khong-doi",
    name: "Cường độ dòng điện",
    lines: [{ tex: "I=\\frac{q}{t}" }],
    symbols: [
      { tex: "I", meaning: "cường độ dòng điện", unit: "A" },
      { tex: "q", meaning: "điện lượng qua tiết diện thẳng", unit: "C" },
      { tex: "t", meaning: "thời gian điện lượng đó đi qua", unit: "s" },
    ],
    condition:
      "Dòng điện không đổi. Nếu dòng điện thay đổi, công thức cho giá trị trung bình.",
  },
  {
    id: "van-toc-troi",
    grade: 11,
    topic: "dong-dien/bai-1-dong-dien-khong-doi",
    name: "Dòng điện trong kim loại và tốc độ trôi",
    lines: [{ tex: "I=neSv" }],
    symbols: [
      { tex: "I", meaning: "cường độ dòng điện", unit: "A" },
      { tex: "n", meaning: "mật độ electron tự do", unit: "m⁻³" },
      { tex: "e", meaning: "điện tích nguyên tố, 1,6·10⁻¹⁹", unit: "C" },
      { tex: "S", meaning: "tiết diện thẳng của dây", unit: "m²" },
      { tex: "v", meaning: "tốc độ trôi của electron", unit: "m/s" },
    ],
    condition: "Dây kim loại đồng chất, tiết diện đều.",
  },
  {
    id: "dinh-luat-ohm",
    grade: 11,
    topic: "dong-dien/bai-2-dien-tro-dinh-luat-ohm",
    name: "Định luật Ohm",
    lines: [{ tex: "I=\\frac{U}{R}" }],
    symbols: [
      { tex: "I", meaning: "cường độ dòng điện", unit: "A" },
      { tex: "U", meaning: "hiệu điện thế hai đầu vật dẫn", unit: "V" },
      { tex: "R", meaning: "điện trở", unit: "Ω" },
    ],
    condition:
      "Vật dẫn kim loại ở nhiệt độ không đổi, đoạn mạch không chứa nguồn điện.",
  },
  {
    id: "dien-tro-day-dan",
    grade: 11,
    topic: "dong-dien/bai-2-dien-tro-dinh-luat-ohm",
    name: "Điện trở của dây dẫn",
    lines: [{ tex: "R=\\rho\\frac{l}{S}" }],
    symbols: [
      { tex: "R", meaning: "điện trở của dây", unit: "Ω" },
      { tex: "\\rho", meaning: "điện trở suất của chất làm dây", unit: "Ω·m" },
      { tex: "l", meaning: "chiều dài dây", unit: "m" },
      { tex: "S", meaning: "tiết diện thẳng của dây", unit: "m²" },
    ],
    condition: "Dây đồng chất, tiết diện đều. $\\rho$ thay đổi theo nhiệt độ.",
  },
  {
    id: "ghep-dien-tro",
    grade: 11,
    topic: "dong-dien/bai-2-dien-tro-dinh-luat-ohm",
    name: "Ghép điện trở",
    lines: [
      { label: "Nối tiếp", tex: "R=R_1+R_2" },
      {
        label: "Song song",
        tex: "\\frac{1}{R}=\\frac{1}{R_1}+\\frac{1}{R_2}",
      },
    ],
    symbols: [
      { tex: "R", meaning: "điện trở tương đương", unit: "Ω" },
      { tex: "R_1, R_2", meaning: "từng điện trở", unit: "Ω" },
    ],
    condition:
      "Nối tiếp: cùng cường độ dòng điện. Song song: cùng hiệu điện thế. Nhiều điện trở thì cộng thêm số hạng.",
  },
  {
    id: "dien-nang-tieu-thu",
    grade: 11,
    topic: "dong-dien/bai-2-dien-tro-dinh-luat-ohm",
    name: "Điện năng tiêu thụ và công suất điện",
    lines: [
      { label: "Điện năng", tex: "A=UIt" },
      { label: "Công suất", tex: "P=UI" },
    ],
    symbols: [
      { tex: "A", meaning: "điện năng tiêu thụ", unit: "J" },
      { tex: "P", meaning: "công suất điện", unit: "W" },
      { tex: "U", meaning: "hiệu điện thế hai đầu đoạn mạch", unit: "V" },
      { tex: "I", meaning: "cường độ dòng điện", unit: "A" },
      { tex: "t", meaning: "thời gian dòng điện chạy", unit: "s" },
    ],
    condition: "Dòng điện không đổi. 1 kWh = 3,6·10⁶ J.",
  },
  {
    id: "dinh-luat-joule-lenz",
    grade: 11,
    topic: "dong-dien/bai-2-dien-tro-dinh-luat-ohm",
    name: "Nhiệt lượng tỏa ra trên điện trở",
    lines: [
      { label: "Nhiệt lượng", tex: "Q=I^2Rt" },
      { label: "Công suất tỏa nhiệt", tex: "P=I^2R=\\frac{U^2}{R}" },
    ],
    symbols: [
      { tex: "Q", meaning: "nhiệt lượng tỏa ra", unit: "J" },
      { tex: "P", meaning: "công suất tỏa nhiệt", unit: "W" },
      { tex: "I", meaning: "cường độ dòng điện", unit: "A" },
      { tex: "R", meaning: "điện trở", unit: "Ω" },
      { tex: "U", meaning: "hiệu điện thế hai đầu điện trở", unit: "V" },
      { tex: "t", meaning: "thời gian dòng điện chạy", unit: "s" },
    ],
    condition: "Dòng điện không đổi qua điện trở, vật dẫn đứng yên.",
  },
  {
    id: "suat-dien-dong",
    grade: 11,
    topic: "dong-dien/bai-3-nguon-dien",
    name: "Suất điện động của nguồn",
    lines: [{ tex: "\\mathcal{E}=\\frac{A}{q}" }],
    symbols: [
      { tex: "\\mathcal{E}", meaning: "suất điện động", unit: "V" },
      { tex: "A", meaning: "công của lực lạ trong nguồn", unit: "J" },
      { tex: "q", meaning: "điện tích dương được dịch chuyển", unit: "C" },
    ],
    condition:
      "Lực lạ đưa điện tích dương từ cực âm đến cực dương bên trong nguồn.",
  },
  {
    id: "ohm-toan-mach",
    grade: 11,
    topic: "dong-dien/bai-3-nguon-dien",
    name: "Định luật Ohm cho toàn mạch",
    lines: [
      { tex: "I=\\frac{\\mathcal{E}}{R+r}" },
      { label: "Hiệu điện thế hai cực nguồn", tex: "U=\\mathcal{E}-Ir" },
    ],
    symbols: [
      { tex: "I", meaning: "cường độ dòng điện trong mạch", unit: "A" },
      { tex: "\\mathcal{E}", meaning: "suất điện động của nguồn", unit: "V" },
      { tex: "R", meaning: "điện trở mạch ngoài", unit: "Ω" },
      { tex: "r", meaning: "điện trở trong của nguồn", unit: "Ω" },
      { tex: "U", meaning: "hiệu điện thế giữa hai cực nguồn", unit: "V" },
    ],
    condition:
      "Mạch kín gồm một nguồn đang phát điện và mạch ngoài chỉ có điện trở.",
  },
];
