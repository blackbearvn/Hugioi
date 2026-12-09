/**
 * Enum vật phẩm: effect, phẩm cấp, độ hiếm, cấp bậc, phẩm chất, tag.
 * Chép nguyên từ `data/schema.js`; hàm tra cứu nằm ở `packages/content/src/schema.ts`.
 * Sinh lại bằng `node tools/port-data.mjs`.
 */

export const SCHEMA_DATA = {
  EFFECTS: {
    TU_VI: "cộng thẳng tu vi (C3.6a)",
    THAM_NGO: "hỗ trợ học trong thời gian thực sự Tham ngộ",
    BUFF_TOC: "tăng tốc độ tu luyện có thời hạn (C3.6b)",
    DOT_PHA: "tăng xác suất đột phá (bonus_raw của C5.2)",
    KIEP: "khiên + giảm sát thương khi độ kiếp (C6.3)",
    HOI_PHUC: "hồi sinh lực / linh khí",
    HOI_HP: "hồi riêng sinh lực",
    HOI_MP: "hồi riêng linh khí",
    THO_NGUYEN: "cộng thọ nguyên (C10.3)",
    CUNG_CO: "cộng gộp vĩnh viễn nhỏ (tính vào ngân sách nâng cấp)",
    GIAI_DOC: "giải hiệu ứng xấu / tâm ma (B3 Cleanse)",
    KHANG_HIEU_UNG: "kháng / giảm thời gian hiệu ứng xấu có thời hạn",
    CHIEN_DAU: "tăng chiến lực tạm thời"
  },
  NON_PILL_EFFECTS: {
    TRONG_SINH: "giữ lại một phần tiến độ khi trọng sinh (C9)"
  },
  ALL_EFFECTS: {
    TU_VI: "cộng thẳng tu vi (C3.6a)",
    THAM_NGO: "hỗ trợ học trong thời gian thực sự Tham ngộ",
    BUFF_TOC: "tăng tốc độ tu luyện có thời hạn (C3.6b)",
    DOT_PHA: "tăng xác suất đột phá (bonus_raw của C5.2)",
    KIEP: "khiên + giảm sát thương khi độ kiếp (C6.3)",
    HOI_PHUC: "hồi sinh lực / linh khí",
    HOI_HP: "hồi riêng sinh lực",
    HOI_MP: "hồi riêng linh khí",
    THO_NGUYEN: "cộng thọ nguyên (C10.3)",
    CUNG_CO: "cộng gộp vĩnh viễn nhỏ (tính vào ngân sách nâng cấp)",
    GIAI_DOC: "giải hiệu ứng xấu / tâm ma (B3 Cleanse)",
    KHANG_HIEU_UNG: "kháng / giảm thời gian hiệu ứng xấu có thời hạn",
    CHIEN_DAU: "tăng chiến lực tạm thời",
    TRONG_SINH: "giữ lại một phần tiến độ khi trọng sinh (C9)"
  },
  GRADES: [
    {
      id: "pham",
      label: "Phàm phẩm",
      aliases: ["phàm", "Nhất phẩm"]
    },
    {
      id: "linh",
      label: "Linh phẩm",
      aliases: ["linh", "Nhị phẩm"]
    },
    {
      id: "huyen",
      label: "Huyền phẩm",
      aliases: ["huyền", "Tam phẩm"]
    },
    {
      id: "dia",
      label: "Địa phẩm",
      aliases: ["địa", "Tứ phẩm"]
    },
    {
      id: "thien",
      label: "Thiên phẩm",
      aliases: ["thiên", "Ngũ phẩm"]
    },
    {
      id: "luc_pham",
      label: "Lục phẩm",
      aliases: []
    },
    {
      id: "that_pham",
      label: "Thất phẩm",
      aliases: []
    },
    {
      id: "bat_pham",
      label: "Bát phẩm",
      aliases: []
    },
    {
      id: "cuu_pham",
      label: "Cửu phẩm",
      aliases: []
    },
    {
      id: "tien_dan_ha",
      label: "Tiên đan Hạ",
      aliases: []
    },
    {
      id: "tien_dan_trung",
      label: "Tiên đan Trung",
      aliases: []
    },
    {
      id: "tien_dan_thuong",
      label: "Tiên đan Thượng",
      aliases: []
    },
    {
      id: "than_dan",
      label: "Thần đan",
      aliases: []
    },
    {
      id: "thanh_dan",
      label: "Thánh đan",
      aliases: []
    }
  ],
  RARITIES: [
    {
      id: "pham",
      label: "Phàm phẩm",
      aliases: ["phàm", "Phàm"]
    },
    {
      id: "linh",
      label: "Linh phẩm",
      aliases: ["linh", "Linh", "hoàng", "Hoàng"]
    },
    {
      id: "huyen",
      label: "Huyền phẩm",
      aliases: ["huyền", "Huyền"]
    },
    {
      id: "dia",
      label: "Địa phẩm",
      aliases: ["địa", "Địa"]
    },
    {
      id: "thien",
      label: "Thiên phẩm",
      aliases: ["thiên", "Thiên"]
    },
    {
      id: "tien",
      label: "Tiên phẩm",
      aliases: ["tiên", "Tiên"]
    },
    {
      id: "than",
      label: "Thần phẩm",
      aliases: ["thần", "Thần"]
    },
    {
      id: "thanh",
      label: "Thánh phẩm",
      aliases: ["thánh", "Thánh"]
    }
  ],
  RANKS: [
    {
      rank: 1,
      id: "pham",
      label: "Phàm giai",
      short: "Phàm",
      tierMin: 0,
      tierMax: 0,
      realms: ["Luyện Khí"],
      energy: "Linh khí mỏng, chưa ngưng tụ ổn định",
      material: "Vật liệu nền, tạp chất còn nhiều",
      refinement: "Thủ công, ít tôi luyện",
      cap: "Chỉ phát huy trọn vẹn ở Luyện Khí",
      use: "Trang bị nhập môn, đan thường, nguyên liệu cấp thấp",
      economy: "Giá nền, dễ thay thế, vẫn cần cho chế tạo và việc đầu",
      lore: "Dấu chân đầu tiên trên con đường tiên đạo; vật phẩm đủ dùng để bước qua ngưỡng cửa."
    },
    {
      rank: 2,
      id: "linh",
      label: "Linh giai",
      short: "Linh",
      tierMin: 1,
      tierMax: 2,
      realms: ["Trúc Cơ", "Kết Đan"],
      energy: "Linh khí ổn định, đã hình thành vòng tuần hoàn nhỏ",
      material: "Khoáng thạch, linh thảo có linh tính",
      refinement: "Rèn theo quy phạm, có dấu ấn người chế tác",
      cap: "Phát huy tốt từ Trúc Cơ đến Kết Đan",
      use: "Trang bị chuyển tiếp, đan bổ trợ tu luyện, nguyên liệu chế tạo cấp thấp",
      economy: "Hàng phổ thông của tu sĩ có căn cơ; giá ổn định, nguồn cung rộng",
      lore: "Vật phẩm bắt đầu chứa linh khí thật sự, đủ để tu sĩ có căn cơ dùng lâu dài."
    },
    {
      rank: 3,
      id: "huyen",
      label: "Huyền giai",
      short: "Huyền",
      tierMin: 3,
      tierMax: 4,
      realms: ["Nguyên Anh", "Hóa Thần"],
      energy: "Linh tính tự sinh, có thể tự hấp thu thiên địa chi khí",
      material: "Vật liệu huyền thiết, linh mộc, yêu đan tinh luyện",
      refinement: "Có trận văn, hỏa hầu và linh tính riêng",
      cap: "Tác động đến thần thức và nguyên anh của người dùng",
      use: "Pháp bảo chủ lực, đan hộ kiếp, công pháp trung cấp",
      economy: "Hàng cao cấp của tông môn; cần thợ lành nghề hoặc sách nghề",
      lore: "Vượt xa vật phẩm thông thường: mỗi món đã có linh tính và quy luật riêng."
    },
    {
      rank: 4,
      id: "dia",
      label: "Địa giai",
      short: "Địa",
      tierMin: 5,
      tierMax: 6,
      realms: ["Luyện Hư", "Hợp Thể"],
      energy: "Sức mạnh bám vào địa mạch, không gian và quy luật cục bộ",
      material: "Tinh hoa địa mạch, vật liệu dị giới, lõi yêu thú cổ",
      refinement: "Cần trận pháp và lò luyện đặc biệt, thời gian dài",
      cap: "Ảnh hưởng môi trường tu luyện và chiến trường diện rộng",
      use: "Pháp bảo chiến lược, đan đột phá, nguyên liệu chế tạo cao cấp",
      economy: "Tài sản của trưởng lão/tông môn; trao đổi bằng công huân hoặc đấu giá",
      lore: "Nền tảng sức mạnh sâu, đủ để uốn cong quy luật của một vùng trời đất."
    },
    {
      rank: 5,
      id: "thien",
      label: "Thiên giai",
      short: "Thiên",
      tierMin: 7,
      tierMax: 9,
      realms: ["Đại Thừa", "Độ Kiếp", "Chân Tiên"],
      energy: "Uy năng thiên địa, chạm đến lôi kiếp và thiên cơ",
      material: "Thiên tài địa bảo, tinh hoa lôi kiếp, vật liệu Tiên Giới còn sót",
      refinement: "Cần đạo văn, thiên hỏa hoặc cơ duyên đặc biệt",
      cap: "Đủ sức đồng hành cùng cường giả từ Đại Thừa đến Chân Tiên",
      use: "Bảo vật hộ kiếp, công pháp tối thượng, đan chuẩn bị phi thăng",
      economy: "Cực hiếm; mỗi món thường gắn với một cơ duyên hoặc thế lực lớn",
      lore: "Mang uy năng vượt trội, dành cho những người đứng trước cửa thiên kiếp."
    },
    {
      rank: 6,
      id: "tien",
      label: "Tiên giai",
      short: "Tiên",
      tierMin: 10,
      tierMax: 12,
      realms: ["Kim Tiên", "Thái Ất", "Đại La"],
      energy: "Tiên lực, thoát khỏi giới hạn linh lực phàm tục",
      material: "Tiên kim, tiên mộc, đạo văn bản nguyên",
      refinement: "Tiên hỏa, tiên trận; không thể chế tạo bằng lò phàm",
      cap: "Phát huy từ Kim Tiên đến Đại La",
      use: "Trang bị tiên nhân, đan tiên, công pháp tiên đạo",
      economy: "Bảo vật cấp Tiên Giới; trao đổi bằng tiên thạch/công trạng đặc biệt",
      lore: "Đã thoát khỏi giới hạn linh lực thông thường, mang bản chất tiên lực."
    },
    {
      rank: 7,
      id: "de",
      label: "Đế giai",
      short: "Đế",
      tierMin: 13,
      tierMax: 13,
      realms: ["Đạo Tổ"],
      energy: "Đạo vận, sức mạnh gần với quy luật gốc của trời đất",
      material: "Đạo tắc, hỗn độn tinh hoa, di vật của Đạo Tổ",
      refinement: "Không còn là chế tạo thông thường; cần ngộ đạo và đánh đổi",
      cap: "Chỉ phát huy trọn vẹn ở Đạo Tổ",
      use: "Bảo vật chí tôn, đan đạo vận, vật phẩm kết thúc hành trình",
      economy: "Truyền thuyết; không có nguồn cung ổn định, không bán đại trà",
      lore: "Cấp bậc cao nhất của hệ thống vật phẩm, gắn với Đạo Tổ và đạo vận. Không đại diện cho một Đế Giới hay cảnh giới sau Đạo Tổ."
    }
  ],
  QUALITIES: [
    {
      quality: 1,
      id: "ha",
      label: "Hạ phẩm",
      short: "Hạ",
      sub: 0,
      colorName: "Lục",
      color: "#6fcf7a",
      purity: "Tạp chất nhiều, chỉ đạt công dụng cơ bản",
      bonus: "Không có thuộc tính phụ; hiệu ứng đặc biệt gần như không xuất hiện",
      stability: "Dễ hỏng khi cường hóa, giá trị thu hồi thấp",
      economy: "Phổ biến, giá thấp, dùng làm nguyên liệu nền"
    },
    {
      quality: 2,
      id: "trung",
      label: "Trung phẩm",
      short: "Trung",
      sub: 1,
      colorName: "Tím",
      color: "#b98cff",
      purity: "Đã loại bớt tạp chất, công dụng ổn định",
      bonus: "Có thể có một thuộc tính phụ nhỏ",
      stability: "Ổn định, hao hụt thấp khi nâng cấp",
      economy: "Phổ thông trong giao dịch giữa tu sĩ"
    },
    {
      quality: 3,
      id: "thuong",
      label: "Thượng phẩm",
      short: "Thượng",
      sub: 2,
      colorName: "Vàng",
      color: "#f3ca72",
      purity: "Tinh thuần, hoàn thiện tốt",
      bonus: "Nhiều thuộc tính phụ hơn, hiệu ứng đặc biệt bắt đầu xuất hiện",
      stability: "Bền, ít hao hụt, dễ bán lại",
      economy: "Hàng cao cấp, người chơi có thể đầu tư lâu dài"
    },
    {
      quality: 4,
      id: "cuc",
      label: "Cực phẩm",
      short: "Cực",
      sub: 3,
      colorName: "Ngũ sắc",
      color: "#ffe6a8",
      purity: "Gần như không tạp chất, đạt giới hạn của cấp bậc",
      bonus: "Nhiều thuộc tính phụ, hiệu ứng đặc biệt rõ rệt",
      stability: "Rất bền; cường hóa ít rủi ro",
      economy: "Khan hiếm, giá cao, thường là mục tiêu săn đuổi"
    },
    {
      quality: 5,
      id: "tuyet",
      label: "Tuyệt phẩm",
      short: "Tuyệt",
      sub: 4,
      colorName: "Đen trắng",
      color: "#f4f4f2",
      purity: "Hoàn mỹ trong giới hạn cấp bậc, không thể tinh luyện thêm",
      bonus: "Tối đa thuộc tính phụ và hiệu ứng đặc biệt của cấp bậc",
      stability: "Cực bền; là bản hoàn thiện hiếm có",
      economy: "Cực hiếm, thường chỉ xuất hiện từ chế tạo bậc thầy hoặc cơ duyên"
    }
  ],
  RARITY_BY_TIER: [
    "pham",
    "linh",
    "huyen",
    "dia",
    "thien",
    "thien",
    "thien",
    "thien",
    "tien",
    "tien",
    "tien",
    "tien",
    "than",
    "thanh"
  ],
  TAGS: {
    "tu-vi": "Đan bồi tu vi",
    "tham-ngo": "Đan hỗ trợ Tham ngộ",
    "hoi-phuc": "Đan hồi sinh lực / linh khí",
    "toc-do": "Đan tăng tốc tu luyện",
    "chien-dau": "Đan tăng chiến lực",
    "dot-pha": "Đan hỗ trợ đột phá",
    "giai-doc": "Đan giải độc / tẩy tâm ma",
    "khang-hieu-ung": "Đan kháng hiệu ứng xấu",
    "do-kiep": "Đan hộ kiếp",
    "tho-nguyen": "Đan tăng thọ nguyên",
    "cung-co": "Đan củng cố vĩnh viễn",
    "ha-gioi": "Đan Hạ Giới (tier 0-4)",
    "linh-gioi": "Đan Linh Giới (tier 5-8)",
    "tien-gioi": "Đan Tiên Giới (tier 9-13)",
    "dan-thuong": "Đan thường",
    "dan-hiem": "Đan hiếm, cần bí tịch luyện đan cấp cao"
  },
  EFFECT_TAGS: {
    TU_VI: "tu-vi",
    THAM_NGO: "tham-ngo",
    HOI_PHUC: "hoi-phuc",
    HOI_HP: "hoi-phuc",
    HOI_MP: "hoi-phuc",
    BUFF_TOC: "toc-do",
    CHIEN_DAU: "chien-dau",
    DOT_PHA: "dot-pha",
    GIAI_DOC: "giai-doc",
    KHANG_HIEU_UNG: "khang-hieu-ung",
    KIEP: "do-kiep",
    THO_NGUYEN: "tho-nguyen",
    CUNG_CO: "cung-co"
  }
} as const;
