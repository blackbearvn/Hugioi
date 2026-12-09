/**
 * Khởi nguyên, thiên mệnh, đạo lộ — dữ liệu thuần chép từ `data/character.js`.
 * Phần có hàm (hiệu ứng thiên phú, thành tựu, Thiên Mệnh Các) nằm ở
 * `packages/engine/src/character.ts`.
 * Sinh lại bằng `node tools/port-data.mjs`.
 */

export const CHARACTER_DATA = {
  RACES: [
    ["pham", "Phàm Nhân", 52],
    ["linh", "Tu Tiên Thế Gia", 28],
    ["huyen", "Cổ Tộc", 13],
    ["ba", "Chiến Tộc", 5],
    ["thanh", "Thánh Môn Đạo Tử", 2],
    ["hon_don", "Hỗn Độn Di Mạch", 0]
  ],
  LEGACY_RACES: {
    tien: "pham",
    tien_due: "pham",
    nhan: "pham",
    ma: "pham",
    yeu: "pham",
    thu: "pham"
  },
  NAME_MAX: 8,
  TALENT_MAX: 8,
  META_UPGRADES: {
    exp: {
      name: "Đạo Tâm",
      icon: "✧",
      desc: "+3% tốc độ hấp thụ linh khí trong kiếp hiện tại.",
      cost: [2, 3, 5, 7, 10],
      max: 5
    },
    stone: {
      name: "Túi Càn Khôn",
      icon: "◈",
      desc: "+20 linh thạch khi tạo nhân vật trong kiếp này.",
      cost: [1, 2, 3, 4, 6],
      max: 5
    },
    life: {
      name: "Trường Sinh",
      icon: "❋",
      desc: "+5 năm thọ nguyên trong kiếp hiện tại.",
      cost: [2, 3, 4, 6, 8],
      max: 5
    },
    luck: {
      name: "Thiên Vận",
      icon: "✦",
      desc: "+0,5% bạo kích và +0,3% xác suất đột phá trong kiếp này.",
      cost: [3, 5, 8],
      max: 3
    }
  },
  PAVILION_STATS: {
    tuongMao: {
      name: "Tướng Mạo",
      desc: "Tăng thiện cảm khi tặng lễ",
      max: 20
    },
    phucDuyen: {
      name: "Phúc Duyên",
      desc: "Tăng lợi tức chiến lợi phẩm",
      max: 20
    },
    canCot: {
      name: "Căn Cốt",
      desc: "Tăng sinh lực và công kích",
      max: 20
    },
    ngoTinh: {
      name: "Ngộ Tính",
      desc: "Tăng tốc độ tu luyện và học công pháp",
      max: 20
    },
    vanKhi: {
      name: "Vận Khí",
      desc: "Tăng tương đối tỷ lệ bạo kích và đột phá",
      max: 20
    },
    coDuyen: {
      name: "Cơ Duyên",
      desc: "Tăng cơ hội gặp kỳ ngộ",
      max: 20
    }
  },
  PAVILION_RELICS: {
    tuiLinhThach: {
      name: "Túi Linh Thạch",
      desc: "Kiếp sau nhận thêm 200 linh thạch",
      cost: 20,
      maxStored: 5
    },
    nguDaoNgoc: {
      name: "Ngộ Đạo Ngọc",
      desc: "Kiếp sau nhận 15% tu vi tầng đầu",
      cost: 45,
      maxStored: 5
    },
    truongSinhNgoc: {
      name: "Trường Sinh Ngọc",
      desc: "Kiếp sau tăng 1 năm thọ nguyên",
      cost: 35,
      maxStored: 5
    }
  },
  PAVILION_STARTER: {
    destinyExp: {
      name: "Dấu Ấn · Đạo Tâm",
      desc: "+3% tốc độ hấp thụ linh khí trong kiếp hiện tại.",
      cost: 4,
      max: 1,
      destiny: "exp",
      group: "destiny"
    },
    destinyStone: {
      name: "Dấu Ấn · Túi Càn Khôn",
      desc: "+20 linh thạch khi tạo nhân vật trong kiếp này.",
      cost: 3,
      max: 1,
      destiny: "stone",
      group: "destiny"
    },
    destinyLife: {
      name: "Dấu Ấn · Trường Sinh",
      desc: "+5 năm thọ nguyên trong kiếp hiện tại.",
      cost: 4,
      max: 1,
      destiny: "life",
      group: "destiny"
    },
    destinyLuck: {
      name: "Dấu Ấn · Thiên Vận",
      desc: "+0,5% bạo kích và +0,3% xác suất đột phá trong kiếp này.",
      cost: 5,
      max: 1,
      destiny: "luck",
      group: "destiny"
    },
    talentPoint: {
      name: "Điểm Thiên Phú",
      desc: "+1 điểm phân bổ lúc tạo đạo thân (tối đa 4).",
      cost: 4,
      max: 4
    },
    linhThach: {
      name: "Linh Thạch Nhập Thế",
      desc: "+200 linh thạch khởi đầu.",
      cost: 2,
      max: 2
    },
    tuKhiDan: {
      name: "Kim Nguyên Đan",
      desc: "+2 Kim Nguyên Đan trong hành trang khi lập đạo thân.",
      cost: 3,
      max: 2
    },
    boiNguyenDan: {
      name: "Huyết Châu Đan",
      desc: "+2 Huyết Châu Đan hồi phục khi lập đạo thân.",
      cost: 2,
      max: 2
    }
  },
  STARTER_GRANT: 10,
  STARTER_TALENT_MAX: 4,
  RACE_LIFE: {
    pham: 0.9,
    linh: 1,
    huyen: 1.1,
    ba: 1.2,
    thanh: 1.4,
    hon_don: 1.6
  },
  RACE_BONUS: {
    pham: {
      hp: 0.03,
      def: 0.03
    },
    linh: {
      hp: 0.06,
      def: 0.06,
      rate: 0.03
    },
    huyen: {
      hp: 0.1,
      def: 0.1,
      rate: 0.05
    },
    ba: {
      hp: 0.18,
      def: 0.15,
      atk: 0.05,
      rate: 0.05
    },
    thanh: {
      hp: 0.25,
      def: 0.25,
      atk: 0.1,
      rate: 0.1,
      luck: 0.03
    },
    hon_don: {
      hp: 0.4,
      def: 0.4,
      atk: 0.2,
      rate: 0.15,
      luck: 0.05
    }
  },
  PATHS: {
    kiem: {
      name: "Kiếm tu",
      role: "Nhánh Pháp tu",
      desc: "Nhánh Pháp tu thiên về kiếm: công kích +14%; sinh lực −8%, phòng thủ −6%, linh lực −10%.",
      open: false,
      starter: ["BT-038"],
      combat: {
        hp: 0.92,
        atk: 1.14,
        def: 0.94,
        mp: 0.9,
        manualCost: 1
      }
    },
    the: {
      name: "Thể tu",
      role: "Rèn luyện nhục thân",
      desc: "Lấy khí huyết rèn thân; chọn Kim Thân, Bá Thể, Huyễn Ảnh hoặc Cuồng Bạo Chiến Thể, cùng rèn thân và khai khiếu.",
      open: true,
      starter: ["BT-002", "BT-003"]
    },
    phap: {
      name: "Pháp tu",
      role: "Tu luyện linh lực",
      desc: "Luyện tu vi theo linh căn; chọn Nho tu, Kiếm tu, Đan tu hoặc Cầm tu. Nho tu (nhánh gốc) có linh lực +15% và công pháp tốn ít hơn 12% linh lực.",
      open: true,
      starter: ["BT-006"],
      combat: {
        hp: 1,
        atk: 1,
        def: 1,
        mp: 1.15,
        manualCost: 0.88
      }
    },
    ma: {
      name: "Ma tu",
      role: "Lấy huyết dưỡng chiến",
      desc: "Vận ma công đoạt sinh cơ của địch, đổi sự an ổn của đạo tâm lấy uy lực.",
      open: false,
      starter: []
    },
    dan: {
      name: "Đan tu",
      role: "Nhánh Pháp tu",
      desc: "Lấy đan đạo dưỡng sinh, sở trường luyện đan và hồi phục; thuộc nhánh Pháp tu.",
      open: false,
      starter: ["BT-002", "BT-CP-900"]
    }
  },
  PHAP_BRANCHES: {
    kiem: {
      name: "Kiếm tu",
      role: "Công phạt bằng kiếm",
      desc: "Công kích +14%; sinh lực −8%, phòng thủ −6%, linh lực −10%. Chuyên tu kiếm pháp, đổi ưu thế linh lực của Nho tu gốc lấy sức công phạt.",
      starter: ["BT-038"],
      combat: {
        hp: 0.92,
        atk: 1.14,
        def: 0.94,
        mp: 0.9,
        manualCost: 1
      }
    },
    dan: {
      name: "Đan tu",
      role: "Hồi phục và hộ thuẫn",
      desc: "Tay nghề luyện đan +0,2, hiệu lực hồi phục +15%, sinh lực +5%; công kích −6%. Vẫn dùng pháp bảo của Pháp tu.",
      alchemy: 0.2,
      heal: 0.15,
      hp: 0.05,
      attack: -0.06
    },
    cam_tu: {
      name: "Cầm tu",
      role: "Âm luật, thân pháp và trợ lực",
      desc: "Thân pháp +10%, né tránh +4%, hiệu lực hồi phục +12%, linh lực +10% và công pháp tốn ít hơn 10% linh lực; công kích −6%. Lấy tiếng đàn điều tức, hợp lối đánh linh hoạt và nâng đỡ.",
      starter: ["BT-006"],
      combat: {
        hp: 1,
        atk: 0.94,
        def: 1,
        mp: 1.1,
        spd: 1.1,
        manualCost: 0.9
      },
      heal: 0.12,
      dodge: 0.04
    }
  },
  BODY_BRANCHES: {
    kim_than: {
      name: "Kim Thân",
      role: "Phòng ngự",
      style: "Trấn thủ · Thân vững như núi",
      desc: "Khí huyết +18%, phòng thủ +28%, giảm 8% sát thương nhận vào; công kích và thân pháp −10%, có 30% cơ hội kháng choáng hoặc đóng băng.",
      starter: ["BT-002", "BT-003"],
      combat: {
        hp: 1.18,
        atk: 0.9,
        def: 1.28,
        spd: 0.9
      },
      traits: {
        reduction: 0.08,
        resist: 0.3
      }
    },
    ba_the: {
      name: "Bá Thể",
      role: "Sức mạnh",
      style: "Công phạt · Cận chiến áp đảo",
      desc: "Công kích +22%, xuyên 18% phòng thủ, sát thương bạo kích +0,20 lần; phòng thủ −10%, thân pháp −4%.",
      starter: ["BT-002", "BT-003"],
      combat: {
        hp: 1,
        atk: 1.22,
        def: 0.9,
        spd: 0.96
      },
      critDmg: 0.2,
      traits: {
        penetration: 0.18
      }
    },
    huyen_anh: {
      name: "Huyễn Ảnh",
      role: "Tốc độ",
      style: "Thân pháp · Né tránh và liên kích",
      desc: "Thân pháp +24%, công kích +4%, né tránh +10 điểm phần trăm; khí huyết và phòng thủ −8%. Đòn đánh có 22% cơ hội tạo ảnh thân đánh bồi với 45% uy lực.",
      starter: ["BT-002", "BT-003"],
      combat: {
        hp: 0.92,
        atk: 1.04,
        def: 0.92,
        spd: 1.24
      },
      dodge: 0.1,
      traits: {
        comboChance: 0.22,
        comboMultiplier: 0.45
      }
    },
    cuong_bao_chien_the: {
      name: "Cuồng Bạo Chiến Thể",
      role: "Bộc phát",
      style: "Cuồng chiến · Càng nguy cấp càng mạnh",
      desc: "Khí huyết +15%, công kích +10%; khi khí huyết suy giảm, sát thương tăng dần đến 28%. Đòn đánh hồi 7% sát thương đã gây, tối đa 2% khí huyết tối đa mỗi hành động.",
      starter: ["BT-002", "BT-003"],
      combat: {
        hp: 1.15,
        atk: 1.1,
        def: 0.95,
        spd: 1
      },
      heal: 0.1,
      traits: {
        rage: 0.28,
        lifesteal: 0.07,
        healCap: 0.02
      }
    }
  },
  LEGACY_BODY_BRANCHES: {
    du_than: "huyen_anh",
    huyet_the: "cuong_bao_chien_the",
    linh_the: "huyen_anh"
  },
  DEMON: {
    threshold: 30,
    gain: 6,
    mpPct: 0.2,
    cooldown: 4,
    origins: {
      heart_demon: {
        name: "Tâm Ma",
        desc: "Tâm cảnh rạn nứt, Tâm Ma đã đủ mạnh để chen vào đan điền."
      },
      demonic_manual: {
        name: "Ma công tàn quyển",
        desc: "Một trang công pháp Ma đạo còn sót lại, đủ để dẫn lối nhưng không đủ để thoát ra."
      }
    },
    skills: {
      the: {
        name: "Huyết Ma Quyền",
        desc: "Dồn ma khí vào một quyền, đoạt sinh cơ của địch để hồi phục; Tâm Ma theo đó tăng lên.",
        mult: 2.6,
        mpPct: 0.22,
        cooldown: 4,
        tamMa: 6,
        heal: 0.12
      },
      phap: {
        name: "Phần Thiên Ma Hỏa",
        desc: "Dồn linh lực thành ma hỏa, sát thương mạnh nhưng làm Tâm Ma tăng.",
        mult: 2.7,
        mpPct: 0.2,
        cooldown: 3,
        tamMa: 7
      },
      kiem: {
        name: "Ma Kiếm Trảm Hồn",
        desc: "Một kiếm chém thẳng thần hồn, sát thương cao nhưng dễ lộ ma khí.",
        mult: 2.9,
        mpPct: 0.18,
        cooldown: 4,
        tamMa: 8
      }
    }
  },
  DEFAULT_PATH: "phap"
} as const;
