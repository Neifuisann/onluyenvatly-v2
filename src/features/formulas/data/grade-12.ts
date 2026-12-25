import { type Formula, NO_UNIT } from "../domain/types";

/** Grade 12, in the order of the 2018 programme. */
export const grade12: Formula[] = [
  {
    id: "dinh-luat-1-nhiet-dong",
    grade: 12,
    topic: "vat-li-nhiet/noi-nang-dinh-luat-1",
    name: "Định luật I nhiệt động lực học",
    lines: [{ tex: "\\Delta U=A+Q" }],
    symbols: [
      { tex: "\\Delta U", meaning: "độ biến thiên nội năng", unit: "J" },
      { tex: "A", meaning: "công hệ nhận được", unit: "J" },
      { tex: "Q", meaning: "nhiệt lượng hệ nhận được", unit: "J" },
    ],
    condition:
      "Quy ước dấu: hệ nhận công $A>0$, thực hiện công $A<0$; nhận nhiệt $Q>0$, tỏa nhiệt $Q<0$.",
  },
  {
    id: "nhiet-do-kelvin",
    grade: 12,
    topic: "vat-li-nhiet/nhiet-do-thang-nhiet-do",
    name: "Đổi nhiệt độ Celsius sang Kelvin",
    lines: [{ tex: "T=t+273" }],
    symbols: [
      { tex: "T", meaning: "nhiệt độ theo thang Kelvin", unit: "K" },
      { tex: "t", meaning: "nhiệt độ theo thang Celsius", unit: "°C" },
    ],
    condition:
      "Lấy gần đúng, chính xác là 273,15. Độ biến thiên thì bằng nhau: $\\Delta T=\\Delta t$.",
  },
  {
    id: "nhiet-dung-rieng",
    grade: 12,
    topic: "vat-li-nhiet/nhiet-dung-rieng",
    name: "Nhiệt lượng làm thay đổi nhiệt độ",
    lines: [{ tex: "Q=mc\\Delta T" }],
    symbols: [
      { tex: "Q", meaning: "nhiệt lượng vật nhận vào", unit: "J" },
      { tex: "m", meaning: "khối lượng của vật", unit: "kg" },
      { tex: "c", meaning: "nhiệt dung riêng", unit: "J/(kg·K)" },
      {
        tex: "\\Delta T",
        meaning: "độ biến thiên nhiệt độ (tính theo °C cũng được)",
        unit: "K",
      },
    ],
    condition: "Vật không chuyển thể trong quá trình đó.",
  },
  {
    id: "nhiet-chuyen-the",
    grade: 12,
    topic: "vat-li-nhiet/nhiet-nong-chay-nhiet-hoa-hoi",
    name: "Nhiệt lượng khi chuyển thể",
    lines: [
      { label: "Nóng chảy", tex: "Q=\\lambda m" },
      { label: "Hóa hơi", tex: "Q=Lm" },
    ],
    symbols: [
      { tex: "Q", meaning: "nhiệt lượng cần cung cấp", unit: "J" },
      { tex: "\\lambda", meaning: "nhiệt nóng chảy riêng", unit: "J/kg" },
      { tex: "L", meaning: "nhiệt hóa hơi riêng", unit: "J/kg" },
      { tex: "m", meaning: "khối lượng chất đã chuyển thể", unit: "kg" },
    ],
    condition:
      "Nhiệt độ giữ không đổi trong lúc chuyển thể. Khi đông đặc hay ngưng tụ, chất tỏa ra đúng nhiệt lượng này.",
  },
  {
    id: "so-mol",
    grade: 12,
    topic: "khi-li-tuong/thuyet-dong-hoc-phan-tu-chat-khi",
    name: "Số mol",
    lines: [{ tex: "n=\\frac{m}{M}=\\frac{N}{N_{\\text{A}}}" }],
    symbols: [
      { tex: "n", meaning: "số mol", unit: "mol" },
      { tex: "m", meaning: "khối lượng chất", unit: "kg" },
      { tex: "M", meaning: "khối lượng mol", unit: "kg/mol" },
      { tex: "N", meaning: "số phân tử", unit: NO_UNIT },
      {
        tex: "N_{\\text{A}}",
        meaning: "số Avogadro, 6,02·10²³",
        unit: "mol⁻¹",
      },
    ],
    condition:
      "$m$ và $M$ dùng cùng đơn vị khối lượng: g với g/mol, kg với kg/mol.",
  },
  {
    id: "dinh-luat-boyle",
    grade: 12,
    topic: "khi-li-tuong/dinh-luat-boyle-charles",
    name: "Định luật Boyle (đẳng nhiệt)",
    lines: [{ tex: "p_1V_1=p_2V_2" }],
    symbols: [
      { tex: "p_1, p_2", meaning: "áp suất ở trạng thái 1, 2", unit: "Pa" },
      { tex: "V_1, V_2", meaning: "thể tích ở trạng thái 1, 2", unit: "m³" },
    ],
    condition:
      "Lượng khí lí tưởng và nhiệt độ không đổi. Hai vế cùng đơn vị là đủ.",
  },
  {
    id: "dinh-luat-charles",
    grade: 12,
    topic: "khi-li-tuong/dinh-luat-boyle-charles",
    name: "Định luật Charles (đẳng áp)",
    lines: [{ tex: "\\frac{V_1}{T_1}=\\frac{V_2}{T_2}" }],
    symbols: [
      { tex: "V_1, V_2", meaning: "thể tích ở trạng thái 1, 2", unit: "m³" },
      {
        tex: "T_1, T_2",
        meaning: "nhiệt độ tuyệt đối ở trạng thái 1, 2",
        unit: "K",
      },
    ],
    condition:
      "Lượng khí lí tưởng và áp suất không đổi. Nhiệt độ phải tính bằng kelvin.",
  },
  {
    id: "qua-trinh-dang-tich",
    grade: 12,
    topic: "khi-li-tuong/dinh-luat-boyle-charles",
    name: "Quá trình đẳng tích",
    lines: [{ tex: "\\frac{p_1}{T_1}=\\frac{p_2}{T_2}" }],
    symbols: [
      { tex: "p_1, p_2", meaning: "áp suất ở trạng thái 1, 2", unit: "Pa" },
      {
        tex: "T_1, T_2",
        meaning: "nhiệt độ tuyệt đối ở trạng thái 1, 2",
        unit: "K",
      },
    ],
    condition:
      "Lượng khí lí tưởng và thể tích không đổi. Nhiệt độ phải tính bằng kelvin.",
  },
  {
    id: "phuong-trinh-trang-thai",
    grade: 12,
    topic: "khi-li-tuong/phuong-trinh-trang-thai",
    name: "Phương trình trạng thái của một lượng khí",
    lines: [{ tex: "\\frac{p_1V_1}{T_1}=\\frac{p_2V_2}{T_2}" }],
    symbols: [
      { tex: "p_1, p_2", meaning: "áp suất ở trạng thái 1, 2", unit: "Pa" },
      { tex: "V_1, V_2", meaning: "thể tích ở trạng thái 1, 2", unit: "m³" },
      {
        tex: "T_1, T_2",
        meaning: "nhiệt độ tuyệt đối ở trạng thái 1, 2",
        unit: "K",
      },
    ],
    condition:
      "Khí lí tưởng, lượng khí không đổi. Bơm thêm hay rò rỉ thì dùng $pV=nRT$ cho từng trạng thái.",
  },
  {
    id: "phuong-trinh-clapeyron",
    grade: 12,
    topic: "khi-li-tuong/phuong-trinh-trang-thai",
    name: "Phương trình Clapeyron",
    lines: [{ tex: "pV=nRT" }],
    symbols: [
      { tex: "p", meaning: "áp suất khí", unit: "Pa" },
      { tex: "V", meaning: "thể tích khí", unit: "m³" },
      { tex: "n", meaning: "số mol khí", unit: "mol" },
      { tex: "R", meaning: "hằng số khí lí tưởng, 8,31", unit: "J/(mol·K)" },
      { tex: "T", meaning: "nhiệt độ tuyệt đối", unit: "K" },
    ],
    condition:
      "Khí lí tưởng ở trạng thái cân bằng, mọi đại lượng theo đơn vị SI.",
  },
  {
    id: "ap-suat-phan-tu",
    grade: 12,
    topic: "khi-li-tuong/ap-suat-dong-nang-phan-tu",
    name: "Áp suất khí theo mô hình phân tử",
    lines: [
      { tex: "p=\\frac{1}{3}\\frac{Nm_0\\overline{v^2}}{V}" },
      {
        label: "Theo động năng",
        tex: "p=\\frac{2}{3}\\mu\\overline{W_{\\text{đ}}}",
      },
    ],
    symbols: [
      { tex: "p", meaning: "áp suất khí", unit: "Pa" },
      { tex: "N", meaning: "số phân tử khí", unit: NO_UNIT },
      { tex: "m_0", meaning: "khối lượng một phân tử", unit: "kg" },
      {
        tex: "\\overline{v^2}",
        meaning: "trung bình của bình phương tốc độ phân tử",
        unit: "m²/s²",
      },
      { tex: "V", meaning: "thể tích khí", unit: "m³" },
      {
        tex: "\\mu",
        meaning: "mật độ phân tử: số phân tử trong 1 m³",
        unit: "m⁻³",
      },
      {
        tex: "\\overline{W_{\\text{đ}}}",
        meaning: "động năng tịnh tiến trung bình của phân tử",
        unit: "J",
      },
    ],
    condition: "Khí lí tưởng ở trạng thái cân bằng.",
  },
  {
    id: "dong-nang-phan-tu",
    grade: 12,
    topic: "khi-li-tuong/ap-suat-dong-nang-phan-tu",
    name: "Động năng trung bình của phân tử khí",
    lines: [{ tex: "\\overline{W_{\\text{đ}}}=\\frac{3}{2}kT" }],
    symbols: [
      {
        tex: "\\overline{W_{\\text{đ}}}",
        meaning: "động năng tịnh tiến trung bình của phân tử",
        unit: "J",
      },
      { tex: "k", meaning: "hằng số Boltzmann, 1,38·10⁻²³", unit: "J/K" },
      { tex: "T", meaning: "nhiệt độ tuyệt đối", unit: "K" },
    ],
    condition: "Khí lí tưởng. Kết quả không phụ thuộc loại khí.",
  },
  {
    id: "luc-tu",
    grade: 12,
    topic: "tu-truong/luc-tu-cam-ung-tu",
    name: "Lực từ lên đoạn dây dẫn",
    lines: [{ tex: "F=BIL\\sin\\theta" }],
    symbols: [
      { tex: "F", meaning: "độ lớn lực từ", unit: "N" },
      { tex: "B", meaning: "cảm ứng từ", unit: "T" },
      { tex: "I", meaning: "cường độ dòng điện", unit: "A" },
      { tex: "L", meaning: "chiều dài đoạn dây trong từ trường", unit: "m" },
      {
        tex: "\\theta",
        meaning: "góc giữa cảm ứng từ và chiều dòng điện",
        unit: "độ hoặc rad",
      },
    ],
    condition:
      "Đoạn dây thẳng đặt trong từ trường đều. Chiều: quy tắc bàn tay trái.",
  },
  {
    id: "tu-thong",
    grade: 12,
    topic: "tu-truong/tu-thong-cam-ung-dien-tu",
    name: "Từ thông qua khung dây",
    lines: [{ tex: "\\Phi=NBS\\cos\\alpha" }],
    symbols: [
      { tex: "\\Phi", meaning: "từ thông qua khung", unit: "Wb" },
      { tex: "N", meaning: "số vòng dây", unit: NO_UNIT },
      { tex: "B", meaning: "cảm ứng từ", unit: "T" },
      { tex: "S", meaning: "diện tích mỗi vòng dây", unit: "m²" },
      {
        tex: "\\alpha",
        meaning: "góc giữa cảm ứng từ và pháp tuyến của khung",
        unit: "độ hoặc rad",
      },
    ],
    condition:
      "Khung phẳng trong từ trường đều. Đề cho góc $\\beta$ với mặt phẳng khung thì $\\alpha=90^\\circ-\\beta$.",
  },
  {
    id: "dinh-luat-faraday",
    grade: 12,
    topic: "tu-truong/tu-thong-cam-ung-dien-tu",
    name: "Suất điện động cảm ứng",
    lines: [{ tex: "e_{\\text{c}}=-\\frac{\\Delta\\Phi}{\\Delta t}" }],
    symbols: [
      {
        tex: "e_{\\text{c}}",
        meaning: "suất điện động cảm ứng (trung bình)",
        unit: "V",
      },
      {
        tex: "\\Delta\\Phi",
        meaning: "độ biến thiên từ thông qua cả khung",
        unit: "Wb",
      },
      { tex: "\\Delta t", meaning: "thời gian từ thông biến thiên", unit: "s" },
    ],
    condition:
      "Từ thông qua mạch biến thiên. Dấu trừ thể hiện định luật Lenz. $\\Phi$ đã tính cho cả $N$ vòng.",
  },
  {
    id: "suat-dien-dong-cuc-dai",
    grade: 12,
    topic: "tu-truong/dai-cuong-dong-dien-xoay-chieu",
    name: "Suất điện động cực đại của khung dây quay",
    lines: [{ tex: "E_0=NBS\\omega" }],
    symbols: [
      { tex: "E_0", meaning: "suất điện động cực đại", unit: "V" },
      { tex: "N", meaning: "số vòng dây", unit: NO_UNIT },
      { tex: "B", meaning: "cảm ứng từ", unit: "T" },
      { tex: "S", meaning: "diện tích mỗi vòng dây", unit: "m²" },
      { tex: "\\omega", meaning: "tốc độ góc của khung", unit: "rad/s" },
    ],
    condition:
      "Khung quay đều trong từ trường đều, trục quay vuông góc với đường sức từ.",
  },
  {
    id: "gia-tri-hieu-dung",
    grade: 12,
    topic: "tu-truong/dai-cuong-dong-dien-xoay-chieu",
    name: "Giá trị hiệu dụng",
    lines: [
      { label: "Cường độ dòng điện", tex: "I=\\frac{I_0}{\\sqrt{2}}" },
      { label: "Điện áp", tex: "U=\\frac{U_0}{\\sqrt{2}}" },
    ],
    symbols: [
      { tex: "I", meaning: "cường độ hiệu dụng", unit: "A" },
      { tex: "I_0", meaning: "cường độ cực đại", unit: "A" },
      { tex: "U", meaning: "điện áp hiệu dụng", unit: "V" },
      { tex: "U_0", meaning: "điện áp cực đại", unit: "V" },
    ],
    condition:
      "Dòng điện xoay chiều hình sin. Đồng hồ đo chỉ giá trị hiệu dụng.",
  },
  {
    id: "may-bien-ap",
    grade: 12,
    topic: "tu-truong/may-bien-ap-truyen-tai-dien-nang",
    name: "Máy biến áp lí tưởng",
    lines: [
      {
        tex: "\\frac{U_1}{U_2}=\\frac{N_1}{N_2}=\\frac{I_2}{I_1}",
      },
    ],
    symbols: [
      {
        tex: "U_1, U_2",
        meaning: "điện áp hiệu dụng hai đầu cuộn sơ cấp, thứ cấp",
        unit: "V",
      },
      {
        tex: "N_1, N_2",
        meaning: "số vòng cuộn sơ cấp, thứ cấp",
        unit: NO_UNIT,
      },
      {
        tex: "I_1, I_2",
        meaning: "cường độ hiệu dụng cuộn sơ cấp, thứ cấp",
        unit: "A",
      },
    ],
    condition:
      "Bỏ qua mọi hao phí. Tỉ số dòng điện chỉ dùng khi cuộn thứ cấp nối với tải.",
  },
  {
    id: "hao-phi-truyen-tai",
    grade: 12,
    topic: "tu-truong/may-bien-ap-truyen-tai-dien-nang",
    name: "Công suất hao phí trên đường dây",
    lines: [{ tex: "\\Delta P=\\frac{P^2R}{U^2}" }],
    symbols: [
      { tex: "\\Delta P", meaning: "công suất hao phí", unit: "W" },
      { tex: "P", meaning: "công suất truyền đi", unit: "W" },
      { tex: "R", meaning: "điện trở tổng cộng của đường dây", unit: "Ω" },
      { tex: "U", meaning: "điện áp hiệu dụng ở nơi truyền đi", unit: "V" },
    ],
    condition:
      "Coi hệ số công suất bằng 1. Tăng $U$ lên $n$ lần thì hao phí giảm $n^2$ lần.",
  },
  {
    id: "he-thuc-einstein",
    grade: 12,
    topic: "hat-nhan-nguyen-tu/bai-2-nang-luong-lien-ket-hat-nhan",
    name: "Hệ thức Einstein",
    lines: [{ tex: "E=mc^2" }],
    symbols: [
      { tex: "E", meaning: "năng lượng ứng với khối lượng m", unit: "J" },
      { tex: "m", meaning: "khối lượng", unit: "kg" },
      {
        tex: "c",
        meaning: "tốc độ ánh sáng trong chân không, 3·10⁸",
        unit: "m/s",
      },
    ],
    condition: "Khối lượng 1 u ứng với năng lượng 931,5 MeV.",
  },
  {
    id: "do-hut-khoi",
    grade: 12,
    topic: "hat-nhan-nguyen-tu/bai-2-nang-luong-lien-ket-hat-nhan",
    name: "Độ hụt khối",
    lines: [
      {
        tex: "\\Delta m=Zm_{\\text{p}}+(A-Z)m_{\\text{n}}-m_{\\text{hn}}",
      },
    ],
    symbols: [
      { tex: "\\Delta m", meaning: "độ hụt khối", unit: "kg" },
      { tex: "Z", meaning: "số proton", unit: NO_UNIT },
      { tex: "A", meaning: "số khối (số nucleon)", unit: NO_UNIT },
      {
        tex: "m_{\\text{p}}, m_{\\text{n}}",
        meaning: "khối lượng proton, neutron",
        unit: "kg",
      },
      { tex: "m_{\\text{hn}}", meaning: "khối lượng hạt nhân", unit: "kg" },
    ],
    condition:
      "Dùng khối lượng hạt nhân, không phải khối lượng nguyên tử. Thường tính theo u: 1 u = 1,66054·10⁻²⁷ kg.",
  },
  {
    id: "nang-luong-lien-ket",
    grade: 12,
    topic: "hat-nhan-nguyen-tu/bai-2-nang-luong-lien-ket-hat-nhan",
    name: "Năng lượng liên kết",
    lines: [
      { tex: "W_{\\text{lk}}=\\Delta mc^2" },
      {
        label: "Năng lượng liên kết riêng",
        tex: "\\varepsilon=\\frac{W_{\\text{lk}}}{A}",
      },
    ],
    symbols: [
      { tex: "W_{\\text{lk}}", meaning: "năng lượng liên kết", unit: "J" },
      { tex: "\\Delta m", meaning: "độ hụt khối", unit: "kg" },
      { tex: "c", meaning: "tốc độ ánh sáng trong chân không", unit: "m/s" },
      {
        tex: "\\varepsilon",
        meaning: "năng lượng liên kết riêng, tính cho một nucleon",
        unit: "J",
      },
      { tex: "A", meaning: "số khối", unit: NO_UNIT },
    ],
    condition:
      "$\\Delta m$ tính theo u thì $W_{\\text{lk}}=931{,}5\\,\\Delta m$ (MeV). $\\varepsilon$ càng lớn, hạt nhân càng bền.",
  },
  {
    id: "nang-luong-phan-ung",
    grade: 12,
    topic: "hat-nhan-nguyen-tu/bai-4-phan-ung-hat-nhan",
    name: "Năng lượng của phản ứng hạt nhân",
    lines: [{ tex: "Q=(m_{\\text{trước}}-m_{\\text{sau}})c^2" }],
    symbols: [
      { tex: "Q", meaning: "năng lượng của phản ứng", unit: "J" },
      {
        tex: "m_{\\text{trước}}, m_{\\text{sau}}",
        meaning: "tổng khối lượng các hạt trước, sau phản ứng",
        unit: "kg",
      },
      { tex: "c", meaning: "tốc độ ánh sáng trong chân không", unit: "m/s" },
    ],
    condition:
      "$Q>0$: phản ứng tỏa năng lượng. $Q<0$: phản ứng thu năng lượng.",
  },
  {
    id: "dinh-luat-phong-xa",
    grade: 12,
    topic: "hat-nhan-nguyen-tu/bai-3-phong-xa",
    name: "Định luật phóng xạ",
    lines: [
      { tex: "N=N_0e^{-\\lambda t}=N_0\\cdot2^{-\\frac{t}{T}}" },
      { label: "Hằng số phóng xạ", tex: "\\lambda=\\frac{\\ln2}{T}" },
    ],
    symbols: [
      {
        tex: "N",
        meaning: "số hạt nhân còn lại sau thời gian t",
        unit: NO_UNIT,
      },
      { tex: "N_0", meaning: "số hạt nhân ban đầu", unit: NO_UNIT },
      { tex: "\\lambda", meaning: "hằng số phóng xạ", unit: "s⁻¹" },
      { tex: "t", meaning: "thời gian phân rã", unit: "s" },
      { tex: "T", meaning: "chu kì bán rã", unit: "s" },
      {
        tex: "e",
        meaning: "cơ số của logarit tự nhiên, khoảng 2,718",
        unit: NO_UNIT,
      },
    ],
    condition:
      "Mẫu có rất nhiều hạt nhân. $t$ và $T$ cùng đơn vị là đủ nếu dùng dạng $2^{-\\frac{t}{T}}$.",
  },
  {
    id: "do-phong-xa",
    grade: 12,
    topic: "hat-nhan-nguyen-tu/bai-3-phong-xa",
    name: "Độ phóng xạ",
    lines: [{ tex: "H=\\lambda N" }],
    symbols: [
      { tex: "H", meaning: "độ phóng xạ", unit: "Bq" },
      { tex: "\\lambda", meaning: "hằng số phóng xạ", unit: "s⁻¹" },
      { tex: "N", meaning: "số hạt nhân đang có", unit: NO_UNIT },
    ],
    condition:
      "$\\lambda$ phải tính theo giây. $H$ giảm theo cùng quy luật với $N$.",
  },
  {
    id: "tong-tro",
    grade: 12,
    topic: "chuyen-de/cac-mach-dien-xoay-chieu",
    name: "Tổng trở của mạch RLC nối tiếp",
    lines: [
      { label: "Cảm kháng", tex: "Z_L=\\omega L" },
      { label: "Dung kháng", tex: "Z_C=\\frac{1}{\\omega C}" },
      { label: "Tổng trở", tex: "Z=\\sqrt{R^2+(Z_L-Z_C)^2}" },
    ],
    symbols: [
      { tex: "Z_L, Z_C", meaning: "cảm kháng, dung kháng", unit: "Ω" },
      { tex: "Z", meaning: "tổng trở", unit: "Ω" },
      { tex: "R", meaning: "điện trở", unit: "Ω" },
      { tex: "\\omega", meaning: "tần số góc của dòng điện", unit: "rad/s" },
      { tex: "L", meaning: "độ tự cảm", unit: "H" },
      { tex: "C", meaning: "điện dung", unit: "F" },
    ],
    condition:
      "Dòng điện xoay chiều hình sin, cuộn dây thuần cảm. Định luật Ohm: $I=\\frac{U}{Z}$.",
  },
  {
    id: "cong-suat-xoay-chieu",
    grade: 12,
    topic: "chuyen-de/cong-suat-dien-xoay-chieu",
    name: "Công suất điện xoay chiều",
    lines: [
      { tex: "P=UI\\cos\\varphi" },
      { label: "Hệ số công suất", tex: "\\cos\\varphi=\\frac{R}{Z}" },
    ],
    symbols: [
      { tex: "P", meaning: "công suất tiêu thụ trung bình", unit: "W" },
      { tex: "U", meaning: "điện áp hiệu dụng", unit: "V" },
      { tex: "I", meaning: "cường độ hiệu dụng", unit: "A" },
      { tex: "\\varphi", meaning: "độ lệch pha giữa u và i", unit: "rad" },
      { tex: "R", meaning: "điện trở của mạch", unit: "Ω" },
      { tex: "Z", meaning: "tổng trở của mạch", unit: "Ω" },
    ],
    condition:
      "Công thức $\\cos\\varphi=\\frac{R}{Z}$ dùng cho mạch RLC nối tiếp.",
  },
];
