// The theory pages in the order of the 2018 programme (B-17). The text of a page
// is the .mdx file at <grade>/<chapter>/<topic>. Moving or renaming one? Add its
// old address to `movedFrom`, so shared links keep working.
import type { MaterialCatalog } from "@/features/materials/domain/types";

export const catalog: MaterialCatalog = [
  {
    grade: 10,
    chapters: [
      {
        slug: "mo-dau",
        title: "Mở đầu",
        description: "Đo lường và sai số trong Vật lí",
        topics: [
          {
            slug: "phep-do-va-sai-so",
            title: "Phép đo và sai số",
            description:
              "Cách ghi kết quả đo, tính sai số tuyệt đối, sai số tương đối và sai số của đại lượng đo gián tiếp.",
            subtopics: [
              "Phép đo",
              "Sai số tuyệt đối",
              "Sai số tương đối",
              "Ghi kết quả đo",
            ],
          },
        ],
        links: [],
      },
      {
        slug: "chuyen-dong",
        title: "Động học",
        description: "Mô tả chuyển động của vật",
        topics: [
          {
            slug: "do-dich-chuyen-va-van-toc",
            title: "Độ dịch chuyển, tốc độ và vận tốc",
            description:
              "Phân biệt quãng đường với độ dịch chuyển, tốc độ với vận tốc, và đọc đồ thị độ dịch chuyển – thời gian.",
            subtopics: [
              "Độ dịch chuyển",
              "Tốc độ trung bình",
              "Vận tốc",
              "Đồ thị d – t",
            ],
          },
          {
            slug: "chuyen-dong-thang-deu",
            title: "Chuyển động thẳng đều",
            description:
              "Tốc độ trung bình của một vật được định nghĩa bằng thương số giữa quãng đường đi được và thời gian để đi hết quãng đường đó.",
            subtopics: [
              "Vận tốc",
              "Quãng đường",
              "Phương trình chuyển động",
              "Đồ thị",
            ],
            legacyPaths: ["grade10/motion_kinematics/chuyen_dong_thang_deu"],
          },
          {
            slug: "chuyen-dong-bien-doi-deu",
            title: "Chuyển động thẳng biến đổi đều",
            description:
              "Vận tốc tức thời tại một thời điểm là đại lượng đặc trưng cho chiều và độ nhanh chậm của chuyển động tại thời điểm đó.",
            subtopics: [
              "Gia tốc",
              "Công thức chuyển động",
              "Nhanh dần đều",
              "Chậm dần đều",
            ],
            legacyPaths: ["grade10/motion_kinematics/chuyen_dong_bien_doi_deu"],
          },
          {
            slug: "roi-tu-do",
            title: "Sự rơi tự do",
            description:
              "Tại một nơi trên Trái Đất và ở gần mặt đất, mọi vật đều rơi tự do với cùng một gia tốc g.",
            subtopics: ["Gia tốc trọng trường", "Thả rơi", "Ném thẳng đứng"],
            legacyPaths: ["grade10/motion_kinematics/roi_tu_do"],
          },
          {
            slug: "chuyen-dong-nem",
            title: "Chuyển động ném",
            description:
              "Tách chuyển động ném ngang và ném xiên thành hai thành phần để tìm tầm xa, tầm cao và thời gian bay.",
            subtopics: ["Ném ngang", "Ném xiên", "Tầm xa", "Tầm cao"],
          },
          {
            slug: "tinh-tuong-doi-cua-chuyen-dong",
            title: "Tính tương đối của chuyển động",
            description: "Tính tương đối của chuyển động",
            subtopics: [],
            legacyPaths: [
              "grade10/motion_kinematics/tinh_tuong_doi_cua_chuyen_dong",
            ],
          },
        ],
        links: [],
      },
      {
        slug: "luc-va-dong-luc-hoc",
        title: "Động lực học",
        description: "Nguyên nhân làm thay đổi chuyển động",
        topics: [
          {
            slug: "luc-va-dinh-luat-newton",
            title: "Lực và Ba định luật Newton",
            description: "Lực và Ba định luật Newton",
            subtopics: [
              "Định luật I Newton",
              "Định luật II Newton",
              "Định luật III Newton",
              "Phương pháp giải",
            ],
            legacyPaths: ["grade10/forces_dynamics/luc_va_dinh_luat_newton"],
          },
          {
            slug: "cac-loai-luc",
            title: "Các loại lực",
            description: "Các loại lực",
            subtopics: [
              "Trọng lực",
              "Lực ma sát",
              "Lực đàn hồi",
              "Lực hướng tâm",
              "Lực căng dây",
            ],
            legacyPaths: ["grade10/forces_dynamics/cac_loai_luc"],
          },
          {
            slug: "can-bang-luc-moment-luc",
            title: "Cân bằng lực và moment lực",
            description:
              "Tổng hợp, phân tích lực; moment lực, quy tắc moment và điều kiện cân bằng của vật rắn.",
            subtopics: [
              "Tổng hợp lực",
              "Phân tích lực",
              "Moment lực",
              "Ngẫu lực",
            ],
          },
          {
            slug: "ap-suat-chat-long",
            title: "Khối lượng riêng và áp suất chất lỏng",
            description:
              "Khối lượng riêng, áp suất, độ chênh áp suất trong chất lỏng và lực đẩy Archimedes.",
            subtopics: [
              "Khối lượng riêng",
              "Áp suất",
              "Áp suất chất lỏng",
              "Lực đẩy Archimedes",
            ],
          },
        ],
        links: [],
      },
      {
        slug: "nang-luong",
        title: "Công, năng lượng, công suất",
        description: "Công, công suất và các dạng năng lượng cơ học",
        topics: [
          {
            slug: "cong-va-cong-suat",
            title: "Công và Công suất",
            description: "Công và Công suất",
            subtopics: ["Công cơ học", "Công suất", "Hiệu suất"],
            legacyPaths: ["grade10/energy/cong_va_cong_suat"],
          },
          {
            slug: "dong-nang-the-nang",
            title: "Động năng và Thế năng",
            description: "Động năng và Thế năng",
            subtopics: [
              "Động năng",
              "Thế năng trọng trường",
              "Thế năng đàn hồi",
              "Định lý động năng",
            ],
            legacyPaths: ["grade10/energy/dong_nang_the_nang"],
          },
          {
            slug: "co-nang-bao-toan",
            title: "Cơ năng và Định luật bảo toàn",
            description:
              "Cơ năng có đơn vị là Jun (J), giống như động năng và thế năng.",
            subtopics: ["Cơ năng", "Bảo toàn cơ năng", "Biến đổi năng lượng"],
            legacyPaths: ["grade10/energy/co_nang_bao_toan"],
          },
        ],
        links: [],
      },
      {
        slug: "dong-luong",
        title: "Động lượng",
        description: "Động lượng, xung lượng và va chạm",
        topics: [
          {
            slug: "dong-luong-xung-luong",
            title: "Động lượng và Xung lượng",
            description: "Động lượng và Xung lượng",
            subtopics: [
              "Khái niệm động lượng",
              "Xung lượng của lực",
              "Định lý động lượng - xung lượng",
            ],
            legacyPaths: ["grade10/momentum/dong_luong_xung_luong"],
          },
          {
            slug: "bao-toan-dong-luong",
            title: "Định luật bảo toàn động lượng",
            description: "Định luật bảo toàn động lượng",
            subtopics: [
              "Hệ kín",
              "Bảo toàn động lượng",
              "Chuyển động phản lực",
              "Nổ và bắn",
            ],
            legacyPaths: ["grade10/momentum/bao_toan_dong_luong"],
          },
          {
            slug: "va-cham",
            title: "Va chạm",
            description: "Va chạm",
            subtopics: [
              "Va chạm đàn hồi",
              "Va chạm không đàn hồi",
              "Va chạm mềm",
              "Con lắc thử đạn",
            ],
            legacyPaths: ["grade10/momentum/va_cham"],
          },
        ],
        links: [],
      },
      {
        slug: "chuyen-dong-tron",
        title: "Chuyển động tròn",
        description: "Chuyển động tròn đều và gia tốc hướng tâm",
        topics: [
          {
            slug: "chuyen-dong-tron-deu",
            title: "Chuyển động tròn đều",
            description:
              "Tốc độ dài là độ lớn của vận tốc tức thời trong chuyển động tròn.",
            subtopics: ["Tốc độ góc", "Chu kỳ", "Tần số", "Gia tốc hướng tâm"],
            legacyPaths: ["grade10/motion_kinematics/chuyen_dong_tron_deu"],
            movedFrom: ["10/chuyen-dong/chuyen-dong-tron-deu"],
          },
        ],
        links: [],
      },
      {
        slug: "bien-dang-vat-ran",
        title: "Biến dạng của vật rắn",
        description: "Biến dạng kéo, nén và định luật Hooke",
        topics: [
          {
            slug: "dinh-luat-hooke",
            title: "Biến dạng và định luật Hooke",
            description:
              "Biến dạng đàn hồi, giới hạn đàn hồi, định luật Hooke và cách ghép lò xo.",
            subtopics: [
              "Biến dạng kéo, nén",
              "Giới hạn đàn hồi",
              "Định luật Hooke",
              "Ghép lò xo",
            ],
          },
        ],
        links: [],
      },
    ],
  },
  {
    grade: 11,
    chapters: [
      {
        slug: "dao-dong",
        title: "Dao động",
        description: "Dao động điều hòa, tắt dần và cưỡng bức",
        topics: [
          {
            slug: "bai-1-dao-dong-dieu-hoa",
            title: "Dao động điều hòa",
            description:
              "Dao động điều hòa là một trong những dạng dao động cơ bản nhất trong vật lý. Tìm hiểu chi tiết về phương trình, đồ thị và các đại lượng đặc trưng của dao động điều hòa.",
            subtopics: [
              "Phương trình dao động",
              "Li độ, vận tốc, gia tốc",
              "Chu kỳ, tần số",
              "Đồ thị dao động",
            ],
            legacyPaths: [
              "grade12/dao-dong-co/bai-1-dao-dong-dieu-hoa",
              "grade11/dao-dong/bai-1-dao-dong-dieu-hoa",
            ],
            movedFrom: ["12/dao-dong-co/bai-1-dao-dong-dieu-hoa"],
          },
          {
            slug: "bai-2-con-lac-lo-xo",
            title: "Con lắc lò xo",
            description:
              "Con lắc lò xo là hệ dao động điều hòa điển hình trong vật lý. Tìm hiểu chi tiết về cấu tạo, phương trình dao động, chu kỳ và năng lượng của con lắc lò xo.",
            subtopics: [
              "Chu kỳ, tần số",
              "Năng lượng dao động",
              "Con lắc treo thẳng đứng",
              "Con lắc ngang",
            ],
            legacyPaths: [
              "grade12/dao-dong-co/bai-2-con-lac-lo-xo",
              "grade11/dao-dong/bai-2-con-lac-lo-xo",
            ],
            movedFrom: ["12/dao-dong-co/bai-2-con-lac-lo-xo"],
          },
          {
            slug: "bai-3-con-lac-don",
            title: "Con lắc đơn",
            description:
              "Con lắc đơn là hệ dao động cơ học quan trọng. Tìm hiểu về cấu tạo, điều kiện dao động điều hòa, chu kỳ và ứng dụng của con lắc đơn trong thực tế.",
            subtopics: [
              "Phương trình dao động",
              "Chu kỳ con lắc đơn",
              "Năng lượng con lắc",
              "Con lắc vật lý",
            ],
            legacyPaths: [
              "grade12/dao-dong-co/bai-3-con-lac-don",
              "grade11/dao-dong/bai-3-con-lac-don",
            ],
            movedFrom: ["12/dao-dong-co/bai-3-con-lac-don"],
          },
          {
            slug: "dao-dong-tat-dan-cuong-buc",
            title: "Dao động tắt dần, dao động cưỡng bức",
            description:
              "Tìm hiểu về dao động tắt dần, dao động cưỡng bức và hiện tượng cộng hưởng. Các ứng dụng thực tế của dao động tắt dần và cộng hưởng trong đời sống.",
            subtopics: [
              "Dao động tắt dần",
              "Dao động duy trì",
              "Dao động cưỡng bức",
              "Hiện tượng cộng hưởng",
            ],
            legacyPaths: [
              "grade12/dao-dong-co/bai-4-dao-dong-tat-dan-cuong-buc",
            ],
            movedFrom: ["12/dao-dong-co/bai-4-dao-dong-tat-dan-cuong-buc"],
          },
        ],
        links: [
          {
            title: "Lý thuyết cơ bản chương dao động cơ, vật lí 12",
            url: "https://vatlypt.com/ly-thuyet-co-ban-chuong-dao-dong-co-vat-li-12.html",
            group: "Lý thuyết",
          },
          {
            title: "Lý thuyết cơ bản DAO ĐỘNG ĐIỀU HÒA - HOCMAI",
            url: "https://hocmai.vn/kho-tai-lieu/read.php?id=616",
            group: "Lý thuyết",
          },
          {
            title: "Con lắc lò xo treo thẳng đứng",
            url: "https://vatlypt.com/con-lac-lo-xo-treo-thang-dung.html",
            group: "Lý thuyết",
          },
          {
            title: "Con lắc đơn dao động điều hòa, vật lí 11",
            url: "https://vatlypt.com/con-lac-don-dao-dong-dieu-hoa-vat-li-11.html",
            group: "Lý thuyết",
          },
          {
            title: "Vật lý 12 Bài 4: Dao động tắt dần và dao động cưỡng bức",
            url: "https://hoc247.net/vat-ly-12/bai-4-dao-dong-tat-dan-va-dao-dong-cuong-buc-l1055.html",
            group: "Lý thuyết",
          },
          {
            title: "TÓM TẮT CÔNG THỨC VẬT LÍ 12 - HOCMAI",
            url: "https://hocmai.vn/kho-tai-lieu/read.php?id=3118",
            group: "Công thức",
          },
          {
            title: "Tóm tắt công thức Vật Lí 12 theo chuyên đề - HOCMAI",
            url: "https://hocmai.vn/kho-tai-lieu/read.php?id=960",
            group: "Công thức",
          },
          {
            title: "Công thức Năng lượng con lắc lò xo, vật lí 12",
            url: "https://vatlypt.com/cong-thuc-nang-luong-con-lac-lo-xo-vat-ly-12.html",
            group: "Công thức",
          },
          {
            title: "Bài tập con lắc lò xo dao động điều hòa",
            url: "https://vatlypt.com/bai-tap-con-lac-lo-xo-dao-dong-dieu-hoa-vat-li-11.html",
            group: "Bài tập",
          },
          {
            title: "Bài tập dao động tắt dần, các loại dao động cơ",
            url: "https://vatlypt.com/d/bai-tap-dao-dong-tat-dan-cac-loai-dao-dong-co.t444.html",
            group: "Bài tập",
          },
          {
            title: "Vật lí lớp 12 lý thuyết và bài tập vận dụng",
            url: "https://vatlypt.com/vat-li-lop-12-ly-thuyet-va-bai-tap-van-dung.html",
            group: "Bài tập",
          },
          {
            title:
              "Trong dao động điều hòa của con lắc lò xo, phát biểu nào sau đây là không đúng?",
            url: "https://moon.vn/hoi-dap/trong-dao-dong-dieu-hoa-cua-con-lac-lo-xo-phat-bieu-nao-sau-day-la-khong-dung-354837",
            group: "Trắc nghiệm",
          },
          {
            title: "Trắc nghiệm lý thuyết vật lí 12",
            url: "https://vatlypt.com/trac-nghiem-ly-thuyet-vat-li-12.html",
            group: "Trắc nghiệm",
          },
          {
            title:
              "Đại lượng nào sau đây tăng gấp đôi khi tăng gấp đôi biên độ dao động điều hòa?",
            url: "https://moon.vn/hoi-dap/dai-luong-nao-sau-day-tang-gap-doi-khi-tang-gap-doi-bien-do-dao-dong-dieu-hoa-cua-co-10487065",
            group: "Trắc nghiệm",
          },
          {
            title: "Video Đại cương về dao động điều hòa",
            url: "https://tuyensinh247.com/bai-giang-dai-cuong-ve-dao-dong-dieu-hoa-v38761.html",
            group: "Video bài giảng",
          },
        ],
      },
      {
        slug: "song",
        title: "Sóng",
        description: "Sóng cơ, sóng điện từ, giao thoa và sóng dừng",
        topics: [
          {
            slug: "bai-1-song-co-va-su-truyen-song",
            title: "Sóng cơ và sự truyền sóng",
            description: "Sóng cơ và sự truyền sóng",
            subtopics: [
              "Khái niệm sóng cơ",
              "Phương trình sóng",
              "Bước sóng",
              "Tốc độ truyền sóng",
            ],
            legacyPaths: [
              "grade12/song-co-song-am/song_co_va_su_truyen_song",
              "grade11/song/bai-1-song-co-va-su-truyen-song",
            ],
            movedFrom: ["12/song-co-song-am/song-co-va-su-truyen-song"],
          },
          {
            slug: "song-dien-tu",
            title: "Sóng điện từ",
            description:
              "Sóng điện từ là điện từ trường lan truyền trong không gian. Tìm hiểu về tính chất, cách tạo ra, thu sóng điện từ và ứng dụng trong truyền thông không dây.",
            subtopics: [
              "Đặc điểm sóng điện từ",
              "Thang sóng điện từ",
              "Truyền thông tin",
              "Ứng dụng",
            ],
            legacyPaths: ["grade12/dao-dong-dien-tu/bai-3-song-dien-tu"],
            movedFrom: ["12/dao-dong-dien-tu/bai-3-song-dien-tu"],
          },
          {
            slug: "bai-2-giao-thoa-song",
            title: "Giao thoa sóng",
            description:
              "Gọi d₁ = S₁M, d₂ = S₂M là khoảng cách từ M đến hai nguồn.",
            subtopics: [
              "Hiện tượng giao thoa",
              "Hai nguồn kết hợp",
              "Vân giao thoa",
              "Điều kiện cực đại, cực tiểu",
            ],
            legacyPaths: [
              "grade12/song-co-song-am/giao_thoa_song",
              "grade11/song/bai-2-giao-thoa-song",
            ],
            movedFrom: ["12/song-co-song-am/giao-thoa-song"],
          },
          {
            slug: "giao-thoa-anh-sang",
            title: "Giao thoa ánh sáng",
            description:
              "Giao thoa ánh sáng là hiện tượng đặc trưng chứng tỏ ánh sáng có tính chất sóng. Tìm hiểu về thí nghiệm Young, vân giao thoa và các ứng dụng.",
            subtopics: [
              "Thí nghiệm Young",
              "Vân giao thoa",
              "Khoảng vân",
              "Ánh sáng đơn sắc",
            ],
            legacyPaths: ["grade12/song-anh-sang/bai-2-giao-thoa-anh-sang"],
            movedFrom: ["12/song-anh-sang/bai-2-giao-thoa-anh-sang"],
          },
          {
            slug: "bai-3-song-dung",
            title: "Sóng dừng",
            description: "Trong đó a là biên độ sóng tới (và sóng phản xạ)",
            subtopics: [
              "Phản xạ sóng",
              "Sóng dừng trên dây",
              "Điều kiện có sóng dừng",
              "Ứng dụng",
            ],
            legacyPaths: [
              "grade12/song-co-song-am/song_dung",
              "grade11/song/bai-3-song-dung",
            ],
            movedFrom: ["12/song-co-song-am/song-dung"],
          },
          {
            slug: "bai-4-song-am",
            title: "Sóng âm",
            description: "Sóng âm",
            subtopics: [
              "Đặc trưng vật lý",
              "Đặc trưng sinh lý",
              "Cường độ âm",
              "Mức cường độ âm",
            ],
            legacyPaths: [
              "grade12/song-co-song-am/song_am",
              "grade11/song/bai-4-song-am",
            ],
            movedFrom: ["12/song-co-song-am/song-am"],
          },
        ],
        links: [
          {
            title: "Giao thoa sóng",
            url: "https://www.vietjack.com/giai-bai-tap-vat-ly-12/chuong-2-song-co-va-song-am.jsp",
            group: "Lý thuyết",
          },
          {
            title: "Sóng dừng",
            url: "https://hoc247.net/on-tap-vat-ly-12-chuong-2-song-co-index.html",
            group: "Lý thuyết",
          },
          {
            title: "Hiệu ứng doppler",
            url: "https://vi.wikipedia.org/wiki/Hiệu_ứng_Doppler",
            group: "Lý thuyết",
          },
          {
            title: "Hệ thống công thức Vật Lý 12 - Chương 2",
            url: "https://tailieugiangday.vn/item/he-thong-cong-thuc-vat-ly-12-chuong-2-song-am-va-song-co/5025",
            group: "Công thức",
          },
          {
            title:
              "Bài Tập Trắc Nghiệm Vật Lý 12: Chương Sóng Cơ - Sóng Âm (Có Đáp Án)",
            url: "https://www.kienguru.vn/blog/bai-tap-trac-nghiem-vat-ly-12-song-co-song-am",
            group: "Bài tập",
          },
          {
            title: "Chuyên đề sóng cơ bài tập và đáp án",
            url: "https://www.slideshare.net/thangtmc73/chuyn-song-c-bai-tp-va-ap-an",
            group: "Bài tập",
          },
          {
            title: "Vật Lý 12 - Chương 2: Sóng Cơ Và Sóng Âm",
            url: "https://lythayquan.vn/khoa-hoc/65/2006-vat-ly-12-chuong-2-song-co-va-song-am",
            group: "Video bài giảng",
          },
          {
            title: "Tóm tắt lý thuyết Vật lý 12",
            url: "https://baigiangvatlydotnet.wordpress.com/tom-tat-ly-thuyet/",
            group: "Tài liệu bổ sung",
          },
          {
            title: "Tóm tắt chương trình học môn Vật lý 12",
            url: "https://amcollege.edu.vn/tom-tat-chuong-trinh-hoc-mon-vat-ly-12/",
            group: "Tài liệu bổ sung",
          },
        ],
      },
      {
        slug: "dien-truong",
        title: "Điện trường",
        description: "Lực điện, điện trường, điện thế và tụ điện",
        topics: [
          {
            slug: "bai-1-dien-tich-dinh-luat-coulomb",
            title: "Điện tích - Định luật Coulomb",
            description:
              "Điện tích và định luật Coulomb là nền tảng của điện học. Tìm hiểu về các loại điện tích, sự tương tác và định luật Coulomb trong vật lý 11.",
            subtopics: [
              "Điện tích",
              "Lực Coulomb",
              "Nguyên lý chồng chất",
              "Hằng số điện môi",
            ],
            legacyPaths: [
              "grade11/dien-truong/bai-1-dien-tich-dinh-luat-coulomb",
            ],
          },
          {
            slug: "bai-2-dien-truong-cuong-do-dien-truong",
            title: "Điện trường và cường độ điện trường",
            description:
              "Điện trường là môi trường vật chất đặc biệt bao quanh điện tích. Tìm hiểu về khái niệm, cường độ điện trường và đường sức điện.",
            subtopics: [
              "Cường độ điện trường",
              "Đường sức",
              "Điện trường đều",
              "Nguyên lý chồng chất",
            ],
            legacyPaths: [
              "grade11/dien-truong/bai-2-dien-truong-cuong-do-dien-truong",
            ],
          },
          {
            slug: "bai-3-dien-the-hieu-dien-the",
            title: "Điện thế - Hiệu điện thế",
            description:
              "Điện thế và hiệu điện thế là khái niệm quan trọng trong điện học. Tìm hiểu về công của lực điện, điện thế, hiệu điện thế và mối liên hệ với cường độ điện trường.",
            subtopics: [
              "Công của lực điện",
              "Điện thế",
              "Hiệu điện thế",
              "Liên hệ E và U",
            ],
            legacyPaths: ["grade11/dien-truong/bai-3-dien-the-hieu-dien-the"],
          },
          {
            slug: "bai-4-tu-dien",
            title: "Tụ điện",
            description:
              "Tụ điện là linh kiện điện tử quan trọng. Tìm hiểu về cấu tạo, điện dung, cách ghép tụ điện và năng lượng điện trường trong tụ điện.",
            subtopics: [
              "Điện dung",
              "Ghép tụ điện",
              "Năng lượng tụ điện",
              "Ứng dụng",
            ],
            legacyPaths: ["grade11/dien-truong/bai-4-tu-dien"],
          },
        ],
        links: [],
      },
      {
        slug: "dong-dien",
        title: "Dòng điện, mạch điện",
        description: "Dòng điện, điện trở, nguồn điện và định luật Ohm",
        topics: [
          {
            slug: "bai-1-dong-dien-khong-doi",
            title: "Dòng điện không đổi",
            description:
              "Dòng điện không đổi là nền tảng của điện học. Tìm hiểu về bản chất dòng điện, cường độ dòng điện và các khái niệm cơ bản về mạch điện.",
            subtopics: [
              "Cường độ dòng điện",
              "Điện lượng",
              "Chiều dòng điện",
              "Tác dụng",
            ],
            legacyPaths: ["grade11/dong-dien/bai-1-dong-dien-khong-doi"],
          },
          {
            slug: "bai-2-dien-tro-dinh-luat-ohm",
            title: "Điện trở - Định luật Ohm",
            description:
              "Điện trở và định luật Ohm là kiến thức cốt lõi về mạch điện. Tìm hiểu về điện trở, định luật Ohm, cách ghép điện trở và ứng dụng thực tế.",
            subtopics: [
              "Định luật Ohm",
              "Điện trở",
              "Ghép điện trở",
              "Điện trở suất",
            ],
            legacyPaths: ["grade11/dong-dien/bai-2-dien-tro-dinh-luat-ohm"],
          },
          {
            slug: "bai-3-nguon-dien",
            title: "Nguồn điện",
            description:
              "Nguồn điện là thiết bị tạo và duy trì hiệu điện thế. Tìm hiểu về suất điện động, điện trở trong, định luật Ohm toàn mạch và cách ghép nguồn điện.",
            subtopics: [
              "Suất điện động",
              "Điện trở trong",
              "Ghép nguồn",
              "Hiệu suất",
            ],
            legacyPaths: ["grade11/dong-dien/bai-3-nguon-dien"],
          },
        ],
        links: [],
      },
      {
        slug: "doc-them",
        title: "Đọc thêm",
        description:
          "Ngoài phần cốt lõi của chương trình 2018, dành cho bạn muốn tìm hiểu sâu hơn",
        topics: [
          {
            slug: "tong-hop-dao-dong",
            title: "Tổng hợp dao động",
            description:
              "Tổng hợp dao động điều hòa cùng phương cùng tần số. Phương pháp giản đồ Fresnel và các trường hợp đặc biệt trong tổng hợp dao động.",
            subtopics: [
              "Phương pháp giản đồ",
              "Cùng phương",
              "Cùng tần số",
              "Độ lệch pha",
            ],
            legacyPaths: ["grade11/dao-dong/bai-4-tong-hop-dao-dong"],
            movedFrom: ["11/dao-dong/bai-4-tong-hop-dao-dong"],
          },
          {
            slug: "hieu-ung-doppler",
            title: "Hiệu ứng Doppler",
            description: "Hiệu ứng Doppler",
            subtopics: [
              "Nguồn âm chuyển động",
              "Người nghe chuyển động",
              "Công thức Doppler",
              "Ứng dụng",
            ],
            legacyPaths: ["grade12/song-co-song-am/hieu_ung_doppler"],
            movedFrom: ["12/song-co-song-am/hieu-ung-doppler"],
          },
          {
            slug: "dong-dien-trong-cac-moi-truong",
            title: "Dòng điện trong các môi trường",
            description:
              "Dòng điện trong kim loại, chất điện phân, chất khí và chân không. Tìm hiểu bản chất, định luật và ứng dụng của dòng điện trong các môi trường khác nhau.",
            subtopics: ["Kim loại", "Chất điện phân", "Chất khí", "Chân không"],
            legacyPaths: [
              "grade11/dong-dien/bai-4-dong-dien-trong-cac-moi-truong",
            ],
            movedFrom: ["11/dong-dien/bai-4-dong-dien-trong-cac-moi-truong"],
          },
        ],
        links: [],
      },
    ],
  },
  {
    grade: 12,
    chapters: [
      {
        slug: "vat-li-nhiet",
        title: "Vật lí nhiệt",
        description: "Cấu trúc chất, nội năng, nhiệt độ và sự chuyển thể",
        topics: [
          {
            slug: "cau-truc-chat-su-chuyen-the",
            title: "Cấu trúc của chất và sự chuyển thể",
            description:
              "Mô hình động học phân tử, cấu trúc của chất rắn, lỏng, khí và vì sao nhiệt độ không đổi khi chất chuyển thể.",
            subtopics: [
              "Mô hình động học phân tử",
              "Rắn, lỏng, khí",
              "Nóng chảy",
              "Hóa hơi",
            ],
          },
          {
            slug: "noi-nang-dinh-luat-1",
            title: "Nội năng và định luật I nhiệt động lực học",
            description:
              "Nội năng, hai cách làm thay đổi nội năng và quy ước dấu trong ΔU = A + Q.",
            subtopics: [
              "Nội năng",
              "Thực hiện công",
              "Truyền nhiệt",
              "Định luật I",
            ],
          },
          {
            slug: "nhiet-do-thang-nhiet-do",
            title: "Nhiệt độ, thang nhiệt độ và nhiệt kế",
            description:
              "Cân bằng nhiệt, thang Celsius, thang Kelvin, độ không tuyệt đối và cách chuyển đổi nhiệt độ.",
            subtopics: [
              "Cân bằng nhiệt",
              "Thang Celsius",
              "Thang Kelvin",
              "Nhiệt kế",
            ],
          },
          {
            slug: "nhiet-dung-rieng",
            title: "Nhiệt dung riêng",
            description:
              "Nhiệt lượng cần để thay đổi nhiệt độ, phương trình cân bằng nhiệt và thí nghiệm đo nhiệt dung riêng.",
            subtopics: ["Q = mcΔT", "Cân bằng nhiệt", "Thí nghiệm đo c"],
          },
          {
            slug: "nhiet-nong-chay-nhiet-hoa-hoi",
            title: "Nhiệt nóng chảy riêng và nhiệt hóa hơi riêng",
            description:
              "Tính nhiệt lượng khi chất nóng chảy, hóa hơi và giải bài toán đun nhiều giai đoạn.",
            subtopics: ["Q = λm", "Q = Lm", "Bài toán nhiều giai đoạn"],
          },
        ],
        links: [],
      },
      {
        slug: "khi-li-tuong",
        title: "Khí lí tưởng",
        description: "Các định luật chất khí và thuyết động học phân tử",
        topics: [
          {
            slug: "thuyet-dong-hoc-phan-tu-chat-khi",
            title: "Thuyết động học phân tử chất khí",
            description:
              "Chuyển động Brown, các luận điểm của thuyết động học phân tử, mô hình khí lí tưởng, mol và số Avogadro.",
            subtopics: [
              "Chuyển động Brown",
              "Khí lí tưởng",
              "Mol",
              "Số Avogadro",
            ],
          },
          {
            slug: "dinh-luat-boyle-charles",
            title: "Các đẳng quá trình: định luật Boyle và Charles",
            description:
              "Quá trình đẳng nhiệt, đẳng áp, đẳng tích, đồ thị và cách nhận biết trong bài tập.",
            subtopics: ["Đẳng nhiệt", "Đẳng áp", "Đẳng tích", "Đồ thị"],
          },
          {
            slug: "phuong-trinh-trang-thai",
            title: "Phương trình trạng thái khí lí tưởng",
            description:
              "Từ pV/T không đổi đến phương trình Clapeyron pV = nRT, đổi đơn vị và bài tập nhiều quá trình.",
            subtopics: ["pV/T", "Clapeyron", "Hằng số khí"],
          },
          {
            slug: "ap-suat-dong-nang-phan-tu",
            title: "Áp suất và động năng phân tử khí",
            description:
              "Áp suất chất khí theo mô hình phân tử, động năng tịnh tiến trung bình và hằng số Boltzmann.",
            subtopics: ["Áp suất", "Động năng trung bình", "Hằng số Boltzmann"],
          },
        ],
        links: [],
      },
      {
        slug: "tu-truong",
        title: "Từ trường",
        description: "Lực từ, cảm ứng điện từ và dòng điện xoay chiều",
        topics: [
          {
            slug: "tu-truong-duong-suc-tu",
            title: "Từ trường và đường sức từ",
            description:
              "Từ trường quanh nam châm, dòng điện và Trái Đất; quy tắc nắm tay phải.",
            subtopics: ["Từ trường", "Đường sức từ", "Quy tắc nắm tay phải"],
          },
          {
            slug: "luc-tu-cam-ung-tu",
            title: "Lực từ và cảm ứng từ",
            description:
              "Lực từ lên dây dẫn mang dòng điện F = BIL sin θ, quy tắc bàn tay trái và đơn vị tesla.",
            subtopics: ["Cảm ứng từ", "F = BIL sin θ", "Quy tắc bàn tay trái"],
          },
          {
            slug: "tu-thong-cam-ung-dien-tu",
            title: "Từ thông và cảm ứng điện từ",
            description:
              "Từ thông, định luật Faraday, định luật Lenz và ứng dụng của hiện tượng cảm ứng điện từ.",
            subtopics: ["Từ thông", "Định luật Faraday", "Định luật Lenz"],
          },
          {
            slug: "dai-cuong-dong-dien-xoay-chieu",
            title: "Đại cương về dòng điện xoay chiều",
            description:
              "Tìm hiểu về nguyên tắc tạo ra dòng điện xoay chiều, các đại lượng đặc trưng và giá trị hiệu dụng. Cơ sở của mọi thiết bị điện trong đời sống.",
            subtopics: [
              "Nguyên tắc tạo ra",
              "Giá trị hiệu dụng",
              "Biểu diễn bằng vectơ quay",
              "Phương trình",
            ],
            legacyPaths: [
              "grade12/dien-xoay-chieu/bai-1-dai-cuong-dong-dien-xoay-chieu",
            ],
            movedFrom: [
              "12/dien-xoay-chieu/bai-1-dai-cuong-dong-dien-xoay-chieu",
            ],
          },
          {
            slug: "may-bien-ap-truyen-tai-dien-nang",
            title: "Máy biến áp và truyền tải điện năng",
            description:
              "Tìm hiểu về cấu tạo, nguyên lý hoạt động của máy biến áp và ứng dụng trong truyền tải điện năng đi xa. Phân tích cách giảm hao phí điện năng.",
            subtopics: [
              "Cấu tạo máy biến áp",
              "Nguyên lý hoạt động",
              "Truyền tải điện năng",
              "Hiệu suất truyền tải",
            ],
            legacyPaths: [
              "grade12/dien-xoay-chieu/bai-4-may-bien-ap-truyen-tai-dien-nang",
            ],
            movedFrom: [
              "12/dien-xoay-chieu/bai-4-may-bien-ap-truyen-tai-dien-nang",
            ],
          },
          {
            slug: "dien-tu-truong",
            title: "Điện từ trường",
            description:
              "Điện từ trường là sự thống nhất giữa điện trường và từ trường. Tìm hiểu về thuyết điện từ Maxwell, mối liên hệ giữa điện trường và từ trường biến thiên.",
            subtopics: [
              "Điện trường biến thiên",
              "Từ trường biến thiên",
              "Điện từ trường",
              "Thuyết Maxwell",
            ],
            legacyPaths: ["grade12/dao-dong-dien-tu/bai-2-dien-tu-truong"],
            movedFrom: ["12/dao-dong-dien-tu/bai-2-dien-tu-truong"],
          },
        ],
        links: [],
      },
      {
        slug: "hat-nhan-nguyen-tu",
        title: "Vật lí hạt nhân và phóng xạ",
        description:
          "Cấu tạo hạt nhân, năng lượng liên kết, phóng xạ và phản ứng hạt nhân",
        topics: [
          {
            slug: "bai-1-tinh-chat-va-cau-tao-hat-nhan",
            title: "Tính chất và cấu tạo hạt nhân",
            description:
              "Tìm hiểu về cấu tạo hạt nhân nguyên tử, các hạt cơ bản proton và neutron, kích thước hạt nhân và các đại lượng đặc trưng của hạt nhân.",
            subtopics: [
              "Cấu tạo hạt nhân",
              "Ký hiệu hạt nhân",
              "Đồng vị",
              "Đơn vị khối lượng nguyên tử",
            ],
            legacyPaths: [
              "grade12/hat-nhan-nguyen-tu/bai-1-tinh-chat-va-cau-tao-hat-nhan",
            ],
          },
          {
            slug: "bai-2-nang-luong-lien-ket-hat-nhan",
            title: "Năng lượng liên kết hạt nhân",
            description:
              "Tìm hiểu về độ hụt khối, năng lượng liên kết hạt nhân, năng lượng liên kết riêng và độ bền vững của hạt nhân. Hệ thức Einstein E=mc².",
            subtopics: [
              "Độ hụt khối",
              "Năng lượng liên kết",
              "Năng lượng liên kết riêng",
              "Độ bền hạt nhân",
            ],
            legacyPaths: [
              "grade12/hat-nhan-nguyen-tu/bai-2-nang-luong-lien-ket-hat-nhan",
            ],
          },
          {
            slug: "bai-4-phan-ung-hat-nhan",
            title: "Phản ứng hạt nhân",
            description:
              "Tìm hiểu về phản ứng hạt nhân, các định luật bảo toàn, phản ứng phân hạch, phản ứng nhiệt hạch và ứng dụng trong năng lượng hạt nhân.",
            subtopics: [
              "Phản ứng hạt nhân",
              "Định luật bảo toàn",
              "Phân hạch",
              "Nhiệt hạch",
            ],
            legacyPaths: ["grade12/hat-nhan-nguyen-tu/bai-4-phan-ung-hat-nhan"],
          },
          {
            slug: "bai-3-phong-xa",
            title: "Phóng xạ",
            description:
              "Tìm hiểu về hiện tượng phóng xạ, các loại tia phóng xạ, định luật phân rã phóng xạ, chu kỳ bán rã và ứng dụng của phóng xạ trong đời sống.",
            subtopics: [
              "Định luật phóng xạ",
              "Chu kỳ bán rã",
              "Các tia phóng xạ",
              "Ứng dụng phóng xạ",
            ],
            legacyPaths: ["grade12/hat-nhan-nguyen-tu/bai-3-phong-xa"],
          },
        ],
        links: [],
      },
      {
        slug: "chuyen-de",
        title: "Chuyên đề học tập",
        description:
          "Dòng điện xoay chiều và vật lí lượng tử, dành cho lớp học chuyên đề",
        topics: [
          {
            slug: "cac-mach-dien-xoay-chieu",
            title: "Các mạch điện xoay chiều",
            description:
              "Tìm hiểu về các loại mạch điện xoay chiều: mạch thuần trở R, thuần cảm L, thuần dung C và mạch RLC nối tiếp. Phân tích tổng trở và độ lệch pha.",
            subtopics: ["Mạch R", "Mạch L", "Mạch C", "Mạch RLC nối tiếp"],
            legacyPaths: [
              "grade12/dien-xoay-chieu/bai-2-cac-mach-dien-xoay-chieu",
            ],
            movedFrom: ["12/dien-xoay-chieu/bai-2-cac-mach-dien-xoay-chieu"],
          },
          {
            slug: "cong-suat-dien-xoay-chieu",
            title: "Công suất điện xoay chiều",
            description:
              "Tìm hiểu về công suất tiêu thụ trong mạch điện xoay chiều, hệ số công suất cosφ, công suất tác dụng, phản kháng và biện pháp nâng cao hệ số công suất.",
            subtopics: [
              "Công suất tức thời",
              "Công suất trung bình",
              "Hệ số công suất",
              "Nâng cao hệ số công suất",
            ],
            legacyPaths: [
              "grade12/dien-xoay-chieu/bai-3-cong-suat-dien-xoay-chieu",
            ],
            movedFrom: ["12/dien-xoay-chieu/bai-3-cong-suat-dien-xoay-chieu"],
          },
          {
            slug: "hien-tuong-quang-dien-trong",
            title: "Hiện tượng quang điện trong",
            description:
              "Tìm hiểu về hiện tượng quang điện trong, quang dẫn, pin quang điện, quang trở và các ứng dụng trong công nghệ hiện đại.",
            subtopics: [
              "Chất quang dẫn",
              "Quang điện trở",
              "Pin quang điện",
              "Ứng dụng",
            ],
            legacyPaths: [
              "grade12/luong-tu-anh-sang/bai-2-hien-tuong-quang-dien-trong",
            ],
            movedFrom: [
              "12/luong-tu-anh-sang/bai-2-hien-tuong-quang-dien-trong",
            ],
          },
          {
            slug: "quang-pho-vach-nguyen-tu-hydro",
            title: "Quang phổ vạch nguyên tử hydro",
            description:
              "Tìm hiểu về mẫu nguyên tử Bohr, quang phổ vạch của hydro, các dãy quang phổ Lyman, Balmer, Paschen và ứng dụng trong thiên văn học.",
            subtopics: [
              "Mẫu nguyên tử Bohr",
              "Quang phổ hydro",
              "Các dãy quang phổ",
              "Năng lượng ion hóa",
            ],
            legacyPaths: [
              "grade12/luong-tu-anh-sang/bai-3-quang-pho-vach-nguyen-tu-hydro",
            ],
            movedFrom: [
              "12/luong-tu-anh-sang/bai-3-quang-pho-vach-nguyen-tu-hydro",
            ],
          },
        ],
        links: [],
      },
      {
        slug: "doc-them",
        title: "Đọc thêm",
        description:
          "Ngoài phần cốt lõi của chương trình 2018, dành cho bạn muốn tìm hiểu sâu hơn",
        topics: [
          {
            slug: "mach-dao-dong-lc",
            title: "Mạch dao động LC",
            description:
              "Mạch dao động LC là mạch điện gồm tụ điện và cuộn cảm. Tìm hiểu về nguyên lý hoạt động, phương trình dao động điện từ và năng lượng trong mạch LC.",
            subtopics: [
              "Mạch dao động",
              "Dao động điện từ tự do",
              "Năng lượng điện từ",
              "Chu kỳ, tần số",
            ],
            legacyPaths: ["grade12/dao-dong-dien-tu/bai-1-mach-dao-dong-lc"],
            movedFrom: ["12/dao-dong-dien-tu/bai-1-mach-dao-dong-lc"],
          },
          {
            slug: "tan-sac-anh-sang",
            title: "Tán sắc ánh sáng",
            description:
              "Tán sắc ánh sáng là hiện tượng phân tích ánh sáng trắng thành các ánh sáng đơn sắc. Tìm hiểu về lăng kính, chiết suất và các ứng dụng của tán sắc.",
            subtopics: [
              "Hiện tượng tán sắc",
              "Ánh sáng trắng",
              "Chiết suất",
              "Quang phổ",
            ],
            legacyPaths: ["grade12/song-anh-sang/bai-1-tan-sac-anh-sang"],
            movedFrom: ["12/song-anh-sang/bai-1-tan-sac-anh-sang"],
          },
          {
            slug: "nhieu-xa-anh-sang",
            title: "Nhiễu xạ ánh sáng",
            description:
              "Nhiễu xạ ánh sáng là hiện tượng ánh sáng lệch khỏi phương truyền thẳng khi gặp vật cản. Tìm hiểu về nguyên lý Huygens-Fresnel và các ứng dụng.",
            subtopics: [
              "Hiện tượng nhiễu xạ",
              "Nhiễu xạ qua khe hẹp",
              "Cách tử nhiễu xạ",
              "Ứng dụng",
            ],
            legacyPaths: ["grade12/song-anh-sang/bai-3-nhieu-xa-anh-sang"],
            movedFrom: ["12/song-anh-sang/bai-3-nhieu-xa-anh-sang"],
          },
          {
            slug: "quang-pho",
            title: "Quang phổ",
            description:
              "Quang phổ là tập hợp các bức xạ đơn sắc của một nguồn sáng. Tìm hiểu về các loại quang phổ, máy quang phổ và ứng dụng trong phân tích vật chất.",
            subtopics: [
              "Quang phổ liên tục",
              "Quang phổ vạch",
              "Quang phổ hấp thụ",
              "Phân tích quang phổ",
            ],
            legacyPaths: ["grade12/song-anh-sang/bai-4-quang-pho"],
            movedFrom: ["12/song-anh-sang/bai-4-quang-pho"],
          },
          {
            slug: "quang-phat-quang-laser",
            title: "Hiện tượng quang phát quang - Laser",
            description:
              "Tìm hiểu về hiện tượng phát quang, huỳnh quang, lân quang, nguyên lý hoạt động của laser và các ứng dụng trong đời sống, y học, công nghiệp.",
            subtopics: [
              "Huỳnh quang",
              "Lân quang",
              "Nguyên lý laser",
              "Ứng dụng laser",
            ],
            legacyPaths: [
              "grade12/luong-tu-anh-sang/bai-4-hien-tuong-quang-phat-quang-laser",
            ],
            movedFrom: [
              "12/luong-tu-anh-sang/bai-4-hien-tuong-quang-phat-quang-laser",
            ],
          },
        ],
        links: [],
      },
    ],
  },
];
