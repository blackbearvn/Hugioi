/**
 * Phân loại linh căn (tài liệu B2), chép nguyên từ `data/roots.js`.
 * Sinh lại bằng `node tools/port-data.mjs`.
 */

export const ROOTS = {
  ELEMENTS: ["Kim", "Mộc", "Thủy", "Hỏa", "Thổ"],
  DI_LINH_CAN: {
    bang: {
      name: "Băng",
      from: [2],
      role: "Hộ thể · dưỡng khí",
      desc: "Thủy linh căn dị biến, sở trường phòng ngự và linh lực; khắc hệ gốc, không chịu tương khắc ngược.",
      effects: {
        guard: 0.08,
        mp: 0.1
      }
    },
    loi: {
      name: "Lôi",
      from: [3, 2],
      role: "Công phạt · bạo kích",
      desc: "Hỏa hoặc Thủy linh căn dị biến, sở trường công phạt; khắc hệ gốc, không chịu tương khắc ngược.",
      effects: {
        attack: 0.1,
        crit: 0.05
      }
    },
    phong: {
      name: "Phong",
      from: [1, 2],
      role: "Tốc độ · né tránh",
      desc: "Biến thể của Mộc hoặc Thủy; khắc hệ gốc và không bị hệ gốc khắc.",
      effects: {
        dodge: 0.1,
        sta: 0.1
      }
    },
    doc: {
      name: "Độc",
      from: [1, 4],
      role: "Sinh cơ · công phạt",
      desc: "Mộc hoặc Thổ linh căn dị biến, tăng sinh lực và công kích; khắc hệ gốc, không chịu tương khắc ngược.",
      effects: {
        hp: 0.05,
        attack: 0.05
      }
    }
  },
  DI_KEYS: ["bang", "loi", "phong", "doc"],
  CHAOS: {
    base: 0.01,
    luck: 0.005,
    pity: 0.015,
    pityMax: 0.15,
    cap: 0.25
  },
  GROUPS: [
    {
      id: "ngu_hanh",
      name: "Ngũ hành cơ bản",
      lead: "Số hệ đạt từ 50 điểm quyết định loại. Càng ít hệ, linh lực càng tinh thuần."
    },
    {
      id: "di",
      name: "Dị linh căn",
      lead: "Linh căn ngũ hành dị biến, hấp thu linh khí nhanh hơn Thiên linh căn; mỗi hệ có sở trường hộ thể hoặc công phạt riêng."
    },
    {
      id: "chi_ton",
      name: "Chí tôn",
      lead: "Linh căn hiếm có bậc nhất, vượt ngoài ngũ hành thông thường."
    }
  ],
  TYPES: {
    "Vô": {
      group: "ngu_hanh",
      order: -1,
      how: "Không hệ nào đạt 50 điểm",
      desc: "Căn cơ dẫn khí mỏng manh, Pháp tu tiến cảnh rất chậm. Vẫn có thể cầu đạo, hoặc chọn rèn nhục thân theo đường Thể tu."
    },
    "Ngụy": {
      group: "ngu_hanh",
      order: 0,
      how: "Cả năm hệ đều đạt từ 50 điểm",
      desc: "Ngũ hành pha tạp, hấp thu linh khí chậm. Kiên trì vượt lôi kiếp vẫn có cơ hội thức tỉnh Hỗn Độn linh căn."
    },
    "Tứ hành": {
      group: "ngu_hanh",
      order: 1,
      how: "Bốn hệ đạt từ 50 điểm",
      desc: "Tiềm lực hạn chế, cần đan dược hỗ trợ để vượt bình cảnh."
    },
    "Tam hành": {
      group: "ngu_hanh",
      order: 2,
      how: "Ba hệ đạt từ 50 điểm",
      desc: "Chân linh căn: ổn định, đủ sức trúc cơ và tiến xa."
    },
    Song: {
      group: "ngu_hanh",
      order: 3,
      how: "Hai hệ đạt từ 50 điểm",
      desc: "Tốc độ nhanh, dễ vượt các bình cảnh nhỏ."
    },
    "Thiên": {
      group: "ngu_hanh",
      order: 4,
      how: "Đúng một hệ thuần",
      desc: "Một hệ ngũ hành tinh thuần, hấp thụ linh khí cực nhanh. Không có biến thể hay thế mạnh riêng như Dị."
    },
    "Dị": {
      group: "di",
      order: 0,
      how: "Một hệ gốc biến dị: Băng, Lôi, Phong hoặc Độc",
      desc: "Linh căn dị biến thành Băng, Lôi, Phong hoặc Độc, mỗi hệ mang sở trường tu hành riêng."
    },
    "Hỗn Độn": {
      group: "chi_ton",
      order: 0,
      how: "Chỉ có thể thức tỉnh sau khi vượt lôi kiếp",
      desc: "Giữ các hệ thành phần ban đầu; khắc ngũ hành và dị, không bị khắc."
    }
  }
} as const;
