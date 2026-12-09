// @ts-nocheck - dữ liệu sinh tự động từ thiết kế 1.0/2.0
/* HỆ THỐNG VẬT PHẨM 2.0 · DỮ LIỆU RUNTIME
   Sinh bởi tools/build-runtime-item-system-2.mjs. Đừng sửa tay.
   Nguồn: asset-sources/items/system/base-design.json
          asset-sources/items/system/design.json */
const root = typeof window !== 'undefined' ? window : globalThis;
const API = {
 "schemaVersion": "2.0-runtime",
 "source": "docs/superpowers/specs/2026-12-06-*-design.json",
 "QUALITY_POTENCY": [
  1,
  1.1,
  1.22,
  1.36,
  1.5
 ],
 "POLICY": {
  "maxForgeQuality": 3,
  "enlightenment": {
   "catalystByTier": {
    "0": "MAT-001",
    "1": "MAT-005",
    "2": "MAT-009",
    "3": "MAT-012",
    "4": "MAT-016",
    "5": "MAT-019",
    "6": "MAT-023",
    "7": "MAT-026",
    "8": "MAT-031",
    "9": "MAT-035",
    "10": "MAT-037",
    "11": "MAT-041",
    "12": "MAT-044",
    "13": "MAT-052"
   },
   "catalystCount": 1,
   "feeMultiplier": 1
  },
  "qualityUpgradeSuccess": [
   1,
   1,
   0.6,
   0.3
  ],
  "equipmentMultiplier": [
   1,
   2,
   4,
   8,
   16
  ],
  "qualityPotency": [
   1,
   1.1,
   1.22,
   1.36,
   1.5
  ],
  "manualPower": [
   1,
   1.12,
   1.25,
   1.38,
   1.5
  ],
  "caps": {
   "critTotal": 0.75,
   "alchemyChance": 0.95,
   "damageMultiplier": 4,
   "healPerCast": 0.35,
   "guardOfDef": 0.5,
   "evadeTotal": 0.6,
   "mpCost": 0.45,
   "ultimatePerBattle": 1,
   "lifestealPerAction": 0.02,
   "newDamageReductionGroup": 0.15,
   "cooldownReduction": 0.3,
   "manualPower": 1.5,
   "pillHealInstant": 0.3,
   "pillHealPeriodic": 0.1,
   "pillShield": 0.25,
   "pillDamageBonus": 0.35,
   "pillPenEquipment": 0.14,
   "pillPenPill": 0.08
  },
  "pricing": {
   "equipmentValueMultiplier": 3,
   "pillSaleRatio": 0.25,
   "defaultSaleRatio": 0.4,
   "maxNpcDiscount": 0.3
  },
  "professions": {
   "maxForgeFeeDiscount": 0.25,
   "maxInkDiscount": 0.2,
   "talismanYields": [
    2,
    3,
    4
   ]
  },
  "talisman": {
   "baseYield": 2,
   "professionYields": [
    2,
    3,
    4
   ],
   "herbsPerOutput": 2,
   "paperPerOutput": 1,
   "inkPerOutput": 1,
   "materialQualityScaling": true,
   "feeRatio": 0.05,
   "feeOnBatchValue": true
  },
  "sharedState": {
   "overlappingCoefficient": "max",
   "duplicateTriggers": false,
   "derivedHitProcs": false,
   "derivedHitCrit": false,
   "derivedHitLifesteal": false,
   "recoveryPairsPerBattle": 5,
   "followupsPerAction": 1
  },
  "pills": {
   "cooldownOwnActions": 5,
   "dosesPerBattle": 2,
   "dosesPer60Seconds": 2,
   "realtimeCooldownSeconds": 30,
   "preparationExpirySeconds": 60
  }
 },
 "BRANCHES": [
  {
   "id": "nho",
   "path": "phap",
   "name": "Nho tu",
   "set": "Văn Tâm Định Ấn",
   "manualCode": "BT-DL-001",
   "pills": [
    "PILL-DL-001",
    "PILL-DL-002",
    "PILL-DL-003"
   ],
   "shared": "PILL-009",
   "cultivation": "Đạo Ấn",
   "condition": {
    "path": "phap",
    "branch": ""
   }
  },
  {
   "id": "kiem",
   "path": "phap",
   "name": "Kiếm tu",
   "set": "Trầm Ngân Quy Kiếm",
   "manualCode": "BT-DL-002",
   "pills": [
    "PILL-DL-004",
    "PILL-DL-005",
    "PILL-DL-006"
   ],
   "shared": "PILL-009",
   "cultivation": "Kiếm Linh",
   "condition": {
    "path": "phap",
    "branch": "kiem"
   }
  },
  {
   "id": "dan",
   "path": "phap",
   "name": "Đan tu",
   "set": "Ôn Lô Dưỡng Mạch",
   "manualCode": "BT-DL-003",
   "pills": [
    "PILL-DL-007",
    "PILL-DL-008",
    "PILL-DL-009"
   ],
   "shared": "PILL-018",
   "cultivation": "Linh Hỏa",
   "condition": {
    "path": "phap",
    "branch": "dan"
   }
  },
  {
   "id": "cam_tu",
   "path": "phap",
   "name": "Cầm tu",
   "set": "Lưu Huyền Hồi Âm",
   "manualCode": "BT-DL-004",
   "pills": [
    "PILL-DL-010",
    "PILL-DL-011",
    "PILL-DL-012"
   ],
   "shared": "PILL-009",
   "cultivation": "Đạo Ấn",
   "condition": {
    "path": "phap",
    "branch": "cam_tu"
   }
  },
  {
   "id": "kim_than",
   "path": "the",
   "name": "Kim Thân",
   "set": "Quy Nhạc Kim Thân",
   "manualCode": "BT-DL-005",
   "pills": [
    "PILL-DL-013",
    "PILL-DL-014",
    "PILL-DL-015"
   ],
   "shared": "PILL-017",
   "cultivation": "Linh Cốt",
   "condition": {
    "path": "the",
    "branch": "kim_than"
   }
  },
  {
   "id": "ba_the",
   "path": "the",
   "name": "Bá Thể",
   "set": "Đoạn Nhạc Bá Thể",
   "manualCode": "BT-DL-006",
   "pills": [
    "PILL-DL-016",
    "PILL-DL-017",
    "PILL-DL-018"
   ],
   "shared": "PILL-018",
   "cultivation": "Linh Cốt",
   "condition": {
    "path": "the",
    "branch": "ba_the"
   }
  },
  {
   "id": "huyen_anh",
   "path": "the",
   "name": "Huyễn Ảnh",
   "set": "Vô Tung Lưu Ảnh",
   "manualCode": "BT-DL-007",
   "pills": [
    "PILL-DL-019",
    "PILL-DL-020",
    "PILL-DL-021"
   ],
   "shared": "PILL-013",
   "cultivation": "Linh Cốt",
   "condition": {
    "path": "the",
    "branch": "huyen_anh"
   }
  },
  {
   "id": "cuong_bao_chien_the",
   "path": "the",
   "name": "Cuồng Bạo Chiến Thể",
   "set": "Tàng Nộ Huyết Chiến",
   "manualCode": "BT-DL-008",
   "pills": [
    "PILL-DL-022",
    "PILL-DL-023",
    "PILL-DL-024"
   ],
   "shared": "PILL-018",
   "cultivation": "Linh Cốt",
   "condition": {
    "path": "the",
    "branch": "cuong_bao_chien_the"
   }
  }
 ],
 "QUALITY_MULT": [
  1,
  1.12,
  1.25,
  1.38,
  1.5
 ],
 "BRANCH_PATH": {
  "nho": "phap",
  "kiem": "phap",
  "dan": "phap",
  "cam_tu": "phap",
  "kim_than": "the",
  "ba_the": "the",
  "huyen_anh": "the",
  "cuong_bao_chien_the": "the"
 },
 "EQUIPMENT": [
  {
   "id": "it_eq_van_tam_dinh_an_weapon_01",
   "code": "EQ-DL-001",
   "name": "Mặc Trì Vấn Tâm Bút",
   "kind": "EQ",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "branchId": "nho",
   "path": "phap",
   "setId": "set_dao_van_tam_dinh_an",
   "slotRole": "weapon",
   "slotLabel": "Vũ khí/pháp bảo chính",
   "bodyOnly": false,
   "category": "Pháp bảo",
   "description": "Dồn chỉ số vào ngoại tu công kích. Phân bổ vũ khí/pháp bảo chính của Nho tu; Uy lực ngoại tu công kích.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Mặc Trì Vấn Tâm Bút",
   "design": {
    "mã PB": "EQ-DL-001",
    "tên pháp bảo": "Mặc Trì Vấn Tâm Bút",
    "độ hiếm": "huyền",
    "loại": "vũ khí",
    "công dụng": "Dồn chỉ số vào ngoại tu công kích.",
    "hp cộng": 64,
    "mp cộng": 0,
    "atk cộng": 83.2,
    "def cộng": 3.2,
    "crit cộng (%)": 0,
    "eva cộng (%)": 0,
    "sta cộng": 0,
    "yêu cầu": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "group": "pháp bảo",
    "designId": "EQ-DL-001"
   },
   "system2": {
    "branchId": "nho",
    "path": "phap",
    "setId": "set_dao_van_tam_dinh_an",
    "slotRole": "weapon",
    "slotLabel": "Vũ khí/pháp bảo chính",
    "weights": {
     "HP": 0.01,
     "ATK": 0.13,
     "DEF": 0.01
    },
    "baseStats": {
     "HP": 64,
     "ATK": 83.2,
     "DEF": 3.2
    },
    "affix": {
     "id": "aff_dao_manual_damage",
     "value": 0.02,
     "minQuality": 2
    },
    "alternateAffix": {
     "id": "aff_dao_penetration",
     "value": 0.02,
     "minQuality": 2
    },
    "recipe": {
     "main": {
      "material": "MAT-009",
      "countAtQuality1": 2
     },
     "alternative": {
      "material": "MAT-010",
      "countAtQuality1": 3
     },
     "countMultiplier": "2 ** (quality - 1)",
     "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
     "output": 1,
     "success": 1
    },
    "sources": [
     "src_dao_shop",
     "src_dao_forge"
    ],
    "design": {
     "role": "Dồn chỉ số vào ngoại tu công kích.",
     "identity": "Phân bổ vũ khí/pháp bảo chính của Nho tu; Uy lực ngoại tu công kích.",
     "tradeoff": "Chiếm 1 trong 4 ô; chỉ số HP/ATK/DEF cùng ngân sách 0,15. Dòng phụ và cộng hưởng không hoạt động nếu sai nhánh.",
     "progression": "Bắt đầu tier 2, thay bằng cùng họ ở tier cao hơn; giữ vai trò và hệ số, không nhân lại hiệu ứng đặc biệt."
    },
    "tags": [
     "dao-lo",
     "nho",
     "weapon"
    ]
   },
   "recipe": {
    "main": {
     "material": "MAT-009",
     "countAtQuality1": 2
    },
    "alternative": {
     "material": "MAT-010",
     "countAtQuality1": 3
    },
    "countMultiplier": "2 ** (quality - 1)",
    "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
    "output": 1,
    "success": 1
   },
   "sources": [
    "src_dao_shop",
    "src_dao_forge"
   ],
   "tags": [
    "dao-lo",
    "nho",
    "weapon"
   ]
  },
  {
   "id": "it_eq_van_tam_dinh_an_armor_01",
   "code": "EQ-DL-002",
   "name": "Tĩnh Văn Pháp Y",
   "kind": "EQ",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "branchId": "nho",
   "path": "phap",
   "setId": "set_dao_van_tam_dinh_an",
   "slotRole": "armor",
   "slotLabel": "Hộ thân",
   "bodyOnly": false,
   "category": "Pháp bảo",
   "description": "Bảo toàn nhịp vận công trước khống chế. Phân bổ hộ thân của Nho tu; Giảm thời gian khống chế.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Tĩnh Văn Pháp Y",
   "design": {
    "mã PB": "EQ-DL-002",
    "tên pháp bảo": "Tĩnh Văn Pháp Y",
    "độ hiếm": "huyền",
    "loại": "giáp",
    "công dụng": "Bảo toàn nhịp vận công trước khống chế.",
    "hp cộng": 512,
    "mp cộng": 0,
    "atk cộng": 0,
    "def cộng": 22.4,
    "crit cộng (%)": 0,
    "eva cộng (%)": 0,
    "sta cộng": 0,
    "yêu cầu": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "group": "pháp bảo",
    "designId": "EQ-DL-002"
   },
   "system2": {
    "branchId": "nho",
    "path": "phap",
    "setId": "set_dao_van_tam_dinh_an",
    "slotRole": "armor",
    "slotLabel": "Hộ thân",
    "weights": {
     "HP": 0.08,
     "ATK": 0,
     "DEF": 0.07
    },
    "baseStats": {
     "HP": 512,
     "ATK": 0,
     "DEF": 22.4
    },
    "affix": {
     "id": "aff_dao_control_duration",
     "value": 0.03,
     "minQuality": 2
    },
    "alternateAffix": {
     "id": "aff_dao_damage_reduction",
     "value": 0.01,
     "minQuality": 2
    },
    "recipe": {
     "main": {
      "material": "MAT-011",
      "countAtQuality1": 2
     },
     "alternative": {
      "material": "MAT-009",
      "countAtQuality1": 3
     },
     "countMultiplier": "2 ** (quality - 1)",
     "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
     "output": 1,
     "success": 1
    },
    "sources": [
     "src_dao_shop",
     "src_dao_forge"
    ],
    "design": {
     "role": "Bảo toàn nhịp vận công trước khống chế.",
     "identity": "Phân bổ hộ thân của Nho tu; Giảm thời gian khống chế.",
     "tradeoff": "Chiếm 1 trong 4 ô; chỉ số HP/ATK/DEF cùng ngân sách 0,15. Dòng phụ và cộng hưởng không hoạt động nếu sai nhánh.",
     "progression": "Bắt đầu tier 2, thay bằng cùng họ ở tier cao hơn; giữ vai trò và hệ số, không nhân lại hiệu ứng đặc biệt."
    },
    "tags": [
     "dao-lo",
     "nho",
     "armor"
    ]
   },
   "recipe": {
    "main": {
     "material": "MAT-011",
     "countAtQuality1": 2
    },
    "alternative": {
     "material": "MAT-009",
     "countAtQuality1": 3
    },
    "countMultiplier": "2 ** (quality - 1)",
    "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
    "output": 1,
    "success": 1
   },
   "sources": [
    "src_dao_shop",
    "src_dao_forge"
   ],
   "tags": [
    "dao-lo",
    "nho",
    "armor"
   ]
  },
  {
   "id": "it_eq_van_tam_dinh_an_accessory_01",
   "code": "EQ-DL-003",
   "name": "Hàm Chương Ngọc Bội",
   "kind": "EQ",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "branchId": "nho",
   "path": "phap",
   "setId": "set_dao_van_tam_dinh_an",
   "slotRole": "accessory",
   "slotLabel": "Trang sức",
   "bodyOnly": false,
   "category": "Pháp bảo",
   "description": "Dự trữ linh lực cho chuỗi dài. Phân bổ trang sức của Nho tu; Linh lực tối đa.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Hàm Chương Ngọc Bội",
   "design": {
    "mã PB": "EQ-DL-003",
    "tên pháp bảo": "Hàm Chương Ngọc Bội",
    "độ hiếm": "huyền",
    "loại": "trang sức",
    "công dụng": "Dự trữ linh lực cho chuỗi dài.",
    "hp cộng": 192,
    "mp cộng": 0,
    "atk cộng": 51.2,
    "def cộng": 12.8,
    "crit cộng (%)": 0,
    "eva cộng (%)": 0,
    "sta cộng": 0,
    "yêu cầu": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "group": "pháp bảo",
    "designId": "EQ-DL-003"
   },
   "system2": {
    "branchId": "nho",
    "path": "phap",
    "setId": "set_dao_van_tam_dinh_an",
    "slotRole": "accessory",
    "slotLabel": "Trang sức",
    "weights": {
     "HP": 0.03,
     "ATK": 0.08,
     "DEF": 0.04
    },
    "baseStats": {
     "HP": 192,
     "ATK": 51.2,
     "DEF": 12.8
    },
    "affix": {
     "id": "aff_dao_max_mp",
     "value": 0.03,
     "minQuality": 2
    },
    "alternateAffix": {
     "id": "aff_dao_crit",
     "value": 0.01,
     "minQuality": 2
    },
    "recipe": {
     "main": {
      "material": "MAT-011",
      "countAtQuality1": 2
     },
     "alternative": {
      "material": "MAT-009",
      "countAtQuality1": 3
     },
     "countMultiplier": "2 ** (quality - 1)",
     "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
     "output": 1,
     "success": 1
    },
    "sources": [
     "src_dao_shop",
     "src_dao_forge"
    ],
    "design": {
     "role": "Dự trữ linh lực cho chuỗi dài.",
     "identity": "Phân bổ trang sức của Nho tu; Linh lực tối đa.",
     "tradeoff": "Chiếm 1 trong 4 ô; chỉ số HP/ATK/DEF cùng ngân sách 0,15. Dòng phụ và cộng hưởng không hoạt động nếu sai nhánh.",
     "progression": "Bắt đầu tier 2, thay bằng cùng họ ở tier cao hơn; giữ vai trò và hệ số, không nhân lại hiệu ứng đặc biệt."
    },
    "tags": [
     "dao-lo",
     "nho",
     "accessory"
    ]
   },
   "recipe": {
    "main": {
     "material": "MAT-011",
     "countAtQuality1": 2
    },
    "alternative": {
     "material": "MAT-009",
     "countAtQuality1": 3
    },
    "countMultiplier": "2 ** (quality - 1)",
    "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
    "output": 1,
    "success": 1
   },
   "sources": [
    "src_dao_shop",
    "src_dao_forge"
   ],
   "tags": [
    "dao-lo",
    "nho",
    "accessory"
   ]
  },
  {
   "id": "it_eq_van_tam_dinh_an_artifact_01",
   "code": "EQ-DL-004",
   "name": "Quy Mạch Đạo Ấn",
   "kind": "EQ",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "branchId": "nho",
   "path": "phap",
   "setId": "set_dao_van_tam_dinh_an",
   "slotRole": "artifact",
   "slotLabel": "Pháp khí bổ trợ",
   "bodyOnly": false,
   "category": "Pháp bảo",
   "description": "Giảm giá phải trả cho mỗi lần ra chiêu. Phân bổ pháp khí bổ trợ của Nho tu; Giảm tiêu hao ngoại tu.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Quy Mạch Đạo Ấn",
   "design": {
    "mã PB": "EQ-DL-004",
    "tên pháp bảo": "Quy Mạch Đạo Ấn",
    "độ hiếm": "huyền",
    "loại": "pháp khí hỗ trợ",
    "công dụng": "Giảm giá phải trả cho mỗi lần ra chiêu.",
    "hp cộng": 256,
    "mp cộng": 0,
    "atk cộng": 32,
    "def cộng": 19.2,
    "crit cộng (%)": 0,
    "eva cộng (%)": 0,
    "sta cộng": 0,
    "yêu cầu": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "group": "pháp bảo",
    "designId": "EQ-DL-004"
   },
   "system2": {
    "branchId": "nho",
    "path": "phap",
    "setId": "set_dao_van_tam_dinh_an",
    "slotRole": "artifact",
    "slotLabel": "Pháp khí bổ trợ",
    "weights": {
     "HP": 0.04,
     "ATK": 0.05,
     "DEF": 0.06
    },
    "baseStats": {
     "HP": 256,
     "ATK": 32,
     "DEF": 19.2
    },
    "affix": {
     "id": "aff_dao_manual_cost",
     "value": 0.02,
     "minQuality": 2
    },
    "alternateAffix": {
     "id": "aff_dao_penetration",
     "value": 0.02,
     "minQuality": 2
    },
    "recipe": {
     "main": {
      "material": "MAT-010",
      "countAtQuality1": 2
     },
     "alternative": {
      "material": "MAT-011",
      "countAtQuality1": 3
     },
     "countMultiplier": "2 ** (quality - 1)",
     "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
     "output": 1,
     "success": 1
    },
    "sources": [
     "src_dao_shop",
     "src_dao_forge"
    ],
    "design": {
     "role": "Giảm giá phải trả cho mỗi lần ra chiêu.",
     "identity": "Phân bổ pháp khí bổ trợ của Nho tu; Giảm tiêu hao ngoại tu.",
     "tradeoff": "Chiếm 1 trong 4 ô; chỉ số HP/ATK/DEF cùng ngân sách 0,15. Dòng phụ và cộng hưởng không hoạt động nếu sai nhánh.",
     "progression": "Bắt đầu tier 2, thay bằng cùng họ ở tier cao hơn; giữ vai trò và hệ số, không nhân lại hiệu ứng đặc biệt."
    },
    "tags": [
     "dao-lo",
     "nho",
     "artifact"
    ]
   },
   "recipe": {
    "main": {
     "material": "MAT-010",
     "countAtQuality1": 2
    },
    "alternative": {
     "material": "MAT-011",
     "countAtQuality1": 3
    },
    "countMultiplier": "2 ** (quality - 1)",
    "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
    "output": 1,
    "success": 1
   },
   "sources": [
    "src_dao_shop",
    "src_dao_forge"
   ],
   "tags": [
    "dao-lo",
    "nho",
    "artifact"
   ]
  },
  {
   "id": "it_eq_tram_ngan_quy_kiem_weapon_01",
   "code": "EQ-DL-005",
   "name": "Trầm Ngân Kiếm",
   "kind": "EQ",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "branchId": "kiem",
   "path": "phap",
   "setId": "set_dao_tram_ngan_quy_kiem",
   "slotRole": "weapon",
   "slotLabel": "Vũ khí/pháp bảo chính",
   "bodyOnly": false,
   "category": "Pháp bảo",
   "description": "Mũi nhọn công phạt, tăng giá trị bạo kích. Phân bổ vũ khí/pháp bảo chính của Kiếm tu; Sát thương bạo kích.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Trầm Ngân Kiếm",
   "design": {
    "mã PB": "EQ-DL-005",
    "tên pháp bảo": "Trầm Ngân Kiếm",
    "độ hiếm": "huyền",
    "loại": "vũ khí",
    "công dụng": "Mũi nhọn công phạt, tăng giá trị bạo kích.",
    "hp cộng": 0,
    "mp cộng": 0,
    "atk cộng": 96,
    "def cộng": 0,
    "crit cộng (%)": 0,
    "eva cộng (%)": 0,
    "sta cộng": 0,
    "yêu cầu": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "group": "pháp bảo",
    "designId": "EQ-DL-005"
   },
   "system2": {
    "branchId": "kiem",
    "path": "phap",
    "setId": "set_dao_tram_ngan_quy_kiem",
    "slotRole": "weapon",
    "slotLabel": "Vũ khí/pháp bảo chính",
    "weights": {
     "HP": 0,
     "ATK": 0.15,
     "DEF": 0
    },
    "baseStats": {
     "HP": 0,
     "ATK": 96,
     "DEF": 0
    },
    "affix": {
     "id": "aff_dao_crit_damage",
     "value": 0.04,
     "minQuality": 2
    },
    "alternateAffix": {
     "id": "aff_dao_penetration",
     "value": 0.02,
     "minQuality": 2
    },
    "recipe": {
     "main": {
      "material": "MAT-009",
      "countAtQuality1": 2
     },
     "alternative": {
      "material": "MAT-010",
      "countAtQuality1": 3
     },
     "countMultiplier": "2 ** (quality - 1)",
     "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
     "output": 1,
     "success": 1
    },
    "sources": [
     "src_dao_shop",
     "src_dao_forge"
    ],
    "design": {
     "role": "Mũi nhọn công phạt, tăng giá trị bạo kích.",
     "identity": "Phân bổ vũ khí/pháp bảo chính của Kiếm tu; Sát thương bạo kích.",
     "tradeoff": "Chiếm 1 trong 4 ô; chỉ số HP/ATK/DEF cùng ngân sách 0,15. Dòng phụ và cộng hưởng không hoạt động nếu sai nhánh.",
     "progression": "Bắt đầu tier 2, thay bằng cùng họ ở tier cao hơn; giữ vai trò và hệ số, không nhân lại hiệu ứng đặc biệt."
    },
    "tags": [
     "dao-lo",
     "kiem",
     "weapon"
    ]
   },
   "recipe": {
    "main": {
     "material": "MAT-009",
     "countAtQuality1": 2
    },
    "alternative": {
     "material": "MAT-010",
     "countAtQuality1": 3
    },
    "countMultiplier": "2 ** (quality - 1)",
    "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
    "output": 1,
    "success": 1
   },
   "sources": [
    "src_dao_shop",
    "src_dao_forge"
   ],
   "tags": [
    "dao-lo",
    "kiem",
    "weapon"
   ]
  },
  {
   "id": "it_eq_tram_ngan_quy_kiem_armor_01",
   "code": "EQ-DL-006",
   "name": "Tàng Phong Kiếm Y",
   "kind": "EQ",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "branchId": "kiem",
   "path": "phap",
   "setId": "set_dao_tram_ngan_quy_kiem",
   "slotRole": "armor",
   "slotLabel": "Hộ thân",
   "bodyOnly": false,
   "category": "Pháp bảo",
   "description": "Giữ một khoảng né giữa những lần xuất kiếm. Phân bổ hộ thân của Kiếm tu; Né tránh.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Tàng Phong Kiếm Y",
   "design": {
    "mã PB": "EQ-DL-006",
    "tên pháp bảo": "Tàng Phong Kiếm Y",
    "độ hiếm": "huyền",
    "loại": "giáp",
    "công dụng": "Giữ một khoảng né giữa những lần xuất kiếm.",
    "hp cộng": 320,
    "mp cộng": 0,
    "atk cộng": 12.8,
    "def cộng": 25.6,
    "crit cộng (%)": 0,
    "eva cộng (%)": 0,
    "sta cộng": 0,
    "yêu cầu": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "group": "pháp bảo",
    "designId": "EQ-DL-006"
   },
   "system2": {
    "branchId": "kiem",
    "path": "phap",
    "setId": "set_dao_tram_ngan_quy_kiem",
    "slotRole": "armor",
    "slotLabel": "Hộ thân",
    "weights": {
     "HP": 0.05,
     "ATK": 0.02,
     "DEF": 0.08
    },
    "baseStats": {
     "HP": 320,
     "ATK": 12.8,
     "DEF": 25.6
    },
    "affix": {
     "id": "aff_dao_dodge",
     "value": 0.015,
     "minQuality": 2
    },
    "alternateAffix": {
     "id": "aff_dao_damage_reduction",
     "value": 0.01,
     "minQuality": 2
    },
    "recipe": {
     "main": {
      "material": "MAT-011",
      "countAtQuality1": 2
     },
     "alternative": {
      "material": "MAT-009",
      "countAtQuality1": 3
     },
     "countMultiplier": "2 ** (quality - 1)",
     "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
     "output": 1,
     "success": 1
    },
    "sources": [
     "src_dao_shop",
     "src_dao_forge"
    ],
    "design": {
     "role": "Giữ một khoảng né giữa những lần xuất kiếm.",
     "identity": "Phân bổ hộ thân của Kiếm tu; Né tránh.",
     "tradeoff": "Chiếm 1 trong 4 ô; chỉ số HP/ATK/DEF cùng ngân sách 0,15. Dòng phụ và cộng hưởng không hoạt động nếu sai nhánh.",
     "progression": "Bắt đầu tier 2, thay bằng cùng họ ở tier cao hơn; giữ vai trò và hệ số, không nhân lại hiệu ứng đặc biệt."
    },
    "tags": [
     "dao-lo",
     "kiem",
     "armor"
    ]
   },
   "recipe": {
    "main": {
     "material": "MAT-011",
     "countAtQuality1": 2
    },
    "alternative": {
     "material": "MAT-009",
     "countAtQuality1": 3
    },
    "countMultiplier": "2 ** (quality - 1)",
    "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
    "output": 1,
    "success": 1
   },
   "sources": [
    "src_dao_shop",
    "src_dao_forge"
   ],
   "tags": [
    "dao-lo",
    "kiem",
    "armor"
   ]
  },
  {
   "id": "it_eq_tram_ngan_quy_kiem_accessory_01",
   "code": "EQ-DL-007",
   "name": "Nhất Tuyến Kiếm Hoàn",
   "kind": "EQ",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "branchId": "kiem",
   "path": "phap",
   "setId": "set_dao_tram_ngan_quy_kiem",
   "slotRole": "accessory",
   "slotLabel": "Trang sức",
   "bodyOnly": false,
   "category": "Pháp bảo",
   "description": "Ổn định xác suất bạo kích của chuỗi. Phân bổ trang sức của Kiếm tu; Bạo kích.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Nhất Tuyến Kiếm Hoàn",
   "design": {
    "mã PB": "EQ-DL-007",
    "tên pháp bảo": "Nhất Tuyến Kiếm Hoàn",
    "độ hiếm": "huyền",
    "loại": "trang sức",
    "công dụng": "Ổn định xác suất bạo kích của chuỗi.",
    "hp cộng": 128,
    "mp cộng": 0,
    "atk cộng": 76.8,
    "def cộng": 3.2,
    "crit cộng (%)": 0,
    "eva cộng (%)": 0,
    "sta cộng": 0,
    "yêu cầu": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "group": "pháp bảo",
    "designId": "EQ-DL-007"
   },
   "system2": {
    "branchId": "kiem",
    "path": "phap",
    "setId": "set_dao_tram_ngan_quy_kiem",
    "slotRole": "accessory",
    "slotLabel": "Trang sức",
    "weights": {
     "HP": 0.02,
     "ATK": 0.12,
     "DEF": 0.01
    },
    "baseStats": {
     "HP": 128,
     "ATK": 76.8,
     "DEF": 3.2
    },
    "affix": {
     "id": "aff_dao_crit",
     "value": 0.015,
     "minQuality": 2
    },
    "alternateAffix": {
     "id": "aff_dao_healing",
     "value": 0.025,
     "minQuality": 2
    },
    "recipe": {
     "main": {
      "material": "MAT-009",
      "countAtQuality1": 2
     },
     "alternative": {
      "material": "MAT-010",
      "countAtQuality1": 3
     },
     "countMultiplier": "2 ** (quality - 1)",
     "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
     "output": 1,
     "success": 1
    },
    "sources": [
     "src_dao_shop",
     "src_dao_forge"
    ],
    "design": {
     "role": "Ổn định xác suất bạo kích của chuỗi.",
     "identity": "Phân bổ trang sức của Kiếm tu; Bạo kích.",
     "tradeoff": "Chiếm 1 trong 4 ô; chỉ số HP/ATK/DEF cùng ngân sách 0,15. Dòng phụ và cộng hưởng không hoạt động nếu sai nhánh.",
     "progression": "Bắt đầu tier 2, thay bằng cùng họ ở tier cao hơn; giữ vai trò và hệ số, không nhân lại hiệu ứng đặc biệt."
    },
    "tags": [
     "dao-lo",
     "kiem",
     "accessory"
    ]
   },
   "recipe": {
    "main": {
     "material": "MAT-009",
     "countAtQuality1": 2
    },
    "alternative": {
     "material": "MAT-010",
     "countAtQuality1": 3
    },
    "countMultiplier": "2 ** (quality - 1)",
    "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
    "output": 1,
    "success": 1
   },
   "sources": [
    "src_dao_shop",
    "src_dao_forge"
   ],
   "tags": [
    "dao-lo",
    "kiem",
    "accessory"
   ]
  },
  {
   "id": "it_eq_tram_ngan_quy_kiem_artifact_01",
   "code": "EQ-DL-008",
   "name": "Quy Phong Kiếm Hạp",
   "kind": "EQ",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "branchId": "kiem",
   "path": "phap",
   "setId": "set_dao_tram_ngan_quy_kiem",
   "slotRole": "artifact",
   "slotLabel": "Pháp khí bổ trợ",
   "bodyOnly": false,
   "category": "Pháp bảo",
   "description": "Bổ trợ xuyên phòng thủ mà không tăng số lần ra đòn. Phân bổ pháp khí bổ trợ của Kiếm tu; Xuyên phòng thủ.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Quy Phong Kiếm Hạp",
   "design": {
    "mã PB": "EQ-DL-008",
    "tên pháp bảo": "Quy Phong Kiếm Hạp",
    "độ hiếm": "huyền",
    "loại": "pháp khí hỗ trợ",
    "công dụng": "Bổ trợ xuyên phòng thủ mà không tăng số lần ra đòn.",
    "hp cộng": 192,
    "mp cộng": 0,
    "atk cộng": 57.6,
    "def cộng": 9.6,
    "crit cộng (%)": 0,
    "eva cộng (%)": 0,
    "sta cộng": 0,
    "yêu cầu": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "group": "pháp bảo",
    "designId": "EQ-DL-008"
   },
   "system2": {
    "branchId": "kiem",
    "path": "phap",
    "setId": "set_dao_tram_ngan_quy_kiem",
    "slotRole": "artifact",
    "slotLabel": "Pháp khí bổ trợ",
    "weights": {
     "HP": 0.03,
     "ATK": 0.09,
     "DEF": 0.03
    },
    "baseStats": {
     "HP": 192,
     "ATK": 57.6,
     "DEF": 9.6
    },
    "affix": {
     "id": "aff_dao_penetration",
     "value": 0.02,
     "minQuality": 2
    },
    "alternateAffix": {
     "id": "aff_dao_manual_cost",
     "value": 0.02,
     "minQuality": 2
    },
    "recipe": {
     "main": {
      "material": "MAT-010",
      "countAtQuality1": 2
     },
     "alternative": {
      "material": "MAT-011",
      "countAtQuality1": 3
     },
     "countMultiplier": "2 ** (quality - 1)",
     "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
     "output": 1,
     "success": 1
    },
    "sources": [
     "src_dao_shop",
     "src_dao_forge"
    ],
    "design": {
     "role": "Bổ trợ xuyên phòng thủ mà không tăng số lần ra đòn.",
     "identity": "Phân bổ pháp khí bổ trợ của Kiếm tu; Xuyên phòng thủ.",
     "tradeoff": "Chiếm 1 trong 4 ô; chỉ số HP/ATK/DEF cùng ngân sách 0,15. Dòng phụ và cộng hưởng không hoạt động nếu sai nhánh.",
     "progression": "Bắt đầu tier 2, thay bằng cùng họ ở tier cao hơn; giữ vai trò và hệ số, không nhân lại hiệu ứng đặc biệt."
    },
    "tags": [
     "dao-lo",
     "kiem",
     "artifact"
    ]
   },
   "recipe": {
    "main": {
     "material": "MAT-010",
     "countAtQuality1": 2
    },
    "alternative": {
     "material": "MAT-011",
     "countAtQuality1": 3
    },
    "countMultiplier": "2 ** (quality - 1)",
    "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
    "output": 1,
    "success": 1
   },
   "sources": [
    "src_dao_shop",
    "src_dao_forge"
   ],
   "tags": [
    "dao-lo",
    "kiem",
    "artifact"
   ]
  },
  {
   "id": "it_eq_on_lo_duong_mach_weapon_01",
   "code": "EQ-DL-009",
   "name": "Dẫn Hỏa Dược Xích",
   "kind": "EQ",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "branchId": "dan",
   "path": "phap",
   "setId": "set_dao_on_lo_duong_mach",
   "slotRole": "weapon",
   "slotLabel": "Vũ khí/pháp bảo chính",
   "bodyOnly": false,
   "category": "Pháp bảo",
   "description": "Dẫn dược lực cho hồi phục chủ động. Phân bổ vũ khí/pháp bảo chính của Đan tu; Hiệu lực hồi phục.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Dẫn Hỏa Dược Xích",
   "design": {
    "mã PB": "EQ-DL-009",
    "tên pháp bảo": "Dẫn Hỏa Dược Xích",
    "độ hiếm": "huyền",
    "loại": "vũ khí",
    "công dụng": "Dẫn dược lực cho hồi phục chủ động.",
    "hp cộng": 192,
    "mp cộng": 0,
    "atk cộng": 57.6,
    "def cộng": 9.6,
    "crit cộng (%)": 0,
    "eva cộng (%)": 0,
    "sta cộng": 0,
    "yêu cầu": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "group": "pháp bảo",
    "designId": "EQ-DL-009"
   },
   "system2": {
    "branchId": "dan",
    "path": "phap",
    "setId": "set_dao_on_lo_duong_mach",
    "slotRole": "weapon",
    "slotLabel": "Vũ khí/pháp bảo chính",
    "weights": {
     "HP": 0.03,
     "ATK": 0.09,
     "DEF": 0.03
    },
    "baseStats": {
     "HP": 192,
     "ATK": 57.6,
     "DEF": 9.6
    },
    "affix": {
     "id": "aff_dao_healing",
     "value": 0.03,
     "minQuality": 2
    },
    "alternateAffix": {
     "id": "aff_dao_penetration",
     "value": 0.02,
     "minQuality": 2
    },
    "recipe": {
     "main": {
      "material": "MAT-010",
      "countAtQuality1": 2
     },
     "alternative": {
      "material": "MAT-011",
      "countAtQuality1": 3
     },
     "countMultiplier": "2 ** (quality - 1)",
     "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
     "output": 1,
     "success": 1
    },
    "sources": [
     "src_dao_shop",
     "src_dao_forge"
    ],
    "design": {
     "role": "Dẫn dược lực cho hồi phục chủ động.",
     "identity": "Phân bổ vũ khí/pháp bảo chính của Đan tu; Hiệu lực hồi phục.",
     "tradeoff": "Chiếm 1 trong 4 ô; chỉ số HP/ATK/DEF cùng ngân sách 0,15. Dòng phụ và cộng hưởng không hoạt động nếu sai nhánh.",
     "progression": "Bắt đầu tier 2, thay bằng cùng họ ở tier cao hơn; giữ vai trò và hệ số, không nhân lại hiệu ứng đặc biệt."
    },
    "tags": [
     "dao-lo",
     "dan",
     "weapon"
    ]
   },
   "recipe": {
    "main": {
     "material": "MAT-010",
     "countAtQuality1": 2
    },
    "alternative": {
     "material": "MAT-011",
     "countAtQuality1": 3
    },
    "countMultiplier": "2 ** (quality - 1)",
    "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
    "output": 1,
    "success": 1
   },
   "sources": [
    "src_dao_shop",
    "src_dao_forge"
   ],
   "tags": [
    "dao-lo",
    "dan",
    "weapon"
   ]
  },
  {
   "id": "it_eq_on_lo_duong_mach_armor_01",
   "code": "EQ-DL-010",
   "name": "Dư Sinh Đan Y",
   "kind": "EQ",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "branchId": "dan",
   "path": "phap",
   "setId": "set_dao_on_lo_duong_mach",
   "slotRole": "armor",
   "slotLabel": "Hộ thân",
   "bodyOnly": false,
   "category": "Pháp bảo",
   "description": "Tăng độ bền lớp hộ thuẫn nhỏ. Phân bổ hộ thân của Đan tu; Lượng hộ thuẫn tạo ra.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Dư Sinh Đan Y",
   "design": {
    "mã PB": "EQ-DL-010",
    "tên pháp bảo": "Dư Sinh Đan Y",
    "độ hiếm": "huyền",
    "loại": "giáp",
    "công dụng": "Tăng độ bền lớp hộ thuẫn nhỏ.",
    "hp cộng": 640,
    "mp cộng": 0,
    "atk cộng": 0,
    "def cộng": 16,
    "crit cộng (%)": 0,
    "eva cộng (%)": 0,
    "sta cộng": 0,
    "yêu cầu": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "group": "pháp bảo",
    "designId": "EQ-DL-010"
   },
   "system2": {
    "branchId": "dan",
    "path": "phap",
    "setId": "set_dao_on_lo_duong_mach",
    "slotRole": "armor",
    "slotLabel": "Hộ thân",
    "weights": {
     "HP": 0.1,
     "ATK": 0,
     "DEF": 0.05
    },
    "baseStats": {
     "HP": 640,
     "ATK": 0,
     "DEF": 16
    },
    "affix": {
     "id": "aff_dao_shield_gain",
     "value": 0.03,
     "minQuality": 2
    },
    "alternateAffix": {
     "id": "aff_dao_damage_reduction",
     "value": 0.01,
     "minQuality": 2
    },
    "recipe": {
     "main": {
      "material": "MAT-011",
      "countAtQuality1": 2
     },
     "alternative": {
      "material": "MAT-009",
      "countAtQuality1": 3
     },
     "countMultiplier": "2 ** (quality - 1)",
     "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
     "output": 1,
     "success": 1
    },
    "sources": [
     "src_dao_shop",
     "src_dao_forge"
    ],
    "design": {
     "role": "Tăng độ bền lớp hộ thuẫn nhỏ.",
     "identity": "Phân bổ hộ thân của Đan tu; Lượng hộ thuẫn tạo ra.",
     "tradeoff": "Chiếm 1 trong 4 ô; chỉ số HP/ATK/DEF cùng ngân sách 0,15. Dòng phụ và cộng hưởng không hoạt động nếu sai nhánh.",
     "progression": "Bắt đầu tier 2, thay bằng cùng họ ở tier cao hơn; giữ vai trò và hệ số, không nhân lại hiệu ứng đặc biệt."
    },
    "tags": [
     "dao-lo",
     "dan",
     "armor"
    ]
   },
   "recipe": {
    "main": {
     "material": "MAT-011",
     "countAtQuality1": 2
    },
    "alternative": {
     "material": "MAT-009",
     "countAtQuality1": 3
    },
    "countMultiplier": "2 ** (quality - 1)",
    "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
    "output": 1,
    "success": 1
   },
   "sources": [
    "src_dao_shop",
    "src_dao_forge"
   ],
   "tags": [
    "dao-lo",
    "dan",
    "armor"
   ]
  },
  {
   "id": "it_eq_on_lo_duong_mach_accessory_01",
   "code": "EQ-DL-011",
   "name": "Hộ Mạch Ngọc Hoàn",
   "kind": "EQ",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "branchId": "dan",
   "path": "phap",
   "setId": "set_dao_on_lo_duong_mach",
   "slotRole": "accessory",
   "slotLabel": "Trang sức",
   "bodyOnly": false,
   "category": "Pháp bảo",
   "description": "Đủ linh lực tiếp tục dưỡng thương. Phân bổ trang sức của Đan tu; Linh lực tối đa.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Hộ Mạch Ngọc Hoàn",
   "design": {
    "mã PB": "EQ-DL-011",
    "tên pháp bảo": "Hộ Mạch Ngọc Hoàn",
    "độ hiếm": "huyền",
    "loại": "trang sức",
    "công dụng": "Đủ linh lực tiếp tục dưỡng thương.",
    "hp cộng": 448,
    "mp cộng": 0,
    "atk cộng": 12.8,
    "def cộng": 19.2,
    "crit cộng (%)": 0,
    "eva cộng (%)": 0,
    "sta cộng": 0,
    "yêu cầu": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "group": "pháp bảo",
    "designId": "EQ-DL-011"
   },
   "system2": {
    "branchId": "dan",
    "path": "phap",
    "setId": "set_dao_on_lo_duong_mach",
    "slotRole": "accessory",
    "slotLabel": "Trang sức",
    "weights": {
     "HP": 0.07,
     "ATK": 0.02,
     "DEF": 0.06
    },
    "baseStats": {
     "HP": 448,
     "ATK": 12.8,
     "DEF": 19.2
    },
    "affix": {
     "id": "aff_dao_max_mp",
     "value": 0.03,
     "minQuality": 2
    },
    "alternateAffix": {
     "id": "aff_dao_crit",
     "value": 0.01,
     "minQuality": 2
    },
    "recipe": {
     "main": {
      "material": "MAT-011",
      "countAtQuality1": 2
     },
     "alternative": {
      "material": "MAT-009",
      "countAtQuality1": 3
     },
     "countMultiplier": "2 ** (quality - 1)",
     "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
     "output": 1,
     "success": 1
    },
    "sources": [
     "src_dao_shop",
     "src_dao_forge"
    ],
    "design": {
     "role": "Đủ linh lực tiếp tục dưỡng thương.",
     "identity": "Phân bổ trang sức của Đan tu; Linh lực tối đa.",
     "tradeoff": "Chiếm 1 trong 4 ô; chỉ số HP/ATK/DEF cùng ngân sách 0,15. Dòng phụ và cộng hưởng không hoạt động nếu sai nhánh.",
     "progression": "Bắt đầu tier 2, thay bằng cùng họ ở tier cao hơn; giữ vai trò và hệ số, không nhân lại hiệu ứng đặc biệt."
    },
    "tags": [
     "dao-lo",
     "dan",
     "accessory"
    ]
   },
   "recipe": {
    "main": {
     "material": "MAT-011",
     "countAtQuality1": 2
    },
    "alternative": {
     "material": "MAT-009",
     "countAtQuality1": 3
    },
    "countMultiplier": "2 ** (quality - 1)",
    "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
    "output": 1,
    "success": 1
   },
   "sources": [
    "src_dao_shop",
    "src_dao_forge"
   ],
   "tags": [
    "dao-lo",
    "dan",
    "accessory"
   ]
  },
  {
   "id": "it_eq_on_lo_duong_mach_artifact_01",
   "code": "EQ-DL-012",
   "name": "Tam Tức Dược Lô",
   "kind": "EQ",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "branchId": "dan",
   "path": "phap",
   "setId": "set_dao_on_lo_duong_mach",
   "slotRole": "artifact",
   "slotLabel": "Pháp khí bổ trợ",
   "bodyOnly": false,
   "category": "Pháp bảo",
   "description": "Một lợi ích nghề nhỏ, không tạo thêm sản lượng. Phân bổ pháp khí bổ trợ của Đan tu; Xác suất thành đan.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Tam Tức Dược Lô",
   "design": {
    "mã PB": "EQ-DL-012",
    "tên pháp bảo": "Tam Tức Dược Lô",
    "độ hiếm": "huyền",
    "loại": "pháp khí hỗ trợ",
    "công dụng": "Một lợi ích nghề nhỏ, không tạo thêm sản lượng.",
    "hp cộng": 512,
    "mp cộng": 0,
    "atk cộng": 6.4,
    "def cộng": 19.2,
    "crit cộng (%)": 0,
    "eva cộng (%)": 0,
    "sta cộng": 0,
    "yêu cầu": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "group": "pháp bảo",
    "designId": "EQ-DL-012"
   },
   "system2": {
    "branchId": "dan",
    "path": "phap",
    "setId": "set_dao_on_lo_duong_mach",
    "slotRole": "artifact",
    "slotLabel": "Pháp khí bổ trợ",
    "weights": {
     "HP": 0.08,
     "ATK": 0.01,
     "DEF": 0.06
    },
    "baseStats": {
     "HP": 512,
     "ATK": 6.4,
     "DEF": 19.2
    },
    "affix": {
     "id": "aff_dao_alchemy_chance",
     "value": 0.005,
     "minQuality": 2
    },
    "alternateAffix": {
     "id": "aff_dao_manual_cost",
     "value": 0.02,
     "minQuality": 2
    },
    "recipe": {
     "main": {
      "material": "MAT-010",
      "countAtQuality1": 2
     },
     "alternative": {
      "material": "MAT-011",
      "countAtQuality1": 3
     },
     "countMultiplier": "2 ** (quality - 1)",
     "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
     "output": 1,
     "success": 1
    },
    "sources": [
     "src_dao_shop",
     "src_dao_forge"
    ],
    "design": {
     "role": "Một lợi ích nghề nhỏ, không tạo thêm sản lượng.",
     "identity": "Phân bổ pháp khí bổ trợ của Đan tu; Xác suất thành đan.",
     "tradeoff": "Chiếm 1 trong 4 ô; chỉ số HP/ATK/DEF cùng ngân sách 0,15. Dòng phụ và cộng hưởng không hoạt động nếu sai nhánh.",
     "progression": "Bắt đầu tier 2, thay bằng cùng họ ở tier cao hơn; giữ vai trò và hệ số, không nhân lại hiệu ứng đặc biệt."
    },
    "tags": [
     "dao-lo",
     "dan",
     "artifact"
    ]
   },
   "recipe": {
    "main": {
     "material": "MAT-010",
     "countAtQuality1": 2
    },
    "alternative": {
     "material": "MAT-011",
     "countAtQuality1": 3
    },
    "countMultiplier": "2 ** (quality - 1)",
    "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
    "output": 1,
    "success": 1
   },
   "sources": [
    "src_dao_shop",
    "src_dao_forge"
   ],
   "tags": [
    "dao-lo",
    "dan",
    "artifact"
   ]
  },
  {
   "id": "it_eq_luu_huyen_hoi_am_weapon_01",
   "code": "EQ-DL-013",
   "name": "Lưu Huyền Dao Cầm",
   "kind": "EQ",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "branchId": "cam_tu",
   "path": "phap",
   "setId": "set_dao_luu_huyen_hoi_am",
   "slotRole": "weapon",
   "slotLabel": "Vũ khí/pháp bảo chính",
   "bodyOnly": false,
   "category": "Pháp bảo",
   "description": "Giữ linh lực cho nhịp công-thủ. Phân bổ vũ khí/pháp bảo chính của Cầm tu; Giảm tiêu hao ngoại tu.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Lưu Huyền Dao Cầm",
   "design": {
    "mã PB": "EQ-DL-013",
    "tên pháp bảo": "Lưu Huyền Dao Cầm",
    "độ hiếm": "huyền",
    "loại": "vũ khí",
    "công dụng": "Giữ linh lực cho nhịp công-thủ.",
    "hp cộng": 128,
    "mp cộng": 0,
    "atk cộng": 70.4,
    "def cộng": 6.4,
    "crit cộng (%)": 0,
    "eva cộng (%)": 0,
    "sta cộng": 0,
    "yêu cầu": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "group": "pháp bảo",
    "designId": "EQ-DL-013"
   },
   "system2": {
    "branchId": "cam_tu",
    "path": "phap",
    "setId": "set_dao_luu_huyen_hoi_am",
    "slotRole": "weapon",
    "slotLabel": "Vũ khí/pháp bảo chính",
    "weights": {
     "HP": 0.02,
     "ATK": 0.11,
     "DEF": 0.02
    },
    "baseStats": {
     "HP": 128,
     "ATK": 70.4,
     "DEF": 6.4
    },
    "affix": {
     "id": "aff_dao_manual_cost",
     "value": 0.02,
     "minQuality": 2
    },
    "alternateAffix": {
     "id": "aff_dao_penetration",
     "value": 0.02,
     "minQuality": 2
    },
    "recipe": {
     "main": {
      "material": "MAT-011",
      "countAtQuality1": 2
     },
     "alternative": {
      "material": "MAT-009",
      "countAtQuality1": 3
     },
     "countMultiplier": "2 ** (quality - 1)",
     "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
     "output": 1,
     "success": 1
    },
    "sources": [
     "src_dao_shop",
     "src_dao_forge"
    ],
    "design": {
     "role": "Giữ linh lực cho nhịp công-thủ.",
     "identity": "Phân bổ vũ khí/pháp bảo chính của Cầm tu; Giảm tiêu hao ngoại tu.",
     "tradeoff": "Chiếm 1 trong 4 ô; chỉ số HP/ATK/DEF cùng ngân sách 0,15. Dòng phụ và cộng hưởng không hoạt động nếu sai nhánh.",
     "progression": "Bắt đầu tier 2, thay bằng cùng họ ở tier cao hơn; giữ vai trò và hệ số, không nhân lại hiệu ứng đặc biệt."
    },
    "tags": [
     "dao-lo",
     "cam_tu",
     "weapon"
    ]
   },
   "recipe": {
    "main": {
     "material": "MAT-011",
     "countAtQuality1": 2
    },
    "alternative": {
     "material": "MAT-009",
     "countAtQuality1": 3
    },
    "countMultiplier": "2 ** (quality - 1)",
    "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
    "output": 1,
    "success": 1
   },
   "sources": [
    "src_dao_shop",
    "src_dao_forge"
   ],
   "tags": [
    "dao-lo",
    "cam_tu",
    "weapon"
   ]
  },
  {
   "id": "it_eq_luu_huyen_hoi_am_armor_01",
   "code": "EQ-DL-014",
   "name": "Tĩnh Ba Vân Y",
   "kind": "EQ",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "branchId": "cam_tu",
   "path": "phap",
   "setId": "set_dao_luu_huyen_hoi_am",
   "slotRole": "armor",
   "slotLabel": "Hộ thân",
   "bodyOnly": false,
   "category": "Pháp bảo",
   "description": "Bổ trợ né tránh, vẫn cần chịu đòn khi thủ thế. Phân bổ hộ thân của Cầm tu; Né tránh.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Tĩnh Ba Vân Y",
   "design": {
    "mã PB": "EQ-DL-014",
    "tên pháp bảo": "Tĩnh Ba Vân Y",
    "độ hiếm": "huyền",
    "loại": "giáp",
    "công dụng": "Bổ trợ né tránh, vẫn cần chịu đòn khi thủ thế.",
    "hp cộng": 448,
    "mp cộng": 0,
    "atk cộng": 0,
    "def cộng": 25.6,
    "crit cộng (%)": 0,
    "eva cộng (%)": 0,
    "sta cộng": 0,
    "yêu cầu": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "group": "pháp bảo",
    "designId": "EQ-DL-014"
   },
   "system2": {
    "branchId": "cam_tu",
    "path": "phap",
    "setId": "set_dao_luu_huyen_hoi_am",
    "slotRole": "armor",
    "slotLabel": "Hộ thân",
    "weights": {
     "HP": 0.07,
     "ATK": 0,
     "DEF": 0.08
    },
    "baseStats": {
     "HP": 448,
     "ATK": 0,
     "DEF": 25.6
    },
    "affix": {
     "id": "aff_dao_dodge",
     "value": 0.015,
     "minQuality": 2
    },
    "alternateAffix": {
     "id": "aff_dao_damage_reduction",
     "value": 0.01,
     "minQuality": 2
    },
    "recipe": {
     "main": {
      "material": "MAT-011",
      "countAtQuality1": 2
     },
     "alternative": {
      "material": "MAT-009",
      "countAtQuality1": 3
     },
     "countMultiplier": "2 ** (quality - 1)",
     "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
     "output": 1,
     "success": 1
    },
    "sources": [
     "src_dao_shop",
     "src_dao_forge"
    ],
    "design": {
     "role": "Bổ trợ né tránh, vẫn cần chịu đòn khi thủ thế.",
     "identity": "Phân bổ hộ thân của Cầm tu; Né tránh.",
     "tradeoff": "Chiếm 1 trong 4 ô; chỉ số HP/ATK/DEF cùng ngân sách 0,15. Dòng phụ và cộng hưởng không hoạt động nếu sai nhánh.",
     "progression": "Bắt đầu tier 2, thay bằng cùng họ ở tier cao hơn; giữ vai trò và hệ số, không nhân lại hiệu ứng đặc biệt."
    },
    "tags": [
     "dao-lo",
     "cam_tu",
     "armor"
    ]
   },
   "recipe": {
    "main": {
     "material": "MAT-011",
     "countAtQuality1": 2
    },
    "alternative": {
     "material": "MAT-009",
     "countAtQuality1": 3
    },
    "countMultiplier": "2 ** (quality - 1)",
    "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
    "output": 1,
    "success": 1
   },
   "sources": [
    "src_dao_shop",
    "src_dao_forge"
   ],
   "tags": [
    "dao-lo",
    "cam_tu",
    "armor"
   ]
  },
  {
   "id": "it_eq_luu_huyen_hoi_am_accessory_01",
   "code": "EQ-DL-015",
   "name": "Hồi Âm Linh Bội",
   "kind": "EQ",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "branchId": "cam_tu",
   "path": "phap",
   "setId": "set_dao_luu_huyen_hoi_am",
   "slotRole": "accessory",
   "slotLabel": "Trang sức",
   "bodyOnly": false,
   "category": "Pháp bảo",
   "description": "Tăng lượng hồi nhỏ của nhịp Hồi Âm. Phân bổ trang sức của Cầm tu; Hiệu lực hồi phục.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Hồi Âm Linh Bội",
   "design": {
    "mã PB": "EQ-DL-015",
    "tên pháp bảo": "Hồi Âm Linh Bội",
    "độ hiếm": "huyền",
    "loại": "trang sức",
    "công dụng": "Tăng lượng hồi nhỏ của nhịp Hồi Âm.",
    "hp cộng": 256,
    "mp cộng": 0,
    "atk cộng": 32,
    "def cộng": 19.2,
    "crit cộng (%)": 0,
    "eva cộng (%)": 0,
    "sta cộng": 0,
    "yêu cầu": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "group": "pháp bảo",
    "designId": "EQ-DL-015"
   },
   "system2": {
    "branchId": "cam_tu",
    "path": "phap",
    "setId": "set_dao_luu_huyen_hoi_am",
    "slotRole": "accessory",
    "slotLabel": "Trang sức",
    "weights": {
     "HP": 0.04,
     "ATK": 0.05,
     "DEF": 0.06
    },
    "baseStats": {
     "HP": 256,
     "ATK": 32,
     "DEF": 19.2
    },
    "affix": {
     "id": "aff_dao_healing",
     "value": 0.025,
     "minQuality": 2
    },
    "alternateAffix": {
     "id": "aff_dao_crit",
     "value": 0.01,
     "minQuality": 2
    },
    "recipe": {
     "main": {
      "material": "MAT-009",
      "countAtQuality1": 2
     },
     "alternative": {
      "material": "MAT-010",
      "countAtQuality1": 3
     },
     "countMultiplier": "2 ** (quality - 1)",
     "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
     "output": 1,
     "success": 1
    },
    "sources": [
     "src_dao_shop",
     "src_dao_forge"
    ],
    "design": {
     "role": "Tăng lượng hồi nhỏ của nhịp Hồi Âm.",
     "identity": "Phân bổ trang sức của Cầm tu; Hiệu lực hồi phục.",
     "tradeoff": "Chiếm 1 trong 4 ô; chỉ số HP/ATK/DEF cùng ngân sách 0,15. Dòng phụ và cộng hưởng không hoạt động nếu sai nhánh.",
     "progression": "Bắt đầu tier 2, thay bằng cùng họ ở tier cao hơn; giữ vai trò và hệ số, không nhân lại hiệu ứng đặc biệt."
    },
    "tags": [
     "dao-lo",
     "cam_tu",
     "accessory"
    ]
   },
   "recipe": {
    "main": {
     "material": "MAT-009",
     "countAtQuality1": 2
    },
    "alternative": {
     "material": "MAT-010",
     "countAtQuality1": 3
    },
    "countMultiplier": "2 ** (quality - 1)",
    "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
    "output": 1,
    "success": 1
   },
   "sources": [
    "src_dao_shop",
    "src_dao_forge"
   ],
   "tags": [
    "dao-lo",
    "cam_tu",
    "accessory"
   ]
  },
  {
   "id": "it_eq_luu_huyen_hoi_am_artifact_01",
   "code": "EQ-DL-016",
   "name": "Điều Tức Ngân Linh",
   "kind": "EQ",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "branchId": "cam_tu",
   "path": "phap",
   "setId": "set_dao_luu_huyen_hoi_am",
   "slotRole": "artifact",
   "slotLabel": "Pháp khí bổ trợ",
   "bodyOnly": false,
   "category": "Pháp bảo",
   "description": "Dự trữ linh lực thay cho thêm tốc độ ra lượt. Phân bổ pháp khí bổ trợ của Cầm tu; Linh lực tối đa.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Điều Tức Ngân Linh",
   "design": {
    "mã PB": "EQ-DL-016",
    "tên pháp bảo": "Điều Tức Ngân Linh",
    "độ hiếm": "huyền",
    "loại": "pháp khí hỗ trợ",
    "công dụng": "Dự trữ linh lực thay cho thêm tốc độ ra lượt.",
    "hp cộng": 320,
    "mp cộng": 0,
    "atk cộng": 25.6,
    "def cộng": 19.2,
    "crit cộng (%)": 0,
    "eva cộng (%)": 0,
    "sta cộng": 0,
    "yêu cầu": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "group": "pháp bảo",
    "designId": "EQ-DL-016"
   },
   "system2": {
    "branchId": "cam_tu",
    "path": "phap",
    "setId": "set_dao_luu_huyen_hoi_am",
    "slotRole": "artifact",
    "slotLabel": "Pháp khí bổ trợ",
    "weights": {
     "HP": 0.05,
     "ATK": 0.04,
     "DEF": 0.06
    },
    "baseStats": {
     "HP": 320,
     "ATK": 25.6,
     "DEF": 19.2
    },
    "affix": {
     "id": "aff_dao_max_mp",
     "value": 0.03,
     "minQuality": 2
    },
    "alternateAffix": {
     "id": "aff_dao_manual_cost",
     "value": 0.02,
     "minQuality": 2
    },
    "recipe": {
     "main": {
      "material": "MAT-010",
      "countAtQuality1": 2
     },
     "alternative": {
      "material": "MAT-011",
      "countAtQuality1": 3
     },
     "countMultiplier": "2 ** (quality - 1)",
     "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
     "output": 1,
     "success": 1
    },
    "sources": [
     "src_dao_shop",
     "src_dao_forge"
    ],
    "design": {
     "role": "Dự trữ linh lực thay cho thêm tốc độ ra lượt.",
     "identity": "Phân bổ pháp khí bổ trợ của Cầm tu; Linh lực tối đa.",
     "tradeoff": "Chiếm 1 trong 4 ô; chỉ số HP/ATK/DEF cùng ngân sách 0,15. Dòng phụ và cộng hưởng không hoạt động nếu sai nhánh.",
     "progression": "Bắt đầu tier 2, thay bằng cùng họ ở tier cao hơn; giữ vai trò và hệ số, không nhân lại hiệu ứng đặc biệt."
    },
    "tags": [
     "dao-lo",
     "cam_tu",
     "artifact"
    ]
   },
   "recipe": {
    "main": {
     "material": "MAT-010",
     "countAtQuality1": 2
    },
    "alternative": {
     "material": "MAT-011",
     "countAtQuality1": 3
    },
    "countMultiplier": "2 ** (quality - 1)",
    "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
    "output": 1,
    "success": 1
   },
   "sources": [
    "src_dao_shop",
    "src_dao_forge"
   ],
   "tags": [
    "dao-lo",
    "cam_tu",
    "artifact"
   ]
  },
  {
   "id": "it_eq_quy_nhac_kim_than_weapon_01",
   "code": "EQ-DL-017",
   "name": "Trấn Nhạc Hộ Uyển",
   "kind": "EQ",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "branchId": "kim_than",
   "path": "the",
   "setId": "set_dao_quy_nhac_kim_than",
   "slotRole": "weapon",
   "slotLabel": "Vũ khí/pháp bảo chính",
   "bodyOnly": true,
   "category": "Pháp bảo",
   "description": "Vừa chặn quyền vừa giữ một phần lực trả. Phân bổ vũ khí/pháp bảo chính của Kim Thân; Kháng choáng/đóng băng.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Trấn Nhạc Hộ Uyển",
   "design": {
    "mã PB": "EQ-DL-017",
    "tên pháp bảo": "Trấn Nhạc Hộ Uyển",
    "độ hiếm": "huyền",
    "loại": "vũ khí",
    "công dụng": "Vừa chặn quyền vừa giữ một phần lực trả.",
    "hp cộng": 256,
    "mp cộng": 0,
    "atk cộng": 38.4,
    "def cộng": 16,
    "crit cộng (%)": 0,
    "eva cộng (%)": 0,
    "sta cộng": 0,
    "yêu cầu": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "group": "pháp bảo",
    "designId": "EQ-DL-017"
   },
   "system2": {
    "branchId": "kim_than",
    "path": "the",
    "setId": "set_dao_quy_nhac_kim_than",
    "slotRole": "weapon",
    "slotLabel": "Vũ khí/pháp bảo chính",
    "weights": {
     "HP": 0.04,
     "ATK": 0.06,
     "DEF": 0.05
    },
    "baseStats": {
     "HP": 256,
     "ATK": 38.4,
     "DEF": 16
    },
    "affix": {
     "id": "aff_dao_control_resist",
     "value": 0.02,
     "minQuality": 2
    },
    "alternateAffix": {
     "id": "aff_dao_penetration",
     "value": 0.02,
     "minQuality": 2
    },
    "recipe": {
     "main": {
      "material": "MAT-011",
      "countAtQuality1": 2
     },
     "alternative": {
      "material": "MAT-009",
      "countAtQuality1": 3
     },
     "countMultiplier": "2 ** (quality - 1)",
     "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
     "output": 1,
     "success": 1
    },
    "sources": [
     "src_dao_shop",
     "src_dao_forge"
    ],
    "design": {
     "role": "Vừa chặn quyền vừa giữ một phần lực trả.",
     "identity": "Phân bổ vũ khí/pháp bảo chính của Kim Thân; Kháng choáng/đóng băng.",
     "tradeoff": "Chiếm 1 trong 4 ô; chỉ số HP/ATK/DEF cùng ngân sách 0,15. Dòng phụ và cộng hưởng không hoạt động nếu sai nhánh.",
     "progression": "Bắt đầu tier 2, thay bằng cùng họ ở tier cao hơn; giữ vai trò và hệ số, không nhân lại hiệu ứng đặc biệt."
    },
    "tags": [
     "dao-lo",
     "kim_than",
     "weapon"
    ]
   },
   "recipe": {
    "main": {
     "material": "MAT-011",
     "countAtQuality1": 2
    },
    "alternative": {
     "material": "MAT-009",
     "countAtQuality1": 3
    },
    "countMultiplier": "2 ** (quality - 1)",
    "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
    "output": 1,
    "success": 1
   },
   "sources": [
    "src_dao_shop",
    "src_dao_forge"
   ],
   "tags": [
    "dao-lo",
    "kim_than",
    "weapon"
   ]
  },
  {
   "id": "it_eq_quy_nhac_kim_than_armor_01",
   "code": "EQ-DL-018",
   "name": "Quy Sơn Trọng Giáp",
   "kind": "EQ",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "branchId": "kim_than",
   "path": "the",
   "setId": "set_dao_quy_nhac_kim_than",
   "slotRole": "armor",
   "slotLabel": "Hộ thân",
   "bodyOnly": true,
   "category": "Pháp bảo",
   "description": "Lớp giảm sát thương bổ sung có giới hạn. Phân bổ hộ thân của Kim Thân; Giảm sát thương bổ sung.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Quy Sơn Trọng Giáp",
   "design": {
    "mã PB": "EQ-DL-018",
    "tên pháp bảo": "Quy Sơn Trọng Giáp",
    "độ hiếm": "huyền",
    "loại": "giáp",
    "công dụng": "Lớp giảm sát thương bổ sung có giới hạn.",
    "hp cộng": 512,
    "mp cộng": 0,
    "atk cộng": 0,
    "def cộng": 22.4,
    "crit cộng (%)": 0,
    "eva cộng (%)": 0,
    "sta cộng": 0,
    "yêu cầu": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "group": "pháp bảo",
    "designId": "EQ-DL-018"
   },
   "system2": {
    "branchId": "kim_than",
    "path": "the",
    "setId": "set_dao_quy_nhac_kim_than",
    "slotRole": "armor",
    "slotLabel": "Hộ thân",
    "weights": {
     "HP": 0.08,
     "ATK": 0,
     "DEF": 0.07
    },
    "baseStats": {
     "HP": 512,
     "ATK": 0,
     "DEF": 22.4
    },
    "affix": {
     "id": "aff_dao_damage_reduction",
     "value": 0.01,
     "minQuality": 2
    },
    "alternateAffix": {
     "id": "aff_dao_control_duration",
     "value": 0.03,
     "minQuality": 2
    },
    "recipe": {
     "main": {
      "material": "MAT-011",
      "countAtQuality1": 2
     },
     "alternative": {
      "material": "MAT-009",
      "countAtQuality1": 3
     },
     "countMultiplier": "2 ** (quality - 1)",
     "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
     "output": 1,
     "success": 1
    },
    "sources": [
     "src_dao_shop",
     "src_dao_forge"
    ],
    "design": {
     "role": "Lớp giảm sát thương bổ sung có giới hạn.",
     "identity": "Phân bổ hộ thân của Kim Thân; Giảm sát thương bổ sung.",
     "tradeoff": "Chiếm 1 trong 4 ô; chỉ số HP/ATK/DEF cùng ngân sách 0,15. Dòng phụ và cộng hưởng không hoạt động nếu sai nhánh.",
     "progression": "Bắt đầu tier 2, thay bằng cùng họ ở tier cao hơn; giữ vai trò và hệ số, không nhân lại hiệu ứng đặc biệt."
    },
    "tags": [
     "dao-lo",
     "kim_than",
     "armor"
    ]
   },
   "recipe": {
    "main": {
     "material": "MAT-011",
     "countAtQuality1": 2
    },
    "alternative": {
     "material": "MAT-009",
     "countAtQuality1": 3
    },
    "countMultiplier": "2 ** (quality - 1)",
    "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
    "output": 1,
    "success": 1
   },
   "sources": [
    "src_dao_shop",
    "src_dao_forge"
   ],
   "tags": [
    "dao-lo",
    "kim_than",
    "armor"
   ]
  },
  {
   "id": "it_eq_quy_nhac_kim_than_accessory_01",
   "code": "EQ-DL-019",
   "name": "Thủ Mạch Thạch Hoàn",
   "kind": "EQ",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "branchId": "kim_than",
   "path": "the",
   "setId": "set_dao_quy_nhac_kim_than",
   "slotRole": "accessory",
   "slotLabel": "Trang sức",
   "bodyOnly": true,
   "category": "Pháp bảo",
   "description": "Bổ trợ khiên nhưng không tăng hồi sinh. Phân bổ trang sức của Kim Thân; Lượng hộ thuẫn tạo ra.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Thủ Mạch Thạch Hoàn",
   "design": {
    "mã PB": "EQ-DL-019",
    "tên pháp bảo": "Thủ Mạch Thạch Hoàn",
    "độ hiếm": "huyền",
    "loại": "trang sức",
    "công dụng": "Bổ trợ khiên nhưng không tăng hồi sinh.",
    "hp cộng": 512,
    "mp cộng": 0,
    "atk cộng": 12.8,
    "def cộng": 16,
    "crit cộng (%)": 0,
    "eva cộng (%)": 0,
    "sta cộng": 0,
    "yêu cầu": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "group": "pháp bảo",
    "designId": "EQ-DL-019"
   },
   "system2": {
    "branchId": "kim_than",
    "path": "the",
    "setId": "set_dao_quy_nhac_kim_than",
    "slotRole": "accessory",
    "slotLabel": "Trang sức",
    "weights": {
     "HP": 0.08,
     "ATK": 0.02,
     "DEF": 0.05
    },
    "baseStats": {
     "HP": 512,
     "ATK": 12.8,
     "DEF": 16
    },
    "affix": {
     "id": "aff_dao_shield_gain",
     "value": 0.03,
     "minQuality": 2
    },
    "alternateAffix": {
     "id": "aff_dao_crit",
     "value": 0.01,
     "minQuality": 2
    },
    "recipe": {
     "main": {
      "material": "MAT-009",
      "countAtQuality1": 2
     },
     "alternative": {
      "material": "MAT-010",
      "countAtQuality1": 3
     },
     "countMultiplier": "2 ** (quality - 1)",
     "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
     "output": 1,
     "success": 1
    },
    "sources": [
     "src_dao_shop",
     "src_dao_forge"
    ],
    "design": {
     "role": "Bổ trợ khiên nhưng không tăng hồi sinh.",
     "identity": "Phân bổ trang sức của Kim Thân; Lượng hộ thuẫn tạo ra.",
     "tradeoff": "Chiếm 1 trong 4 ô; chỉ số HP/ATK/DEF cùng ngân sách 0,15. Dòng phụ và cộng hưởng không hoạt động nếu sai nhánh.",
     "progression": "Bắt đầu tier 2, thay bằng cùng họ ở tier cao hơn; giữ vai trò và hệ số, không nhân lại hiệu ứng đặc biệt."
    },
    "tags": [
     "dao-lo",
     "kim_than",
     "accessory"
    ]
   },
   "recipe": {
    "main": {
     "material": "MAT-009",
     "countAtQuality1": 2
    },
    "alternative": {
     "material": "MAT-010",
     "countAtQuality1": 3
    },
    "countMultiplier": "2 ** (quality - 1)",
    "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
    "output": 1,
    "success": 1
   },
   "sources": [
    "src_dao_shop",
    "src_dao_forge"
   ],
   "tags": [
    "dao-lo",
    "kim_than",
    "accessory"
   ]
  },
  {
   "id": "it_eq_quy_nhac_kim_than_artifact_01",
   "code": "EQ-DL-020",
   "name": "Bất Di Trấn Ấn",
   "kind": "EQ",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "branchId": "kim_than",
   "path": "the",
   "setId": "set_dao_quy_nhac_kim_than",
   "slotRole": "artifact",
   "slotLabel": "Pháp khí bổ trợ",
   "bodyOnly": true,
   "category": "Pháp bảo",
   "description": "Hồi phục sau khi đổi nhịp phòng thủ. Phân bổ pháp khí bổ trợ của Kim Thân; Hiệu lực hồi phục.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Bất Di Trấn Ấn",
   "design": {
    "mã PB": "EQ-DL-020",
    "tên pháp bảo": "Bất Di Trấn Ấn",
    "độ hiếm": "huyền",
    "loại": "pháp khí hỗ trợ",
    "công dụng": "Hồi phục sau khi đổi nhịp phòng thủ.",
    "hp cộng": 512,
    "mp cộng": 0,
    "atk cộng": 0,
    "def cộng": 22.4,
    "crit cộng (%)": 0,
    "eva cộng (%)": 0,
    "sta cộng": 0,
    "yêu cầu": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "group": "pháp bảo",
    "designId": "EQ-DL-020"
   },
   "system2": {
    "branchId": "kim_than",
    "path": "the",
    "setId": "set_dao_quy_nhac_kim_than",
    "slotRole": "artifact",
    "slotLabel": "Pháp khí bổ trợ",
    "weights": {
     "HP": 0.08,
     "ATK": 0,
     "DEF": 0.07
    },
    "baseStats": {
     "HP": 512,
     "ATK": 0,
     "DEF": 22.4
    },
    "affix": {
     "id": "aff_dao_healing",
     "value": 0.02,
     "minQuality": 2
    },
    "alternateAffix": {
     "id": "aff_dao_manual_cost",
     "value": 0.02,
     "minQuality": 2
    },
    "recipe": {
     "main": {
      "material": "MAT-011",
      "countAtQuality1": 2
     },
     "alternative": {
      "material": "MAT-009",
      "countAtQuality1": 3
     },
     "countMultiplier": "2 ** (quality - 1)",
     "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
     "output": 1,
     "success": 1
    },
    "sources": [
     "src_dao_shop",
     "src_dao_forge"
    ],
    "design": {
     "role": "Hồi phục sau khi đổi nhịp phòng thủ.",
     "identity": "Phân bổ pháp khí bổ trợ của Kim Thân; Hiệu lực hồi phục.",
     "tradeoff": "Chiếm 1 trong 4 ô; chỉ số HP/ATK/DEF cùng ngân sách 0,15. Dòng phụ và cộng hưởng không hoạt động nếu sai nhánh.",
     "progression": "Bắt đầu tier 2, thay bằng cùng họ ở tier cao hơn; giữ vai trò và hệ số, không nhân lại hiệu ứng đặc biệt."
    },
    "tags": [
     "dao-lo",
     "kim_than",
     "artifact"
    ]
   },
   "recipe": {
    "main": {
     "material": "MAT-011",
     "countAtQuality1": 2
    },
    "alternative": {
     "material": "MAT-009",
     "countAtQuality1": 3
    },
    "countMultiplier": "2 ** (quality - 1)",
    "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
    "output": 1,
    "success": 1
   },
   "sources": [
    "src_dao_shop",
    "src_dao_forge"
   ],
   "tags": [
    "dao-lo",
    "kim_than",
    "artifact"
   ]
  },
  {
   "id": "it_eq_doan_nhac_ba_the_weapon_01",
   "code": "EQ-DL-021",
   "name": "Liệt Nham Quyền Sáo",
   "kind": "EQ",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "branchId": "ba_the",
   "path": "the",
   "setId": "set_dao_doan_nhac_ba_the",
   "slotRole": "weapon",
   "slotLabel": "Vũ khí/pháp bảo chính",
   "bodyOnly": true,
   "category": "Pháp bảo",
   "description": "Đòn mạnh tận dụng bạo kích. Phân bổ vũ khí/pháp bảo chính của Bá Thể; Sát thương bạo kích.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Liệt Nham Quyền Sáo",
   "design": {
    "mã PB": "EQ-DL-021",
    "tên pháp bảo": "Liệt Nham Quyền Sáo",
    "độ hiếm": "huyền",
    "loại": "vũ khí",
    "công dụng": "Đòn mạnh tận dụng bạo kích.",
    "hp cộng": 0,
    "mp cộng": 0,
    "atk cộng": 96,
    "def cộng": 0,
    "crit cộng (%)": 0,
    "eva cộng (%)": 0,
    "sta cộng": 0,
    "yêu cầu": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "group": "pháp bảo",
    "designId": "EQ-DL-021"
   },
   "system2": {
    "branchId": "ba_the",
    "path": "the",
    "setId": "set_dao_doan_nhac_ba_the",
    "slotRole": "weapon",
    "slotLabel": "Vũ khí/pháp bảo chính",
    "weights": {
     "HP": 0,
     "ATK": 0.15,
     "DEF": 0
    },
    "baseStats": {
     "HP": 0,
     "ATK": 96,
     "DEF": 0
    },
    "affix": {
     "id": "aff_dao_crit_damage",
     "value": 0.04,
     "minQuality": 2
    },
    "alternateAffix": {
     "id": "aff_dao_penetration",
     "value": 0.02,
     "minQuality": 2
    },
    "recipe": {
     "main": {
      "material": "MAT-009",
      "countAtQuality1": 2
     },
     "alternative": {
      "material": "MAT-010",
      "countAtQuality1": 3
     },
     "countMultiplier": "2 ** (quality - 1)",
     "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
     "output": 1,
     "success": 1
    },
    "sources": [
     "src_dao_shop",
     "src_dao_forge"
    ],
    "design": {
     "role": "Đòn mạnh tận dụng bạo kích.",
     "identity": "Phân bổ vũ khí/pháp bảo chính của Bá Thể; Sát thương bạo kích.",
     "tradeoff": "Chiếm 1 trong 4 ô; chỉ số HP/ATK/DEF cùng ngân sách 0,15. Dòng phụ và cộng hưởng không hoạt động nếu sai nhánh.",
     "progression": "Bắt đầu tier 2, thay bằng cùng họ ở tier cao hơn; giữ vai trò và hệ số, không nhân lại hiệu ứng đặc biệt."
    },
    "tags": [
     "dao-lo",
     "ba_the",
     "weapon"
    ]
   },
   "recipe": {
    "main": {
     "material": "MAT-009",
     "countAtQuality1": 2
    },
    "alternative": {
     "material": "MAT-010",
     "countAtQuality1": 3
    },
    "countMultiplier": "2 ** (quality - 1)",
    "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
    "output": 1,
    "success": 1
   },
   "sources": [
    "src_dao_shop",
    "src_dao_forge"
   ],
   "tags": [
    "dao-lo",
    "ba_the",
    "weapon"
   ]
  },
  {
   "id": "it_eq_doan_nhac_ba_the_armor_01",
   "code": "EQ-DL-022",
   "name": "Phá Phong Chiến Giáp",
   "kind": "EQ",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "branchId": "ba_the",
   "path": "the",
   "setId": "set_dao_doan_nhac_ba_the",
   "slotRole": "armor",
   "slotLabel": "Hộ thân",
   "bodyOnly": true,
   "category": "Pháp bảo",
   "description": "Giữ nhịp tiến công trước choáng và đóng băng. Phân bổ hộ thân của Bá Thể; Kháng choáng/đóng băng.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Phá Phong Chiến Giáp",
   "design": {
    "mã PB": "EQ-DL-022",
    "tên pháp bảo": "Phá Phong Chiến Giáp",
    "độ hiếm": "huyền",
    "loại": "giáp",
    "công dụng": "Giữ nhịp tiến công trước choáng và đóng băng.",
    "hp cộng": 512,
    "mp cộng": 0,
    "atk cộng": 12.8,
    "def cộng": 16,
    "crit cộng (%)": 0,
    "eva cộng (%)": 0,
    "sta cộng": 0,
    "yêu cầu": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "group": "pháp bảo",
    "designId": "EQ-DL-022"
   },
   "system2": {
    "branchId": "ba_the",
    "path": "the",
    "setId": "set_dao_doan_nhac_ba_the",
    "slotRole": "armor",
    "slotLabel": "Hộ thân",
    "weights": {
     "HP": 0.08,
     "ATK": 0.02,
     "DEF": 0.05
    },
    "baseStats": {
     "HP": 512,
     "ATK": 12.8,
     "DEF": 16
    },
    "affix": {
     "id": "aff_dao_control_resist",
     "value": 0.02,
     "minQuality": 2
    },
    "alternateAffix": {
     "id": "aff_dao_damage_reduction",
     "value": 0.01,
     "minQuality": 2
    },
    "recipe": {
     "main": {
      "material": "MAT-011",
      "countAtQuality1": 2
     },
     "alternative": {
      "material": "MAT-009",
      "countAtQuality1": 3
     },
     "countMultiplier": "2 ** (quality - 1)",
     "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
     "output": 1,
     "success": 1
    },
    "sources": [
     "src_dao_shop",
     "src_dao_forge"
    ],
    "design": {
     "role": "Giữ nhịp tiến công trước choáng và đóng băng.",
     "identity": "Phân bổ hộ thân của Bá Thể; Kháng choáng/đóng băng.",
     "tradeoff": "Chiếm 1 trong 4 ô; chỉ số HP/ATK/DEF cùng ngân sách 0,15. Dòng phụ và cộng hưởng không hoạt động nếu sai nhánh.",
     "progression": "Bắt đầu tier 2, thay bằng cùng họ ở tier cao hơn; giữ vai trò và hệ số, không nhân lại hiệu ứng đặc biệt."
    },
    "tags": [
     "dao-lo",
     "ba_the",
     "armor"
    ]
   },
   "recipe": {
    "main": {
     "material": "MAT-011",
     "countAtQuality1": 2
    },
    "alternative": {
     "material": "MAT-009",
     "countAtQuality1": 3
    },
    "countMultiplier": "2 ** (quality - 1)",
    "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
    "output": 1,
    "success": 1
   },
   "sources": [
    "src_dao_shop",
    "src_dao_forge"
   ],
   "tags": [
    "dao-lo",
    "ba_the",
    "armor"
   ]
  },
  {
   "id": "it_eq_doan_nhac_ba_the_accessory_01",
   "code": "EQ-DL-023",
   "name": "Chấn Cốt Đồng Hoàn",
   "kind": "EQ",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "branchId": "ba_the",
   "path": "the",
   "setId": "set_dao_doan_nhac_ba_the",
   "slotRole": "accessory",
   "slotLabel": "Trang sức",
   "bodyOnly": true,
   "category": "Pháp bảo",
   "description": "Ổn định cơ hội bạo kích. Phân bổ trang sức của Bá Thể; Bạo kích.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Chấn Cốt Đồng Hoàn",
   "design": {
    "mã PB": "EQ-DL-023",
    "tên pháp bảo": "Chấn Cốt Đồng Hoàn",
    "độ hiếm": "huyền",
    "loại": "trang sức",
    "công dụng": "Ổn định cơ hội bạo kích.",
    "hp cộng": 192,
    "mp cộng": 0,
    "atk cộng": 64,
    "def cộng": 6.4,
    "crit cộng (%)": 0,
    "eva cộng (%)": 0,
    "sta cộng": 0,
    "yêu cầu": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "group": "pháp bảo",
    "designId": "EQ-DL-023"
   },
   "system2": {
    "branchId": "ba_the",
    "path": "the",
    "setId": "set_dao_doan_nhac_ba_the",
    "slotRole": "accessory",
    "slotLabel": "Trang sức",
    "weights": {
     "HP": 0.03,
     "ATK": 0.1,
     "DEF": 0.02
    },
    "baseStats": {
     "HP": 192,
     "ATK": 64,
     "DEF": 6.4
    },
    "affix": {
     "id": "aff_dao_crit",
     "value": 0.01,
     "minQuality": 2
    },
    "alternateAffix": {
     "id": "aff_dao_healing",
     "value": 0.025,
     "minQuality": 2
    },
    "recipe": {
     "main": {
      "material": "MAT-009",
      "countAtQuality1": 2
     },
     "alternative": {
      "material": "MAT-010",
      "countAtQuality1": 3
     },
     "countMultiplier": "2 ** (quality - 1)",
     "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
     "output": 1,
     "success": 1
    },
    "sources": [
     "src_dao_shop",
     "src_dao_forge"
    ],
    "design": {
     "role": "Ổn định cơ hội bạo kích.",
     "identity": "Phân bổ trang sức của Bá Thể; Bạo kích.",
     "tradeoff": "Chiếm 1 trong 4 ô; chỉ số HP/ATK/DEF cùng ngân sách 0,15. Dòng phụ và cộng hưởng không hoạt động nếu sai nhánh.",
     "progression": "Bắt đầu tier 2, thay bằng cùng họ ở tier cao hơn; giữ vai trò và hệ số, không nhân lại hiệu ứng đặc biệt."
    },
    "tags": [
     "dao-lo",
     "ba_the",
     "accessory"
    ]
   },
   "recipe": {
    "main": {
     "material": "MAT-009",
     "countAtQuality1": 2
    },
    "alternative": {
     "material": "MAT-010",
     "countAtQuality1": 3
    },
    "countMultiplier": "2 ** (quality - 1)",
    "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
    "output": 1,
    "success": 1
   },
   "sources": [
    "src_dao_shop",
    "src_dao_forge"
   ],
   "tags": [
    "dao-lo",
    "ba_the",
    "accessory"
   ]
  },
  {
   "id": "it_eq_doan_nhac_ba_the_artifact_01",
   "code": "EQ-DL-024",
   "name": "Đoạn Nhạc Chiến Cổ",
   "kind": "EQ",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "branchId": "ba_the",
   "path": "the",
   "setId": "set_dao_doan_nhac_ba_the",
   "slotRole": "artifact",
   "slotLabel": "Pháp khí bổ trợ",
   "bodyOnly": true,
   "category": "Pháp bảo",
   "description": "Mở thêm một phần phòng thủ, không bỏ qua toàn bộ giáp. Phân bổ pháp khí bổ trợ của Bá Thể; Xuyên phòng thủ.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Đoạn Nhạc Chiến Cổ",
   "design": {
    "mã PB": "EQ-DL-024",
    "tên pháp bảo": "Đoạn Nhạc Chiến Cổ",
    "độ hiếm": "huyền",
    "loại": "pháp khí hỗ trợ",
    "công dụng": "Mở thêm một phần phòng thủ, không bỏ qua toàn bộ giáp.",
    "hp cộng": 192,
    "mp cộng": 0,
    "atk cộng": 44.8,
    "def cộng": 16,
    "crit cộng (%)": 0,
    "eva cộng (%)": 0,
    "sta cộng": 0,
    "yêu cầu": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "group": "pháp bảo",
    "designId": "EQ-DL-024"
   },
   "system2": {
    "branchId": "ba_the",
    "path": "the",
    "setId": "set_dao_doan_nhac_ba_the",
    "slotRole": "artifact",
    "slotLabel": "Pháp khí bổ trợ",
    "weights": {
     "HP": 0.03,
     "ATK": 0.07,
     "DEF": 0.05
    },
    "baseStats": {
     "HP": 192,
     "ATK": 44.8,
     "DEF": 16
    },
    "affix": {
     "id": "aff_dao_penetration",
     "value": 0.02,
     "minQuality": 2
    },
    "alternateAffix": {
     "id": "aff_dao_manual_cost",
     "value": 0.02,
     "minQuality": 2
    },
    "recipe": {
     "main": {
      "material": "MAT-010",
      "countAtQuality1": 2
     },
     "alternative": {
      "material": "MAT-011",
      "countAtQuality1": 3
     },
     "countMultiplier": "2 ** (quality - 1)",
     "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
     "output": 1,
     "success": 1
    },
    "sources": [
     "src_dao_shop",
     "src_dao_forge"
    ],
    "design": {
     "role": "Mở thêm một phần phòng thủ, không bỏ qua toàn bộ giáp.",
     "identity": "Phân bổ pháp khí bổ trợ của Bá Thể; Xuyên phòng thủ.",
     "tradeoff": "Chiếm 1 trong 4 ô; chỉ số HP/ATK/DEF cùng ngân sách 0,15. Dòng phụ và cộng hưởng không hoạt động nếu sai nhánh.",
     "progression": "Bắt đầu tier 2, thay bằng cùng họ ở tier cao hơn; giữ vai trò và hệ số, không nhân lại hiệu ứng đặc biệt."
    },
    "tags": [
     "dao-lo",
     "ba_the",
     "artifact"
    ]
   },
   "recipe": {
    "main": {
     "material": "MAT-010",
     "countAtQuality1": 2
    },
    "alternative": {
     "material": "MAT-011",
     "countAtQuality1": 3
    },
    "countMultiplier": "2 ** (quality - 1)",
    "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
    "output": 1,
    "success": 1
   },
   "sources": [
    "src_dao_shop",
    "src_dao_forge"
   ],
   "tags": [
    "dao-lo",
    "ba_the",
    "artifact"
   ]
  },
  {
   "id": "it_eq_vo_tung_luu_anh_weapon_01",
   "code": "EQ-DL-025",
   "name": "Vô Tung Chỉ Nhận",
   "kind": "EQ",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "branchId": "huyen_anh",
   "path": "the",
   "setId": "set_dao_vo_tung_luu_anh",
   "slotRole": "weapon",
   "slotLabel": "Vũ khí/pháp bảo chính",
   "bodyOnly": true,
   "category": "Pháp bảo",
   "description": "Tăng uy lực liên kích tự nhiên, không thêm số đòn. Phân bổ vũ khí/pháp bảo chính của Huyễn Ảnh; Uy lực liên kích tự nhiên.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Vô Tung Chỉ Nhận",
   "design": {
    "mã PB": "EQ-DL-025",
    "tên pháp bảo": "Vô Tung Chỉ Nhận",
    "độ hiếm": "huyền",
    "loại": "vũ khí",
    "công dụng": "Tăng uy lực liên kích tự nhiên, không thêm số đòn.",
    "hp cộng": 0,
    "mp cộng": 0,
    "atk cộng": 89.6,
    "def cộng": 3.2,
    "crit cộng (%)": 0,
    "eva cộng (%)": 0,
    "sta cộng": 0,
    "yêu cầu": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "group": "pháp bảo",
    "designId": "EQ-DL-025"
   },
   "system2": {
    "branchId": "huyen_anh",
    "path": "the",
    "setId": "set_dao_vo_tung_luu_anh",
    "slotRole": "weapon",
    "slotLabel": "Vũ khí/pháp bảo chính",
    "weights": {
     "HP": 0,
     "ATK": 0.14,
     "DEF": 0.01
    },
    "baseStats": {
     "HP": 0,
     "ATK": 89.6,
     "DEF": 3.2
    },
    "affix": {
     "id": "aff_dao_combo_multiplier",
     "value": 0.02,
     "minQuality": 2
    },
    "alternateAffix": {
     "id": "aff_dao_penetration",
     "value": 0.02,
     "minQuality": 2
    },
    "recipe": {
     "main": {
      "material": "MAT-009",
      "countAtQuality1": 2
     },
     "alternative": {
      "material": "MAT-010",
      "countAtQuality1": 3
     },
     "countMultiplier": "2 ** (quality - 1)",
     "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
     "output": 1,
     "success": 1
    },
    "sources": [
     "src_dao_shop",
     "src_dao_forge"
    ],
    "design": {
     "role": "Tăng uy lực liên kích tự nhiên, không thêm số đòn.",
     "identity": "Phân bổ vũ khí/pháp bảo chính của Huyễn Ảnh; Uy lực liên kích tự nhiên.",
     "tradeoff": "Chiếm 1 trong 4 ô; chỉ số HP/ATK/DEF cùng ngân sách 0,15. Dòng phụ và cộng hưởng không hoạt động nếu sai nhánh.",
     "progression": "Bắt đầu tier 2, thay bằng cùng họ ở tier cao hơn; giữ vai trò và hệ số, không nhân lại hiệu ứng đặc biệt."
    },
    "tags": [
     "dao-lo",
     "huyen_anh",
     "weapon"
    ]
   },
   "recipe": {
    "main": {
     "material": "MAT-009",
     "countAtQuality1": 2
    },
    "alternative": {
     "material": "MAT-010",
     "countAtQuality1": 3
    },
    "countMultiplier": "2 ** (quality - 1)",
    "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
    "output": 1,
    "success": 1
   },
   "sources": [
    "src_dao_shop",
    "src_dao_forge"
   ],
   "tags": [
    "dao-lo",
    "huyen_anh",
    "weapon"
   ]
  },
  {
   "id": "it_eq_vo_tung_luu_anh_armor_01",
   "code": "EQ-DL-026",
   "name": "Tàn Nguyệt Khinh Y",
   "kind": "EQ",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "branchId": "huyen_anh",
   "path": "the",
   "setId": "set_dao_vo_tung_luu_anh",
   "slotRole": "armor",
   "slotLabel": "Hộ thân",
   "bodyOnly": true,
   "category": "Pháp bảo",
   "description": "Bổ trợ né trong trần chung. Phân bổ hộ thân của Huyễn Ảnh; Né tránh.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Tàn Nguyệt Khinh Y",
   "design": {
    "mã PB": "EQ-DL-026",
    "tên pháp bảo": "Tàn Nguyệt Khinh Y",
    "độ hiếm": "huyền",
    "loại": "giáp",
    "công dụng": "Bổ trợ né trong trần chung.",
    "hp cộng": 320,
    "mp cộng": 0,
    "atk cộng": 12.8,
    "def cộng": 25.6,
    "crit cộng (%)": 0,
    "eva cộng (%)": 0,
    "sta cộng": 0,
    "yêu cầu": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "group": "pháp bảo",
    "designId": "EQ-DL-026"
   },
   "system2": {
    "branchId": "huyen_anh",
    "path": "the",
    "setId": "set_dao_vo_tung_luu_anh",
    "slotRole": "armor",
    "slotLabel": "Hộ thân",
    "weights": {
     "HP": 0.05,
     "ATK": 0.02,
     "DEF": 0.08
    },
    "baseStats": {
     "HP": 320,
     "ATK": 12.8,
     "DEF": 25.6
    },
    "affix": {
     "id": "aff_dao_dodge",
     "value": 0.015,
     "minQuality": 2
    },
    "alternateAffix": {
     "id": "aff_dao_damage_reduction",
     "value": 0.01,
     "minQuality": 2
    },
    "recipe": {
     "main": {
      "material": "MAT-011",
      "countAtQuality1": 2
     },
     "alternative": {
      "material": "MAT-009",
      "countAtQuality1": 3
     },
     "countMultiplier": "2 ** (quality - 1)",
     "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
     "output": 1,
     "success": 1
    },
    "sources": [
     "src_dao_shop",
     "src_dao_forge"
    ],
    "design": {
     "role": "Bổ trợ né trong trần chung.",
     "identity": "Phân bổ hộ thân của Huyễn Ảnh; Né tránh.",
     "tradeoff": "Chiếm 1 trong 4 ô; chỉ số HP/ATK/DEF cùng ngân sách 0,15. Dòng phụ và cộng hưởng không hoạt động nếu sai nhánh.",
     "progression": "Bắt đầu tier 2, thay bằng cùng họ ở tier cao hơn; giữ vai trò và hệ số, không nhân lại hiệu ứng đặc biệt."
    },
    "tags": [
     "dao-lo",
     "huyen_anh",
     "armor"
    ]
   },
   "recipe": {
    "main": {
     "material": "MAT-011",
     "countAtQuality1": 2
    },
    "alternative": {
     "material": "MAT-009",
     "countAtQuality1": 3
    },
    "countMultiplier": "2 ** (quality - 1)",
    "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
    "output": 1,
    "success": 1
   },
   "sources": [
    "src_dao_shop",
    "src_dao_forge"
   ],
   "tags": [
    "dao-lo",
    "huyen_anh",
    "armor"
   ]
  },
  {
   "id": "it_eq_vo_tung_luu_anh_accessory_01",
   "code": "EQ-DL-027",
   "name": "Lưu Quang Ảnh Hoàn",
   "kind": "EQ",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "branchId": "huyen_anh",
   "path": "the",
   "setId": "set_dao_vo_tung_luu_anh",
   "slotRole": "accessory",
   "slotLabel": "Trang sức",
   "bodyOnly": true,
   "category": "Pháp bảo",
   "description": "Giữ khả năng bạo kích cho đòn chính. Phân bổ trang sức của Huyễn Ảnh; Bạo kích.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Lưu Quang Ảnh Hoàn",
   "design": {
    "mã PB": "EQ-DL-027",
    "tên pháp bảo": "Lưu Quang Ảnh Hoàn",
    "độ hiếm": "huyền",
    "loại": "trang sức",
    "công dụng": "Giữ khả năng bạo kích cho đòn chính.",
    "hp cộng": 192,
    "mp cộng": 0,
    "atk cộng": 64,
    "def cộng": 6.4,
    "crit cộng (%)": 0,
    "eva cộng (%)": 0,
    "sta cộng": 0,
    "yêu cầu": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "group": "pháp bảo",
    "designId": "EQ-DL-027"
   },
   "system2": {
    "branchId": "huyen_anh",
    "path": "the",
    "setId": "set_dao_vo_tung_luu_anh",
    "slotRole": "accessory",
    "slotLabel": "Trang sức",
    "weights": {
     "HP": 0.03,
     "ATK": 0.1,
     "DEF": 0.02
    },
    "baseStats": {
     "HP": 192,
     "ATK": 64,
     "DEF": 6.4
    },
    "affix": {
     "id": "aff_dao_crit",
     "value": 0.01,
     "minQuality": 2
    },
    "alternateAffix": {
     "id": "aff_dao_healing",
     "value": 0.025,
     "minQuality": 2
    },
    "recipe": {
     "main": {
      "material": "MAT-011",
      "countAtQuality1": 2
     },
     "alternative": {
      "material": "MAT-009",
      "countAtQuality1": 3
     },
     "countMultiplier": "2 ** (quality - 1)",
     "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
     "output": 1,
     "success": 1
    },
    "sources": [
     "src_dao_shop",
     "src_dao_forge"
    ],
    "design": {
     "role": "Giữ khả năng bạo kích cho đòn chính.",
     "identity": "Phân bổ trang sức của Huyễn Ảnh; Bạo kích.",
     "tradeoff": "Chiếm 1 trong 4 ô; chỉ số HP/ATK/DEF cùng ngân sách 0,15. Dòng phụ và cộng hưởng không hoạt động nếu sai nhánh.",
     "progression": "Bắt đầu tier 2, thay bằng cùng họ ở tier cao hơn; giữ vai trò và hệ số, không nhân lại hiệu ứng đặc biệt."
    },
    "tags": [
     "dao-lo",
     "huyen_anh",
     "accessory"
    ]
   },
   "recipe": {
    "main": {
     "material": "MAT-011",
     "countAtQuality1": 2
    },
    "alternative": {
     "material": "MAT-009",
     "countAtQuality1": 3
    },
    "countMultiplier": "2 ** (quality - 1)",
    "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
    "output": 1,
    "success": 1
   },
   "sources": [
    "src_dao_shop",
    "src_dao_forge"
   ],
   "tags": [
    "dao-lo",
    "huyen_anh",
    "accessory"
   ]
  },
  {
   "id": "it_eq_vo_tung_luu_anh_artifact_01",
   "code": "EQ-DL-028",
   "name": "Hồi Bộ Ảnh Luân",
   "kind": "EQ",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "branchId": "huyen_anh",
   "path": "the",
   "setId": "set_dao_vo_tung_luu_anh",
   "slotRole": "artifact",
   "slotLabel": "Pháp khí bổ trợ",
   "bodyOnly": true,
   "category": "Pháp bảo",
   "description": "Giảm thời gian bị giữ chân bởi khống chế. Phân bổ pháp khí bổ trợ của Huyễn Ảnh; Giảm thời gian khống chế.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Hồi Bộ Ảnh Luân",
   "design": {
    "mã PB": "EQ-DL-028",
    "tên pháp bảo": "Hồi Bộ Ảnh Luân",
    "độ hiếm": "huyền",
    "loại": "pháp khí hỗ trợ",
    "công dụng": "Giảm thời gian bị giữ chân bởi khống chế.",
    "hp cộng": 256,
    "mp cộng": 0,
    "atk cộng": 38.4,
    "def cộng": 16,
    "crit cộng (%)": 0,
    "eva cộng (%)": 0,
    "sta cộng": 0,
    "yêu cầu": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "group": "pháp bảo",
    "designId": "EQ-DL-028"
   },
   "system2": {
    "branchId": "huyen_anh",
    "path": "the",
    "setId": "set_dao_vo_tung_luu_anh",
    "slotRole": "artifact",
    "slotLabel": "Pháp khí bổ trợ",
    "weights": {
     "HP": 0.04,
     "ATK": 0.06,
     "DEF": 0.05
    },
    "baseStats": {
     "HP": 256,
     "ATK": 38.4,
     "DEF": 16
    },
    "affix": {
     "id": "aff_dao_control_duration",
     "value": 0.02,
     "minQuality": 2
    },
    "alternateAffix": {
     "id": "aff_dao_manual_cost",
     "value": 0.02,
     "minQuality": 2
    },
    "recipe": {
     "main": {
      "material": "MAT-009",
      "countAtQuality1": 2
     },
     "alternative": {
      "material": "MAT-010",
      "countAtQuality1": 3
     },
     "countMultiplier": "2 ** (quality - 1)",
     "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
     "output": 1,
     "success": 1
    },
    "sources": [
     "src_dao_shop",
     "src_dao_forge"
    ],
    "design": {
     "role": "Giảm thời gian bị giữ chân bởi khống chế.",
     "identity": "Phân bổ pháp khí bổ trợ của Huyễn Ảnh; Giảm thời gian khống chế.",
     "tradeoff": "Chiếm 1 trong 4 ô; chỉ số HP/ATK/DEF cùng ngân sách 0,15. Dòng phụ và cộng hưởng không hoạt động nếu sai nhánh.",
     "progression": "Bắt đầu tier 2, thay bằng cùng họ ở tier cao hơn; giữ vai trò và hệ số, không nhân lại hiệu ứng đặc biệt."
    },
    "tags": [
     "dao-lo",
     "huyen_anh",
     "artifact"
    ]
   },
   "recipe": {
    "main": {
     "material": "MAT-009",
     "countAtQuality1": 2
    },
    "alternative": {
     "material": "MAT-010",
     "countAtQuality1": 3
    },
    "countMultiplier": "2 ** (quality - 1)",
    "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
    "output": 1,
    "success": 1
   },
   "sources": [
    "src_dao_shop",
    "src_dao_forge"
   ],
   "tags": [
    "dao-lo",
    "huyen_anh",
    "artifact"
   ]
  },
  {
   "id": "it_eq_tang_no_huyet_chien_weapon_01",
   "code": "EQ-DL-029",
   "name": "Xích Mạch Quyền Sáo",
   "kind": "EQ",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "branchId": "cuong_bao_chien_the",
   "path": "the",
   "setId": "set_dao_tang_no_huyet_chien",
   "slotRole": "weapon",
   "slotLabel": "Vũ khí/pháp bảo chính",
   "bodyOnly": true,
   "category": "Pháp bảo",
   "description": "Hút thêm một ít máu nhưng không nới trần hồi. Phân bổ vũ khí/pháp bảo chính của Cuồng Bạo Chiến Thể; Hút máu.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Xích Mạch Quyền Sáo",
   "design": {
    "mã PB": "EQ-DL-029",
    "tên pháp bảo": "Xích Mạch Quyền Sáo",
    "độ hiếm": "huyền",
    "loại": "vũ khí",
    "công dụng": "Hút thêm một ít máu nhưng không nới trần hồi.",
    "hp cộng": 128,
    "mp cộng": 0,
    "atk cộng": 76.8,
    "def cộng": 3.2,
    "crit cộng (%)": 0,
    "eva cộng (%)": 0,
    "sta cộng": 0,
    "yêu cầu": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "group": "pháp bảo",
    "designId": "EQ-DL-029"
   },
   "system2": {
    "branchId": "cuong_bao_chien_the",
    "path": "the",
    "setId": "set_dao_tang_no_huyet_chien",
    "slotRole": "weapon",
    "slotLabel": "Vũ khí/pháp bảo chính",
    "weights": {
     "HP": 0.02,
     "ATK": 0.12,
     "DEF": 0.01
    },
    "baseStats": {
     "HP": 128,
     "ATK": 76.8,
     "DEF": 3.2
    },
    "affix": {
     "id": "aff_dao_lifesteal",
     "value": 0.005,
     "minQuality": 2
    },
    "alternateAffix": {
     "id": "aff_dao_penetration",
     "value": 0.02,
     "minQuality": 2
    },
    "recipe": {
     "main": {
      "material": "MAT-010",
      "countAtQuality1": 2
     },
     "alternative": {
      "material": "MAT-011",
      "countAtQuality1": 3
     },
     "countMultiplier": "2 ** (quality - 1)",
     "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
     "output": 1,
     "success": 1
    },
    "sources": [
     "src_dao_shop",
     "src_dao_forge"
    ],
    "design": {
     "role": "Hút thêm một ít máu nhưng không nới trần hồi.",
     "identity": "Phân bổ vũ khí/pháp bảo chính của Cuồng Bạo Chiến Thể; Hút máu.",
     "tradeoff": "Chiếm 1 trong 4 ô; chỉ số HP/ATK/DEF cùng ngân sách 0,15. Dòng phụ và cộng hưởng không hoạt động nếu sai nhánh.",
     "progression": "Bắt đầu tier 2, thay bằng cùng họ ở tier cao hơn; giữ vai trò và hệ số, không nhân lại hiệu ứng đặc biệt."
    },
    "tags": [
     "dao-lo",
     "cuong_bao_chien_the",
     "weapon"
    ]
   },
   "recipe": {
    "main": {
     "material": "MAT-010",
     "countAtQuality1": 2
    },
    "alternative": {
     "material": "MAT-011",
     "countAtQuality1": 3
    },
    "countMultiplier": "2 ** (quality - 1)",
    "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
    "output": 1,
    "success": 1
   },
   "sources": [
    "src_dao_shop",
    "src_dao_forge"
   ],
   "tags": [
    "dao-lo",
    "cuong_bao_chien_the",
    "weapon"
   ]
  },
  {
   "id": "it_eq_tang_no_huyet_chien_armor_01",
   "code": "EQ-DL-030",
   "name": "Tàng Nộ Huyết Giáp",
   "kind": "EQ",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "branchId": "cuong_bao_chien_the",
   "path": "the",
   "setId": "set_dao_tang_no_huyet_chien",
   "slotRole": "armor",
   "slotLabel": "Hộ thân",
   "bodyOnly": true,
   "category": "Pháp bảo",
   "description": "Giảm nguy cơ mất nhịp ở thấp máu. Phân bổ hộ thân của Cuồng Bạo Chiến Thể; Kháng choáng/đóng băng.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Tàng Nộ Huyết Giáp",
   "design": {
    "mã PB": "EQ-DL-030",
    "tên pháp bảo": "Tàng Nộ Huyết Giáp",
    "độ hiếm": "huyền",
    "loại": "giáp",
    "công dụng": "Giảm nguy cơ mất nhịp ở thấp máu.",
    "hp cộng": 576,
    "mp cộng": 0,
    "atk cộng": 0,
    "def cộng": 19.2,
    "crit cộng (%)": 0,
    "eva cộng (%)": 0,
    "sta cộng": 0,
    "yêu cầu": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "group": "pháp bảo",
    "designId": "EQ-DL-030"
   },
   "system2": {
    "branchId": "cuong_bao_chien_the",
    "path": "the",
    "setId": "set_dao_tang_no_huyet_chien",
    "slotRole": "armor",
    "slotLabel": "Hộ thân",
    "weights": {
     "HP": 0.09,
     "ATK": 0,
     "DEF": 0.06
    },
    "baseStats": {
     "HP": 576,
     "ATK": 0,
     "DEF": 19.2
    },
    "affix": {
     "id": "aff_dao_control_resist",
     "value": 0.02,
     "minQuality": 2
    },
    "alternateAffix": {
     "id": "aff_dao_damage_reduction",
     "value": 0.01,
     "minQuality": 2
    },
    "recipe": {
     "main": {
      "material": "MAT-010",
      "countAtQuality1": 2
     },
     "alternative": {
      "material": "MAT-011",
      "countAtQuality1": 3
     },
     "countMultiplier": "2 ** (quality - 1)",
     "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
     "output": 1,
     "success": 1
    },
    "sources": [
     "src_dao_shop",
     "src_dao_forge"
    ],
    "design": {
     "role": "Giảm nguy cơ mất nhịp ở thấp máu.",
     "identity": "Phân bổ hộ thân của Cuồng Bạo Chiến Thể; Kháng choáng/đóng băng.",
     "tradeoff": "Chiếm 1 trong 4 ô; chỉ số HP/ATK/DEF cùng ngân sách 0,15. Dòng phụ và cộng hưởng không hoạt động nếu sai nhánh.",
     "progression": "Bắt đầu tier 2, thay bằng cùng họ ở tier cao hơn; giữ vai trò và hệ số, không nhân lại hiệu ứng đặc biệt."
    },
    "tags": [
     "dao-lo",
     "cuong_bao_chien_the",
     "armor"
    ]
   },
   "recipe": {
    "main": {
     "material": "MAT-010",
     "countAtQuality1": 2
    },
    "alternative": {
     "material": "MAT-011",
     "countAtQuality1": 3
    },
    "countMultiplier": "2 ** (quality - 1)",
    "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
    "output": 1,
    "success": 1
   },
   "sources": [
    "src_dao_shop",
    "src_dao_forge"
   ],
   "tags": [
    "dao-lo",
    "cuong_bao_chien_the",
    "armor"
   ]
  },
  {
   "id": "it_eq_tang_no_huyet_chien_accessory_01",
   "code": "EQ-DL-031",
   "name": "Bất Khuất Huyết Hoàn",
   "kind": "EQ",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "branchId": "cuong_bao_chien_the",
   "path": "the",
   "setId": "set_dao_tang_no_huyet_chien",
   "slotRole": "accessory",
   "slotLabel": "Trang sức",
   "bodyOnly": true,
   "category": "Pháp bảo",
   "description": "Hồi phục hữu hạn để đủ sức ra đòn kế. Phân bổ trang sức của Cuồng Bạo Chiến Thể; Hiệu lực hồi phục.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Bất Khuất Huyết Hoàn",
   "design": {
    "mã PB": "EQ-DL-031",
    "tên pháp bảo": "Bất Khuất Huyết Hoàn",
    "độ hiếm": "huyền",
    "loại": "trang sức",
    "công dụng": "Hồi phục hữu hạn để đủ sức ra đòn kế.",
    "hp cộng": 384,
    "mp cộng": 0,
    "atk cộng": 44.8,
    "def cộng": 6.4,
    "crit cộng (%)": 0,
    "eva cộng (%)": 0,
    "sta cộng": 0,
    "yêu cầu": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "group": "pháp bảo",
    "designId": "EQ-DL-031"
   },
   "system2": {
    "branchId": "cuong_bao_chien_the",
    "path": "the",
    "setId": "set_dao_tang_no_huyet_chien",
    "slotRole": "accessory",
    "slotLabel": "Trang sức",
    "weights": {
     "HP": 0.06,
     "ATK": 0.07,
     "DEF": 0.02
    },
    "baseStats": {
     "HP": 384,
     "ATK": 44.8,
     "DEF": 6.4
    },
    "affix": {
     "id": "aff_dao_healing",
     "value": 0.025,
     "minQuality": 2
    },
    "alternateAffix": {
     "id": "aff_dao_crit",
     "value": 0.01,
     "minQuality": 2
    },
    "recipe": {
     "main": {
      "material": "MAT-009",
      "countAtQuality1": 2
     },
     "alternative": {
      "material": "MAT-010",
      "countAtQuality1": 3
     },
     "countMultiplier": "2 ** (quality - 1)",
     "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
     "output": 1,
     "success": 1
    },
    "sources": [
     "src_dao_shop",
     "src_dao_forge"
    ],
    "design": {
     "role": "Hồi phục hữu hạn để đủ sức ra đòn kế.",
     "identity": "Phân bổ trang sức của Cuồng Bạo Chiến Thể; Hiệu lực hồi phục.",
     "tradeoff": "Chiếm 1 trong 4 ô; chỉ số HP/ATK/DEF cùng ngân sách 0,15. Dòng phụ và cộng hưởng không hoạt động nếu sai nhánh.",
     "progression": "Bắt đầu tier 2, thay bằng cùng họ ở tier cao hơn; giữ vai trò và hệ số, không nhân lại hiệu ứng đặc biệt."
    },
    "tags": [
     "dao-lo",
     "cuong_bao_chien_the",
     "accessory"
    ]
   },
   "recipe": {
    "main": {
     "material": "MAT-009",
     "countAtQuality1": 2
    },
    "alternative": {
     "material": "MAT-010",
     "countAtQuality1": 3
    },
    "countMultiplier": "2 ** (quality - 1)",
    "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
    "output": 1,
    "success": 1
   },
   "sources": [
    "src_dao_shop",
    "src_dao_forge"
   ],
   "tags": [
    "dao-lo",
    "cuong_bao_chien_the",
    "accessory"
   ]
  },
  {
   "id": "it_eq_tang_no_huyet_chien_artifact_01",
   "code": "EQ-DL-032",
   "name": "Tục Chiến Huyết Kỳ",
   "kind": "EQ",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "branchId": "cuong_bao_chien_the",
   "path": "the",
   "setId": "set_dao_tang_no_huyet_chien",
   "slotRole": "artifact",
   "slotLabel": "Pháp khí bổ trợ",
   "bodyOnly": true,
   "category": "Pháp bảo",
   "description": "Tăng nhẹ sát thương khi không quá 35% HP. Phân bổ pháp khí bổ trợ của Cuồng Bạo Chiến Thể; Sát thương khi HP không quá 35%.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Tục Chiến Huyết Kỳ",
   "design": {
    "mã PB": "EQ-DL-032",
    "tên pháp bảo": "Tục Chiến Huyết Kỳ",
    "độ hiếm": "huyền",
    "loại": "pháp khí hỗ trợ",
    "công dụng": "Tăng nhẹ sát thương khi không quá 35% HP.",
    "hp cộng": 448,
    "mp cộng": 0,
    "atk cộng": 32,
    "def cộng": 9.6,
    "crit cộng (%)": 0,
    "eva cộng (%)": 0,
    "sta cộng": 0,
    "yêu cầu": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "group": "pháp bảo",
    "designId": "EQ-DL-032"
   },
   "system2": {
    "branchId": "cuong_bao_chien_the",
    "path": "the",
    "setId": "set_dao_tang_no_huyet_chien",
    "slotRole": "artifact",
    "slotLabel": "Pháp khí bổ trợ",
    "weights": {
     "HP": 0.07,
     "ATK": 0.05,
     "DEF": 0.03
    },
    "baseStats": {
     "HP": 448,
     "ATK": 32,
     "DEF": 9.6
    },
    "affix": {
     "id": "aff_dao_low_hp_damage",
     "value": 0.02,
     "minQuality": 2
    },
    "alternateAffix": {
     "id": "aff_dao_manual_cost",
     "value": 0.02,
     "minQuality": 2
    },
    "recipe": {
     "main": {
      "material": "MAT-010",
      "countAtQuality1": 2
     },
     "alternative": {
      "material": "MAT-011",
      "countAtQuality1": 3
     },
     "countMultiplier": "2 ** (quality - 1)",
     "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
     "output": 1,
     "success": 1
    },
    "sources": [
     "src_dao_shop",
     "src_dao_forge"
    ],
    "design": {
     "role": "Tăng nhẹ sát thương khi không quá 35% HP.",
     "identity": "Phân bổ pháp khí bổ trợ của Cuồng Bạo Chiến Thể; Sát thương khi HP không quá 35%.",
     "tradeoff": "Chiếm 1 trong 4 ô; chỉ số HP/ATK/DEF cùng ngân sách 0,15. Dòng phụ và cộng hưởng không hoạt động nếu sai nhánh.",
     "progression": "Bắt đầu tier 2, thay bằng cùng họ ở tier cao hơn; giữ vai trò và hệ số, không nhân lại hiệu ứng đặc biệt."
    },
    "tags": [
     "dao-lo",
     "cuong_bao_chien_the",
     "artifact"
    ]
   },
   "recipe": {
    "main": {
     "material": "MAT-010",
     "countAtQuality1": 2
    },
    "alternative": {
     "material": "MAT-011",
     "countAtQuality1": 3
    },
    "countMultiplier": "2 ** (quality - 1)",
    "feeRule": "0.10 * 3 * F.price_ha(tier, quality - 1)",
    "output": 1,
    "success": 1
   },
   "sources": [
    "src_dao_shop",
    "src_dao_forge"
   ],
   "tags": [
    "dao-lo",
    "cuong_bao_chien_the",
    "artifact"
   ]
  }
 ],
 "PILLS": [
  {
   "id": "it_pill_dao_nho_01",
   "code": "PILL-DL-001",
   "name": "Minh Văn Đan",
   "kind": "PILL",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "number": 84,
   "sourceNumber": 84,
   "effect": "CHIEN_DAU",
   "category": "Đan dược",
   "branchId": "nho",
   "group": "combat_tonic",
   "useCondition": {
    "path": "phap",
    "branch": ""
   },
   "effectProfileId": "eff_pill_dao_nho_01",
   "stateId": "st_pill_dao_nho_01",
   "description": "Hai ngoại tu kế tiếp trong 3 hành động giảm 12% tiêu hao linh lực (trần 18% theo phẩm).",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "gradeId": "huyen",
   "originalName": "Minh Văn Đan",
   "lore": "Vân mực nổi quanh viên đan, tan theo nhịp đọc thầm pháp quyết.",
   "desc": "Vân mực nổi quanh viên đan, tan theo nhịp đọc thầm pháp quyết.",
   "useReq": {
    "realmMin": 2
   },
   "tags": [
    "chien-dau",
    "ha-gioi",
    "dan-thuong"
   ],
   "recipe": {
    "explicit": true,
    "herbs": {
     "HERB-022": 2,
     "HERB-024": 2
    },
    "alternativeHerbs": {
     "HERB-103": 3,
     "HERB-024": 2
    },
    "alternativeRule": "Đổi 2 vị chủ thành 3 vị thay thế; giữ phẩm/hiệu lực, không cộng thêm thưởng.",
    "batchYield": 3,
    "fee": "0.10 * F.price_ha(tier, 0)",
    "timeSeconds": 145.2
   },
   "design": {
    "group": "đan dược",
    "role": "Tiết kiệm linh lực cho chuỗi ngoại tu.",
    "identity": "Hai ngoại tu kế tiếp trong 3 hành động giảm 12% tiêu hao linh lực (trần 18% theo phẩm).",
    "tradeoff": "Ngoại tu công kích giảm 5% sát thương trong cả 3 hành động.",
    "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
   },
   "system2": {
    "branchId": "nho",
    "group": "combat_tonic",
    "useCondition": {
     "path": "phap",
     "branch": ""
    },
    "effects": [
     {
      "type": "manual_cost_reduction",
      "maxUses": 2,
      "base": 0.12,
      "cap": 0.18,
      "qualityScaled": true
     }
    ],
    "negativeEffects": [
     {
      "type": "manual_damage_bonus",
      "value": -0.05,
      "qualityScaled": false
     }
    ],
    "durationOwnActions": 3,
    "durationSeconds": null,
    "qualityPotency": [
     1,
     1.1,
     1.22,
     1.36,
     1.5
    ],
    "design": {
     "role": "Tiết kiệm linh lực cho chuỗi ngoại tu.",
     "identity": "Hai ngoại tu kế tiếp trong 3 hành động giảm 12% tiêu hao linh lực (trần 18% theo phẩm).",
     "tradeoff": "Ngoại tu công kích giảm 5% sát thương trong cả 3 hành động.",
     "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
    }
   },
   "effects": [
    {
     "type": "manual_cost_reduction",
     "maxUses": 2,
     "base": 0.12,
     "cap": 0.18,
     "qualityScaled": true
    }
   ],
   "negativeEffects": [
    {
     "type": "manual_damage_bonus",
     "value": -0.05,
     "qualityScaled": false
    }
   ],
   "durationOwnActions": 3,
   "durationSeconds": null
  },
  {
   "id": "it_pill_dao_nho_02",
   "code": "PILL-DL-002",
   "name": "Trữ Linh Đan",
   "kind": "PILL",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "number": 85,
   "sourceNumber": 85,
   "effect": "CHIEN_DAU",
   "category": "Đan dược",
   "branchId": "nho",
   "group": "combat_tonic",
   "useCondition": {
    "path": "phap",
    "branch": ""
   },
   "effectProfileId": "eff_pill_dao_nho_02",
   "stateId": "st_pill_dao_nho_02",
   "description": "Hồi 8% linh lực tối đa ở đầu mỗi hành động trong 3 hành động kế tiếp, tối đa 12% mỗi nhịp theo phẩm.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "gradeId": "huyen",
   "originalName": "Trữ Linh Đan",
   "lore": "Dược khí tụ thành ba vòng sương, lần lượt lắng xuống đan điền.",
   "desc": "Dược khí tụ thành ba vòng sương, lần lượt lắng xuống đan điền.",
   "useReq": {
    "realmMin": 2
   },
   "tags": [
    "chien-dau",
    "ha-gioi",
    "dan-thuong"
   ],
   "recipe": {
    "explicit": true,
    "herbs": {
     "HERB-021": 2,
     "HERB-100": 2
    },
    "alternativeHerbs": {
     "HERB-103": 3,
     "HERB-100": 2
    },
    "alternativeRule": "Đổi 2 vị chủ thành 3 vị thay thế; giữ phẩm/hiệu lực, không cộng thêm thưởng.",
    "batchYield": 3,
    "fee": "0.10 * F.price_ha(tier, 0)",
    "timeSeconds": 145.2
   },
   "design": {
    "group": "đan dược",
    "role": "Bù linh lực trong trận dài thay vì hồi ngay.",
    "identity": "Hồi 8% linh lực tối đa ở đầu mỗi hành động trong 3 hành động kế tiếp, tối đa 12% mỗi nhịp theo phẩm.",
    "tradeoff": "Phòng thủ giảm 5% trong 3 hành động; nhịp hồi đầu không chạy ngay lúc uống.",
    "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
   },
   "system2": {
    "branchId": "nho",
    "group": "combat_tonic",
    "useCondition": {
     "path": "phap",
     "branch": ""
    },
    "effects": [
     {
      "type": "periodic_restore_mp",
      "ticks": 3,
      "start": "next_own_action",
      "base": 0.08,
      "cap": 0.12,
      "qualityScaled": true
     }
    ],
    "negativeEffects": [
     {
      "type": "defense_bonus",
      "value": -0.05,
      "qualityScaled": false
     }
    ],
    "durationOwnActions": 3,
    "durationSeconds": null,
    "qualityPotency": [
     1,
     1.1,
     1.22,
     1.36,
     1.5
    ],
    "design": {
     "role": "Bù linh lực trong trận dài thay vì hồi ngay.",
     "identity": "Hồi 8% linh lực tối đa ở đầu mỗi hành động trong 3 hành động kế tiếp, tối đa 12% mỗi nhịp theo phẩm.",
     "tradeoff": "Phòng thủ giảm 5% trong 3 hành động; nhịp hồi đầu không chạy ngay lúc uống.",
     "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
    }
   },
   "effects": [
    {
     "type": "periodic_restore_mp",
     "ticks": 3,
     "start": "next_own_action",
     "base": 0.08,
     "cap": 0.12,
     "qualityScaled": true
    }
   ],
   "negativeEffects": [
    {
     "type": "defense_bonus",
     "value": -0.05,
     "qualityScaled": false
    }
   ],
   "durationOwnActions": 3,
   "durationSeconds": null
  },
  {
   "id": "it_pill_dao_nho_03",
   "code": "PILL-DL-003",
   "name": "Tịnh Ý Đan",
   "kind": "PILL",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "number": 86,
   "sourceNumber": 86,
   "effect": "CHIEN_DAU",
   "category": "Đan dược",
   "branchId": "nho",
   "group": "combat_tonic",
   "useCondition": {
    "path": "phap",
    "branch": ""
   },
   "effectProfileId": "eff_pill_dao_nho_03",
   "stateId": "st_pill_dao_nho_03",
   "description": "Giải 1 trạng thái hiện có theo thứ tự đóng băng → choáng → chảy máu; giảm 20% thời gian khống chế mới trong 3 hành động, trần 30% theo phẩm.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "gradeId": "huyen",
   "originalName": "Tịnh Ý Đan",
   "lore": "Dược hương lạnh vừa đủ để một ý niệm lắng lại.",
   "desc": "Dược hương lạnh vừa đủ để một ý niệm lắng lại.",
   "useReq": {
    "realmMin": 2
   },
   "tags": [
    "chien-dau",
    "ha-gioi",
    "dan-thuong"
   ],
   "recipe": {
    "explicit": true,
    "herbs": {
     "HERB-023": 2,
     "HERB-103": 2
    },
    "alternativeHerbs": {
     "HERB-105": 3,
     "HERB-103": 2
    },
    "alternativeRule": "Đổi 2 vị chủ thành 3 vị thay thế; giữ phẩm/hiệu lực, không cộng thêm thưởng.",
    "batchYield": 3,
    "fee": "0.10 * F.price_ha(tier, 0)",
    "timeSeconds": 145.2
   },
   "design": {
    "group": "đan dược",
    "role": "Giữ chuỗi vận công trước khống chế.",
    "identity": "Giải 1 trạng thái hiện có theo thứ tự đóng băng → choáng → chảy máu; giảm 20% thời gian khống chế mới trong 3 hành động, trần 30% theo phẩm.",
    "tradeoff": "Sát thương chính giảm 5% trong 3 hành động; không giải Tâm Ma hoặc tác dụng phụ của đan.",
    "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
   },
   "system2": {
    "branchId": "nho",
    "group": "combat_tonic",
    "useCondition": {
     "path": "phap",
     "branch": ""
    },
    "effects": [
     {
      "type": "cleanse_one",
      "priority": [
       "freeze",
       "stun",
       "bleed"
      ]
     },
     {
      "type": "new_control_duration_reduction",
      "base": 0.2,
      "cap": 0.3,
      "qualityScaled": true
     }
    ],
    "negativeEffects": [
     {
      "type": "primary_damage_bonus",
      "value": -0.05,
      "qualityScaled": false
     }
    ],
    "durationOwnActions": 3,
    "durationSeconds": null,
    "qualityPotency": [
     1,
     1.1,
     1.22,
     1.36,
     1.5
    ],
    "design": {
     "role": "Giữ chuỗi vận công trước khống chế.",
     "identity": "Giải 1 trạng thái hiện có theo thứ tự đóng băng → choáng → chảy máu; giảm 20% thời gian khống chế mới trong 3 hành động, trần 30% theo phẩm.",
     "tradeoff": "Sát thương chính giảm 5% trong 3 hành động; không giải Tâm Ma hoặc tác dụng phụ của đan.",
     "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
    }
   },
   "effects": [
    {
     "type": "cleanse_one",
     "priority": [
      "freeze",
      "stun",
      "bleed"
     ]
    },
    {
     "type": "new_control_duration_reduction",
     "base": 0.2,
     "cap": 0.3,
     "qualityScaled": true
    }
   ],
   "negativeEffects": [
    {
     "type": "primary_damage_bonus",
     "value": -0.05,
     "qualityScaled": false
    }
   ],
   "durationOwnActions": 3,
   "durationSeconds": null
  },
  {
   "id": "it_pill_dao_kiem_01",
   "code": "PILL-DL-004",
   "name": "Lệ Phong Đan",
   "kind": "PILL",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "number": 87,
   "sourceNumber": 87,
   "effect": "CHIEN_DAU",
   "category": "Đan dược",
   "branchId": "kiem",
   "group": "combat_tonic",
   "useCondition": {
    "path": "phap",
    "branch": "kiem"
   },
   "effectProfileId": "eff_pill_dao_kiem_01",
   "stateId": "st_pill_dao_kiem_01",
   "description": "Bạo kích +6 điểm phần trăm trong 3 hành động, trần +9 điểm theo phẩm.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "gradeId": "huyen",
   "originalName": "Lệ Phong Đan",
   "lore": "Vỏ đan mỏng như lá kiếm, chạm môi nghe vị gió hanh.",
   "desc": "Vỏ đan mỏng như lá kiếm, chạm môi nghe vị gió hanh.",
   "useReq": {
    "realmMin": 2
   },
   "tags": [
    "chien-dau",
    "ha-gioi",
    "dan-thuong"
   ],
   "recipe": {
    "explicit": true,
    "herbs": {
     "HERB-104": 2,
     "HERB-106": 2
    },
    "alternativeHerbs": {
     "HERB-107": 3,
     "HERB-106": 2
    },
    "alternativeRule": "Đổi 2 vị chủ thành 3 vị thay thế; giữ phẩm/hiệu lực, không cộng thêm thưởng.",
    "batchYield": 3,
    "fee": "0.10 * F.price_ha(tier, 0)",
    "timeSeconds": 145.2
   },
   "design": {
    "group": "đan dược",
    "role": "Chuẩn bị cửa sổ bạo kích.",
    "identity": "Bạo kích +6 điểm phần trăm trong 3 hành động, trần +9 điểm theo phẩm.",
    "tradeoff": "Phòng thủ giảm 8% trong 3 hành động.",
    "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
   },
   "system2": {
    "branchId": "kiem",
    "group": "combat_tonic",
    "useCondition": {
     "path": "phap",
     "branch": "kiem"
    },
    "effects": [
     {
      "type": "crit_chance_bonus",
      "base": 0.06,
      "cap": 0.09,
      "qualityScaled": true
     }
    ],
    "negativeEffects": [
     {
      "type": "defense_bonus",
      "value": -0.08,
      "qualityScaled": false
     }
    ],
    "durationOwnActions": 3,
    "durationSeconds": null,
    "qualityPotency": [
     1,
     1.1,
     1.22,
     1.36,
     1.5
    ],
    "design": {
     "role": "Chuẩn bị cửa sổ bạo kích.",
     "identity": "Bạo kích +6 điểm phần trăm trong 3 hành động, trần +9 điểm theo phẩm.",
     "tradeoff": "Phòng thủ giảm 8% trong 3 hành động.",
     "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
    }
   },
   "effects": [
    {
     "type": "crit_chance_bonus",
     "base": 0.06,
     "cap": 0.09,
     "qualityScaled": true
    }
   ],
   "negativeEffects": [
    {
     "type": "defense_bonus",
     "value": -0.08,
     "qualityScaled": false
    }
   ],
   "durationOwnActions": 3,
   "durationSeconds": null
  },
  {
   "id": "it_pill_dao_kiem_02",
   "code": "PILL-DL-005",
   "name": "Tàng Phong Đan",
   "kind": "PILL",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "number": 88,
   "sourceNumber": 88,
   "effect": "CHIEN_DAU",
   "category": "Đan dược",
   "branchId": "kiem",
   "group": "combat_tonic",
   "useCondition": {
    "path": "phap",
    "branch": "kiem"
   },
   "effectProfileId": "eff_pill_dao_kiem_02",
   "stateId": "st_pill_dao_kiem_02",
   "description": "Ngoại tu công kích kế tiếp trong 3 hành động tăng 16% sát thương chính, trần 24% theo phẩm.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "gradeId": "huyen",
   "originalName": "Tàng Phong Đan",
   "lore": "Kiếm phong giấu trong lớp đan sương, chỉ thoát ra một lần.",
   "desc": "Kiếm phong giấu trong lớp đan sương, chỉ thoát ra một lần.",
   "useReq": {
    "realmMin": 2
   },
   "tags": [
    "chien-dau",
    "ha-gioi",
    "dan-thuong"
   ],
   "recipe": {
    "explicit": true,
    "herbs": {
     "HERB-024": 2,
     "HERB-105": 2
    },
    "alternativeHerbs": {
     "HERB-104": 3,
     "HERB-105": 2
    },
    "alternativeRule": "Đổi 2 vị chủ thành 3 vị thay thế; giữ phẩm/hiệu lực, không cộng thêm thưởng.",
    "batchYield": 3,
    "fee": "0.10 * F.price_ha(tier, 0)",
    "timeSeconds": 145.2
   },
   "design": {
    "group": "đan dược",
    "role": "Dồn lực cho một ngoại tu quyết định.",
    "identity": "Ngoại tu công kích kế tiếp trong 3 hành động tăng 16% sát thương chính, trần 24% theo phẩm.",
    "tradeoff": "Lần ngoại tu đó tốn thêm 10% linh lực; trả phí và tiêu quyền tăng lực ngay khi ra chiêu, kể cả trượt.",
    "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
   },
   "system2": {
    "branchId": "kiem",
    "group": "combat_tonic",
    "useCondition": {
     "path": "phap",
     "branch": "kiem"
    },
    "effects": [
     {
      "type": "next_attack_manual_damage",
      "maxUses": 1,
      "base": 0.16,
      "cap": 0.24,
      "qualityScaled": true
     }
    ],
    "negativeEffects": [
     {
      "type": "next_attack_manual_cost_increase",
      "value": 0.1,
      "qualityScaled": false,
      "maxUses": 1
     }
    ],
    "durationOwnActions": 3,
    "durationSeconds": null,
    "qualityPotency": [
     1,
     1.1,
     1.22,
     1.36,
     1.5
    ],
    "design": {
     "role": "Dồn lực cho một ngoại tu quyết định.",
     "identity": "Ngoại tu công kích kế tiếp trong 3 hành động tăng 16% sát thương chính, trần 24% theo phẩm.",
     "tradeoff": "Lần ngoại tu đó tốn thêm 10% linh lực; trả phí và tiêu quyền tăng lực ngay khi ra chiêu, kể cả trượt.",
     "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
    }
   },
   "effects": [
    {
     "type": "next_attack_manual_damage",
     "maxUses": 1,
     "base": 0.16,
     "cap": 0.24,
     "qualityScaled": true
    }
   ],
   "negativeEffects": [
    {
     "type": "next_attack_manual_cost_increase",
     "value": 0.1,
     "qualityScaled": false,
     "maxUses": 1
    }
   ],
   "durationOwnActions": 3,
   "durationSeconds": null
  },
  {
   "id": "it_pill_dao_kiem_03",
   "code": "PILL-DL-006",
   "name": "Dưỡng Kiếm Đan",
   "kind": "PILL",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "number": 89,
   "sourceNumber": 89,
   "effect": "CHIEN_DAU",
   "category": "Đan dược",
   "branchId": "kiem",
   "group": "combat_tonic",
   "useCondition": {
    "path": "phap",
    "branch": "kiem"
   },
   "effectProfileId": "eff_pill_dao_kiem_03",
   "stateId": "st_pill_dao_kiem_03",
   "description": "Hồi ngay 12% linh lực tối đa (trần 18%); hai ngoại tu kế tiếp trong 3 hành động giảm 8% tiêu hao (trần 12%).",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "gradeId": "huyen",
   "originalName": "Dưỡng Kiếm Đan",
   "lore": "Dược lực chạy dọc kinh mạch như dầu mỏng dưỡng lưỡi kiếm.",
   "desc": "Dược lực chạy dọc kinh mạch như dầu mỏng dưỡng lưỡi kiếm.",
   "useReq": {
    "realmMin": 2
   },
   "tags": [
    "chien-dau",
    "ha-gioi",
    "dan-thuong"
   ],
   "recipe": {
    "explicit": true,
    "herbs": {
     "HERB-021": 2,
     "HERB-106": 2
    },
    "alternativeHerbs": {
     "HERB-101": 3,
     "HERB-106": 2
    },
    "alternativeRule": "Đổi 2 vị chủ thành 3 vị thay thế; giữ phẩm/hiệu lực, không cộng thêm thưởng.",
    "batchYield": 3,
    "fee": "0.10 * F.price_ha(tier, 0)",
    "timeSeconds": 145.2
   },
   "design": {
    "group": "đan dược",
    "role": "Kéo dài chuỗi kiếm pháp khi thiếu linh lực.",
    "identity": "Hồi ngay 12% linh lực tối đa (trần 18%); hai ngoại tu kế tiếp trong 3 hành động giảm 8% tiêu hao (trần 12%).",
    "tradeoff": "Sát thương bạo kích giảm 0,08 lần trong 3 hành động; không giảm xác suất bạo kích.",
    "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
   },
   "system2": {
    "branchId": "kiem",
    "group": "combat_tonic",
    "useCondition": {
     "path": "phap",
     "branch": "kiem"
    },
    "effects": [
     {
      "type": "restore_mp",
      "base": 0.12,
      "cap": 0.18,
      "qualityScaled": true
     },
     {
      "type": "manual_cost_reduction",
      "maxUses": 2,
      "base": 0.08,
      "cap": 0.12,
      "qualityScaled": true
     }
    ],
    "negativeEffects": [
     {
      "type": "crit_damage_multiplier_bonus",
      "value": -0.08,
      "qualityScaled": false
     }
    ],
    "durationOwnActions": 3,
    "durationSeconds": null,
    "qualityPotency": [
     1,
     1.1,
     1.22,
     1.36,
     1.5
    ],
    "design": {
     "role": "Kéo dài chuỗi kiếm pháp khi thiếu linh lực.",
     "identity": "Hồi ngay 12% linh lực tối đa (trần 18%); hai ngoại tu kế tiếp trong 3 hành động giảm 8% tiêu hao (trần 12%).",
     "tradeoff": "Sát thương bạo kích giảm 0,08 lần trong 3 hành động; không giảm xác suất bạo kích.",
     "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
    }
   },
   "effects": [
    {
     "type": "restore_mp",
     "base": 0.12,
     "cap": 0.18,
     "qualityScaled": true
    },
    {
     "type": "manual_cost_reduction",
     "maxUses": 2,
     "base": 0.08,
     "cap": 0.12,
     "qualityScaled": true
    }
   ],
   "negativeEffects": [
    {
     "type": "crit_damage_multiplier_bonus",
     "value": -0.08,
     "qualityScaled": false
    }
   ],
   "durationOwnActions": 3,
   "durationSeconds": null
  },
  {
   "id": "it_pill_dao_dan_01",
   "code": "PILL-DL-007",
   "name": "Ôn Mạch Đan",
   "kind": "PILL",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "number": 90,
   "sourceNumber": 90,
   "effect": "CHIEN_DAU",
   "category": "Đan dược",
   "branchId": "dan",
   "group": "combat_tonic",
   "useCondition": {
    "path": "phap",
    "branch": "dan"
   },
   "effectProfileId": "eff_pill_dao_dan_01",
   "stateId": "st_pill_dao_dan_01",
   "description": "Hồi 6% HP tối đa ở đầu mỗi hành động trong 3 hành động kế tiếp, trần gốc 9% mỗi nhịp theo phẩm và chịu trần hồi định kỳ chung.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "gradeId": "huyen",
   "originalName": "Ôn Mạch Đan",
   "lore": "Dược khí ấm len qua từng đoạn mạch, không nóng gấp như lửa bùng.",
   "desc": "Dược khí ấm len qua từng đoạn mạch, không nóng gấp như lửa bùng.",
   "useReq": {
    "realmMin": 2
   },
   "tags": [
    "chien-dau",
    "ha-gioi",
    "dan-thuong"
   ],
   "recipe": {
    "explicit": true,
    "herbs": {
     "HERB-021": 2,
     "HERB-103": 2
    },
    "alternativeHerbs": {
     "HERB-100": 3,
     "HERB-103": 2
    },
    "alternativeRule": "Đổi 2 vị chủ thành 3 vị thay thế; giữ phẩm/hiệu lực, không cộng thêm thưởng.",
    "batchYield": 3,
    "fee": "0.10 * F.price_ha(tier, 0)",
    "timeSeconds": 145.2
   },
   "design": {
    "group": "đan dược",
    "role": "Dưỡng thương dài nhịp với lượng hồi nhỏ.",
    "identity": "Hồi 6% HP tối đa ở đầu mỗi hành động trong 3 hành động kế tiếp, trần gốc 9% mỗi nhịp theo phẩm và chịu trần hồi định kỳ chung.",
    "tradeoff": "Ngoại tu công kích giảm 5% sát thương trong 3 hành động; hồi định kỳ không tạo khiên Dư Dược.",
    "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
   },
   "system2": {
    "branchId": "dan",
    "group": "combat_tonic",
    "useCondition": {
     "path": "phap",
     "branch": "dan"
    },
    "effects": [
     {
      "type": "periodic_heal_hp",
      "ticks": 3,
      "start": "next_own_action",
      "base": 0.06,
      "cap": 0.09,
      "qualityScaled": true
     }
    ],
    "negativeEffects": [
     {
      "type": "manual_damage_bonus",
      "value": -0.05,
      "qualityScaled": false
     }
    ],
    "durationOwnActions": 3,
    "durationSeconds": null,
    "qualityPotency": [
     1,
     1.1,
     1.22,
     1.36,
     1.5
    ],
    "design": {
     "role": "Dưỡng thương dài nhịp với lượng hồi nhỏ.",
     "identity": "Hồi 6% HP tối đa ở đầu mỗi hành động trong 3 hành động kế tiếp, trần gốc 9% mỗi nhịp theo phẩm và chịu trần hồi định kỳ chung.",
     "tradeoff": "Ngoại tu công kích giảm 5% sát thương trong 3 hành động; hồi định kỳ không tạo khiên Dư Dược.",
     "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
    }
   },
   "effects": [
    {
     "type": "periodic_heal_hp",
     "ticks": 3,
     "start": "next_own_action",
     "base": 0.06,
     "cap": 0.09,
     "qualityScaled": true
    }
   ],
   "negativeEffects": [
    {
     "type": "manual_damage_bonus",
     "value": -0.05,
     "qualityScaled": false
    }
   ],
   "durationOwnActions": 3,
   "durationSeconds": null
  },
  {
   "id": "it_pill_dao_dan_02",
   "code": "PILL-DL-008",
   "name": "Dư Sinh Đan",
   "kind": "PILL",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "number": 91,
   "sourceNumber": 91,
   "effect": "CHIEN_DAU",
   "category": "Đan dược",
   "branchId": "dan",
   "group": "combat_tonic",
   "useCondition": {
    "path": "phap",
    "branch": "dan"
   },
   "effectProfileId": "eff_pill_dao_dan_02",
   "stateId": "st_pill_dao_dan_02",
   "description": "Tạo khiên bằng 12% HP tối đa, trần gốc 18% theo phẩm, tồn tại 2 hành động.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "gradeId": "huyen",
   "originalName": "Dư Sinh Đan",
   "lore": "Phần sinh cơ chưa thành máu tụ lại như một lớp ngọc mỏng.",
   "desc": "Phần sinh cơ chưa thành máu tụ lại như một lớp ngọc mỏng.",
   "useReq": {
    "realmMin": 2
   },
   "tags": [
    "chien-dau",
    "ha-gioi",
    "dan-thuong"
   ],
   "recipe": {
    "explicit": true,
    "herbs": {
     "HERB-103": 2,
     "HERB-101": 2
    },
    "alternativeHerbs": {
     "HERB-106": 3,
     "HERB-101": 2
    },
    "alternativeRule": "Đổi 2 vị chủ thành 3 vị thay thế; giữ phẩm/hiệu lực, không cộng thêm thưởng.",
    "batchYield": 3,
    "fee": "0.10 * F.price_ha(tier, 0)",
    "timeSeconds": 145.2
   },
   "design": {
    "group": "đan dược",
    "role": "Dựng khiên trước một đòn nặng.",
    "identity": "Tạo khiên bằng 12% HP tối đa, trần gốc 18% theo phẩm, tồn tại 2 hành động.",
    "tradeoff": "Hiệu lực hồi HP nhận vào giảm 15% trong 3 hành động; khiên không kích hoạt Dư Dược.",
    "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
   },
   "system2": {
    "branchId": "dan",
    "group": "combat_tonic",
    "useCondition": {
     "path": "phap",
     "branch": "dan"
    },
    "effects": [
     {
      "type": "shield_hp",
      "durationOwnActions": 2,
      "base": 0.12,
      "cap": 0.18,
      "qualityScaled": true
     }
    ],
    "negativeEffects": [
     {
      "type": "received_healing_bonus",
      "value": -0.15,
      "qualityScaled": false
     }
    ],
    "durationOwnActions": 3,
    "durationSeconds": null,
    "qualityPotency": [
     1,
     1.1,
     1.22,
     1.36,
     1.5
    ],
    "design": {
     "role": "Dựng khiên trước một đòn nặng.",
     "identity": "Tạo khiên bằng 12% HP tối đa, trần gốc 18% theo phẩm, tồn tại 2 hành động.",
     "tradeoff": "Hiệu lực hồi HP nhận vào giảm 15% trong 3 hành động; khiên không kích hoạt Dư Dược.",
     "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
    }
   },
   "effects": [
    {
     "type": "shield_hp",
     "durationOwnActions": 2,
     "base": 0.12,
     "cap": 0.18,
     "qualityScaled": true
    }
   ],
   "negativeEffects": [
    {
     "type": "received_healing_bonus",
     "value": -0.15,
     "qualityScaled": false
    }
   ],
   "durationOwnActions": 3,
   "durationSeconds": null
  },
  {
   "id": "it_pill_dao_dan_03",
   "code": "PILL-DL-009",
   "name": "Định Hỏa Đan",
   "kind": "PILL",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "number": 92,
   "sourceNumber": 92,
   "effect": "CUNG_CO",
   "category": "Đan dược",
   "branchId": "dan",
   "group": "alchemy_preparation",
   "useCondition": {
    "path": "phap",
    "branch": "dan"
   },
   "effectProfileId": "eff_pill_dao_dan_03",
   "stateId": "st_pill_dao_dan_03",
   "description": "Ba mẻ xếp hàng kế tiếp nhận +4 điểm phần trăm xác suất thành đan, trần +6 điểm theo phẩm; hết hiệu lực sau 1 giờ hoặc đủ 3 mẻ.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "gradeId": "huyen",
   "originalName": "Định Hỏa Đan",
   "lore": "Một tia hỏa khí được khóa giữa hai tầng dược lạnh.",
   "desc": "Một tia hỏa khí được khóa giữa hai tầng dược lạnh.",
   "useReq": {
    "realmMin": 2
   },
   "tags": [
    "cung-co",
    "ha-gioi",
    "dan-thuong"
   ],
   "recipe": {
    "explicit": true,
    "herbs": {
     "HERB-099": 2,
     "HERB-023": 2
    },
    "alternativeHerbs": {
     "HERB-107": 3,
     "HERB-023": 2
    },
    "alternativeRule": "Đổi 2 vị chủ thành 3 vị thay thế; giữ phẩm/hiệu lực, không cộng thêm thưởng.",
    "batchYield": 3,
    "fee": "0.10 * F.price_ha(tier, 0)",
    "timeSeconds": 145.2
   },
   "design": {
    "group": "đan dược",
    "role": "Chuẩn bị ba mẻ đan với xác suất ổn định hơn.",
    "identity": "Ba mẻ xếp hàng kế tiếp nhận +4 điểm phần trăm xác suất thành đan, trần +6 điểm theo phẩm; hết hiệu lực sau 1 giờ hoặc đủ 3 mẻ.",
    "tradeoff": "Phí linh thạch của mỗi mẻ được hỗ trợ tăng 25%; không tăng số viên, không hoàn nguyên liệu khi thất bại.",
    "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
   },
   "system2": {
    "branchId": "dan",
    "group": "alchemy_preparation",
    "useCondition": {
     "path": "phap",
     "branch": "dan"
    },
    "effects": [
     {
      "type": "craft_success_bonus",
      "maxJobs": 3,
      "durationSeconds": 3600,
      "base": 0.04,
      "cap": 0.06,
      "qualityScaled": true
     }
    ],
    "negativeEffects": [
     {
      "type": "supported_batch_fee_markup",
      "value": 0.25,
      "qualityScaled": false,
      "maxJobs": 3
     }
    ],
    "durationOwnActions": null,
    "durationSeconds": 3600,
    "qualityPotency": [
     1,
     1.1,
     1.22,
     1.36,
     1.5
    ],
    "design": {
     "role": "Chuẩn bị ba mẻ đan với xác suất ổn định hơn.",
     "identity": "Ba mẻ xếp hàng kế tiếp nhận +4 điểm phần trăm xác suất thành đan, trần +6 điểm theo phẩm; hết hiệu lực sau 1 giờ hoặc đủ 3 mẻ.",
     "tradeoff": "Phí linh thạch của mỗi mẻ được hỗ trợ tăng 25%; không tăng số viên, không hoàn nguyên liệu khi thất bại.",
     "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
    }
   },
   "effects": [
    {
     "type": "craft_success_bonus",
     "maxJobs": 3,
     "durationSeconds": 3600,
     "base": 0.04,
     "cap": 0.06,
     "qualityScaled": true
    }
   ],
   "negativeEffects": [
    {
     "type": "supported_batch_fee_markup",
     "value": 0.25,
     "qualityScaled": false,
     "maxJobs": 3
    }
   ],
   "durationOwnActions": null,
   "durationSeconds": 3600
  },
  {
   "id": "it_pill_dao_cam_tu_01",
   "code": "PILL-DL-010",
   "name": "Điều Huyền Đan",
   "kind": "PILL",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "number": 93,
   "sourceNumber": 93,
   "effect": "CHIEN_DAU",
   "category": "Đan dược",
   "branchId": "cam_tu",
   "group": "combat_tonic",
   "useCondition": {
    "path": "phap",
    "branch": "cam_tu"
   },
   "effectProfileId": "eff_pill_dao_cam_tu_01",
   "stateId": "st_pill_dao_cam_tu_01",
   "description": "Né tránh +5 điểm phần trăm trong 3 hành động, trần +7,5 điểm theo phẩm.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "gradeId": "huyen",
   "originalName": "Điều Huyền Đan",
   "lore": "Viên đan rung rất nhẹ khi đặt gần dây đàn đang ngân.",
   "desc": "Viên đan rung rất nhẹ khi đặt gần dây đàn đang ngân.",
   "useReq": {
    "realmMin": 2
   },
   "tags": [
    "chien-dau",
    "ha-gioi",
    "dan-thuong"
   ],
   "recipe": {
    "explicit": true,
    "herbs": {
     "HERB-104": 2,
     "HERB-102": 2
    },
    "alternativeHerbs": {
     "HERB-107": 3,
     "HERB-102": 2
    },
    "alternativeRule": "Đổi 2 vị chủ thành 3 vị thay thế; giữ phẩm/hiệu lực, không cộng thêm thưởng.",
    "batchYield": 3,
    "fee": "0.10 * F.price_ha(tier, 0)",
    "timeSeconds": 145.2
   },
   "design": {
    "group": "đan dược",
    "role": "Điều nhịp né tránh trước trận khó.",
    "identity": "Né tránh +5 điểm phần trăm trong 3 hành động, trần +7,5 điểm theo phẩm.",
    "tradeoff": "Sát thương chính giảm 6% trong 3 hành động.",
    "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
   },
   "system2": {
    "branchId": "cam_tu",
    "group": "combat_tonic",
    "useCondition": {
     "path": "phap",
     "branch": "cam_tu"
    },
    "effects": [
     {
      "type": "dodge_chance_bonus",
      "base": 0.05,
      "cap": 0.075,
      "qualityScaled": true
     }
    ],
    "negativeEffects": [
     {
      "type": "primary_damage_bonus",
      "value": -0.06,
      "qualityScaled": false
     }
    ],
    "durationOwnActions": 3,
    "durationSeconds": null,
    "qualityPotency": [
     1,
     1.1,
     1.22,
     1.36,
     1.5
    ],
    "design": {
     "role": "Điều nhịp né tránh trước trận khó.",
     "identity": "Né tránh +5 điểm phần trăm trong 3 hành động, trần +7,5 điểm theo phẩm.",
     "tradeoff": "Sát thương chính giảm 6% trong 3 hành động.",
     "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
    }
   },
   "effects": [
    {
     "type": "dodge_chance_bonus",
     "base": 0.05,
     "cap": 0.075,
     "qualityScaled": true
    }
   ],
   "negativeEffects": [
    {
     "type": "primary_damage_bonus",
     "value": -0.06,
     "qualityScaled": false
    }
   ],
   "durationOwnActions": 3,
   "durationSeconds": null
  },
  {
   "id": "it_pill_dao_cam_tu_02",
   "code": "PILL-DL-011",
   "name": "Dư Âm Đan",
   "kind": "PILL",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "number": 94,
   "sourceNumber": 94,
   "effect": "CHIEN_DAU",
   "category": "Đan dược",
   "branchId": "cam_tu",
   "group": "combat_tonic",
   "useCondition": {
    "path": "phap",
    "branch": "cam_tu"
   },
   "effectProfileId": "eff_pill_dao_cam_tu_02",
   "stateId": "st_pill_dao_cam_tu_02",
   "description": "Hồi 5% HP và 5% MP tối đa ở đầu mỗi hành động trong 3 hành động kế tiếp, trần gốc 7,5% mỗi loại mỗi nhịp theo phẩm.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "gradeId": "huyen",
   "originalName": "Dư Âm Đan",
   "lore": "Dược hương nhạt dần rồi trở lại, giống tiếng đàn qua hai vách núi.",
   "desc": "Dược hương nhạt dần rồi trở lại, giống tiếng đàn qua hai vách núi.",
   "useReq": {
    "realmMin": 2
   },
   "tags": [
    "chien-dau",
    "ha-gioi",
    "dan-thuong"
   ],
   "recipe": {
    "explicit": true,
    "herbs": {
     "HERB-100": 2,
     "HERB-022": 2
    },
    "alternativeHerbs": {
     "HERB-103": 3,
     "HERB-022": 2
    },
    "alternativeRule": "Đổi 2 vị chủ thành 3 vị thay thế; giữ phẩm/hiệu lực, không cộng thêm thưởng.",
    "batchYield": 3,
    "fee": "0.10 * F.price_ha(tier, 0)",
    "timeSeconds": 145.2
   },
   "design": {
    "group": "đan dược",
    "role": "Bù đồng thời hai tài nguyên cho lối đánh xen thủ.",
    "identity": "Hồi 5% HP và 5% MP tối đa ở đầu mỗi hành động trong 3 hành động kế tiếp, trần gốc 7,5% mỗi loại mỗi nhịp theo phẩm.",
    "tradeoff": "Ngoại tu tốn thêm 10% linh lực trong 3 hành động; các nhịp hồi không tạo cặp Hồi Âm.",
    "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
   },
   "system2": {
    "branchId": "cam_tu",
    "group": "combat_tonic",
    "useCondition": {
     "path": "phap",
     "branch": "cam_tu"
    },
    "effects": [
     {
      "type": "periodic_heal_hp",
      "ticks": 3,
      "start": "next_own_action",
      "base": 0.05,
      "cap": 0.075,
      "qualityScaled": true
     },
     {
      "type": "periodic_restore_mp",
      "ticks": 3,
      "start": "next_own_action",
      "base": 0.05,
      "cap": 0.075,
      "qualityScaled": true
     }
    ],
    "negativeEffects": [
     {
      "type": "manual_cost_increase",
      "value": 0.1,
      "qualityScaled": false
     }
    ],
    "durationOwnActions": 3,
    "durationSeconds": null,
    "qualityPotency": [
     1,
     1.1,
     1.22,
     1.36,
     1.5
    ],
    "design": {
     "role": "Bù đồng thời hai tài nguyên cho lối đánh xen thủ.",
     "identity": "Hồi 5% HP và 5% MP tối đa ở đầu mỗi hành động trong 3 hành động kế tiếp, trần gốc 7,5% mỗi loại mỗi nhịp theo phẩm.",
     "tradeoff": "Ngoại tu tốn thêm 10% linh lực trong 3 hành động; các nhịp hồi không tạo cặp Hồi Âm.",
     "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
    }
   },
   "effects": [
    {
     "type": "periodic_heal_hp",
     "ticks": 3,
     "start": "next_own_action",
     "base": 0.05,
     "cap": 0.075,
     "qualityScaled": true
    },
    {
     "type": "periodic_restore_mp",
     "ticks": 3,
     "start": "next_own_action",
     "base": 0.05,
     "cap": 0.075,
     "qualityScaled": true
    }
   ],
   "negativeEffects": [
    {
     "type": "manual_cost_increase",
     "value": 0.1,
     "qualityScaled": false
    }
   ],
   "durationOwnActions": 3,
   "durationSeconds": null
  },
  {
   "id": "it_pill_dao_cam_tu_03",
   "code": "PILL-DL-012",
   "name": "Tĩnh Huyền Đan",
   "kind": "PILL",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "number": 95,
   "sourceNumber": 95,
   "effect": "CHIEN_DAU",
   "category": "Đan dược",
   "branchId": "cam_tu",
   "group": "combat_tonic",
   "useCondition": {
    "path": "phap",
    "branch": "cam_tu"
   },
   "effectProfileId": "eff_pill_dao_cam_tu_03",
   "stateId": "st_pill_dao_cam_tu_03",
   "description": "Giảm 25% thời gian khống chế mới trong 3 hành động, trần 35% theo phẩm; không giải trạng thái đã có.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "gradeId": "huyen",
   "originalName": "Tĩnh Huyền Đan",
   "lore": "Đan sương lắng như mặt dây vừa thôi rung.",
   "desc": "Đan sương lắng như mặt dây vừa thôi rung.",
   "useReq": {
    "realmMin": 2
   },
   "tags": [
    "chien-dau",
    "ha-gioi",
    "dan-thuong"
   ],
   "recipe": {
    "explicit": true,
    "herbs": {
     "HERB-023": 2,
     "HERB-105": 2
    },
    "alternativeHerbs": {
     "HERB-022": 3,
     "HERB-105": 2
    },
    "alternativeRule": "Đổi 2 vị chủ thành 3 vị thay thế; giữ phẩm/hiệu lực, không cộng thêm thưởng.",
    "batchYield": 3,
    "fee": "0.10 * F.price_ha(tier, 0)",
    "timeSeconds": 145.2
   },
   "design": {
    "group": "đan dược",
    "role": "Phòng khống chế trong lúc đổi nhịp công-thủ.",
    "identity": "Giảm 25% thời gian khống chế mới trong 3 hành động, trần 35% theo phẩm; không giải trạng thái đã có.",
    "tradeoff": "Phòng thủ giảm 6% trong 3 hành động.",
    "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
   },
   "system2": {
    "branchId": "cam_tu",
    "group": "combat_tonic",
    "useCondition": {
     "path": "phap",
     "branch": "cam_tu"
    },
    "effects": [
     {
      "type": "new_control_duration_reduction",
      "base": 0.25,
      "cap": 0.35,
      "qualityScaled": true
     }
    ],
    "negativeEffects": [
     {
      "type": "defense_bonus",
      "value": -0.06,
      "qualityScaled": false
     }
    ],
    "durationOwnActions": 3,
    "durationSeconds": null,
    "qualityPotency": [
     1,
     1.1,
     1.22,
     1.36,
     1.5
    ],
    "design": {
     "role": "Phòng khống chế trong lúc đổi nhịp công-thủ.",
     "identity": "Giảm 25% thời gian khống chế mới trong 3 hành động, trần 35% theo phẩm; không giải trạng thái đã có.",
     "tradeoff": "Phòng thủ giảm 6% trong 3 hành động.",
     "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
    }
   },
   "effects": [
    {
     "type": "new_control_duration_reduction",
     "base": 0.25,
     "cap": 0.35,
     "qualityScaled": true
    }
   ],
   "negativeEffects": [
    {
     "type": "defense_bonus",
     "value": -0.06,
     "qualityScaled": false
    }
   ],
   "durationOwnActions": 3,
   "durationSeconds": null
  },
  {
   "id": "it_pill_dao_kim_than_01",
   "code": "PILL-DL-013",
   "name": "Thạch Tủy Đan",
   "kind": "PILL",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "number": 96,
   "sourceNumber": 96,
   "effect": "CHIEN_DAU",
   "category": "Đan dược",
   "branchId": "kim_than",
   "group": "combat_tonic",
   "useCondition": {
    "path": "the",
    "branch": "kim_than"
   },
   "effectProfileId": "eff_pill_dao_kim_than_01",
   "stateId": "st_pill_dao_kim_than_01",
   "description": "Giảm sát thương bổ sung 8% trong 3 hành động, trần riêng 12% theo phẩm và chịu trần nhóm mới 15%.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "gradeId": "huyen",
   "originalName": "Thạch Tủy Đan",
   "lore": "Tủy đan đặc mà không cứng, nuốt xuống như một ngụm suối trong đá.",
   "desc": "Tủy đan đặc mà không cứng, nuốt xuống như một ngụm suối trong đá.",
   "useReq": {
    "realmMin": 2
   },
   "tags": [
    "chien-dau",
    "ha-gioi",
    "dan-thuong"
   ],
   "recipe": {
    "explicit": true,
    "herbs": {
     "HERB-101": 2,
     "HERB-106": 2
    },
    "alternativeHerbs": {
     "HERB-021": 3,
     "HERB-106": 2
    },
    "alternativeRule": "Đổi 2 vị chủ thành 3 vị thay thế; giữ phẩm/hiệu lực, không cộng thêm thưởng.",
    "batchYield": 3,
    "fee": "0.10 * F.price_ha(tier, 0)",
    "timeSeconds": 145.2
   },
   "design": {
    "group": "đan dược",
    "role": "Chuẩn bị chịu đòn nặng.",
    "identity": "Giảm sát thương bổ sung 8% trong 3 hành động, trần riêng 12% theo phẩm và chịu trần nhóm mới 15%.",
    "tradeoff": "Sát thương chính giảm 8% trong 3 hành động.",
    "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
   },
   "system2": {
    "branchId": "kim_than",
    "group": "combat_tonic",
    "useCondition": {
     "path": "the",
     "branch": "kim_than"
    },
    "effects": [
     {
      "type": "extra_damage_reduction",
      "base": 0.08,
      "cap": 0.12,
      "qualityScaled": true
     }
    ],
    "negativeEffects": [
     {
      "type": "primary_damage_bonus",
      "value": -0.08,
      "qualityScaled": false
     }
    ],
    "durationOwnActions": 3,
    "durationSeconds": null,
    "qualityPotency": [
     1,
     1.1,
     1.22,
     1.36,
     1.5
    ],
    "design": {
     "role": "Chuẩn bị chịu đòn nặng.",
     "identity": "Giảm sát thương bổ sung 8% trong 3 hành động, trần riêng 12% theo phẩm và chịu trần nhóm mới 15%.",
     "tradeoff": "Sát thương chính giảm 8% trong 3 hành động.",
     "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
    }
   },
   "effects": [
    {
     "type": "extra_damage_reduction",
     "base": 0.08,
     "cap": 0.12,
     "qualityScaled": true
    }
   ],
   "negativeEffects": [
    {
     "type": "primary_damage_bonus",
     "value": -0.08,
     "qualityScaled": false
    }
   ],
   "durationOwnActions": 3,
   "durationSeconds": null
  },
  {
   "id": "it_pill_dao_kim_than_02",
   "code": "PILL-DL-014",
   "name": "Kiên Mạch Đan",
   "kind": "PILL",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "number": 97,
   "sourceNumber": 97,
   "effect": "CHIEN_DAU",
   "category": "Đan dược",
   "branchId": "kim_than",
   "group": "combat_tonic",
   "useCondition": {
    "path": "the",
    "branch": "kim_than"
   },
   "effectProfileId": "eff_pill_dao_kim_than_02",
   "stateId": "st_pill_dao_kim_than_02",
   "description": "Xác suất kháng choáng hoặc đóng băng +15 điểm phần trăm trong 3 hành động, trần +22,5 điểm theo phẩm.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "gradeId": "huyen",
   "originalName": "Kiên Mạch Đan",
   "lore": "Vân đan bám nhau như những thớ gân không chịu đứt.",
   "desc": "Vân đan bám nhau như những thớ gân không chịu đứt.",
   "useReq": {
    "realmMin": 2
   },
   "tags": [
    "chien-dau",
    "ha-gioi",
    "dan-thuong"
   ],
   "recipe": {
    "explicit": true,
    "herbs": {
     "HERB-023": 2,
     "HERB-101": 2
    },
    "alternativeHerbs": {
     "HERB-105": 3,
     "HERB-101": 2
    },
    "alternativeRule": "Đổi 2 vị chủ thành 3 vị thay thế; giữ phẩm/hiệu lực, không cộng thêm thưởng.",
    "batchYield": 3,
    "fee": "0.10 * F.price_ha(tier, 0)",
    "timeSeconds": 145.2
   },
   "design": {
    "group": "đan dược",
    "role": "Chống mất lượt bởi choáng/đóng băng.",
    "identity": "Xác suất kháng choáng hoặc đóng băng +15 điểm phần trăm trong 3 hành động, trần +22,5 điểm theo phẩm.",
    "tradeoff": "Ngoại tu tốn thêm 10% linh lực trong 3 hành động; không miễn nhiễm chảy máu.",
    "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
   },
   "system2": {
    "branchId": "kim_than",
    "group": "combat_tonic",
    "useCondition": {
     "path": "the",
     "branch": "kim_than"
    },
    "effects": [
     {
      "type": "control_resist_bonus",
      "statuses": [
       "freeze",
       "stun"
      ],
      "base": 0.15,
      "cap": 0.225,
      "qualityScaled": true
     }
    ],
    "negativeEffects": [
     {
      "type": "manual_cost_increase",
      "value": 0.1,
      "qualityScaled": false
     }
    ],
    "durationOwnActions": 3,
    "durationSeconds": null,
    "qualityPotency": [
     1,
     1.1,
     1.22,
     1.36,
     1.5
    ],
    "design": {
     "role": "Chống mất lượt bởi choáng/đóng băng.",
     "identity": "Xác suất kháng choáng hoặc đóng băng +15 điểm phần trăm trong 3 hành động, trần +22,5 điểm theo phẩm.",
     "tradeoff": "Ngoại tu tốn thêm 10% linh lực trong 3 hành động; không miễn nhiễm chảy máu.",
     "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
    }
   },
   "effects": [
    {
     "type": "control_resist_bonus",
     "statuses": [
      "freeze",
      "stun"
     ],
     "base": 0.15,
     "cap": 0.225,
     "qualityScaled": true
    }
   ],
   "negativeEffects": [
    {
     "type": "manual_cost_increase",
     "value": 0.1,
     "qualityScaled": false
    }
   ],
   "durationOwnActions": 3,
   "durationSeconds": null
  },
  {
   "id": "it_pill_dao_kim_than_03",
   "code": "PILL-DL-015",
   "name": "Hồi Nham Đan",
   "kind": "PILL",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "number": 98,
   "sourceNumber": 98,
   "effect": "CHIEN_DAU",
   "category": "Đan dược",
   "branchId": "kim_than",
   "group": "combat_tonic",
   "useCondition": {
    "path": "the",
    "branch": "kim_than"
   },
   "effectProfileId": "eff_pill_dao_kim_than_03",
   "stateId": "st_pill_dao_kim_than_03",
   "description": "Hồi 4% HP tối đa mỗi đầu hành động trong 3 hành động kế tiếp, trần gốc 6% theo phẩm. Nếu HP lúc uống không quá 40%, thêm khiên 6% HP (trần 9%) trong 2 hành động.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "gradeId": "huyen",
   "originalName": "Hồi Nham Đan",
   "lore": "Dược lực chậm rãi vá lại khe đá vừa bị chấn vỡ.",
   "desc": "Dược lực chậm rãi vá lại khe đá vừa bị chấn vỡ.",
   "useReq": {
    "realmMin": 2
   },
   "tags": [
    "chien-dau",
    "ha-gioi",
    "dan-thuong"
   ],
   "recipe": {
    "explicit": true,
    "herbs": {
     "HERB-021": 2,
     "HERB-107": 2
    },
    "alternativeHerbs": {
     "HERB-103": 3,
     "HERB-107": 2
    },
    "alternativeRule": "Đổi 2 vị chủ thành 3 vị thay thế; giữ phẩm/hiệu lực, không cộng thêm thưởng.",
    "batchYield": 3,
    "fee": "0.10 * F.price_ha(tier, 0)",
    "timeSeconds": 145.2
   },
   "design": {
    "group": "đan dược",
    "role": "Dưỡng thương khi cần giữ thế thủ.",
    "identity": "Hồi 4% HP tối đa mỗi đầu hành động trong 3 hành động kế tiếp, trần gốc 6% theo phẩm. Nếu HP lúc uống không quá 40%, thêm khiên 6% HP (trần 9%) trong 2 hành động.",
    "tradeoff": "Sát thương chính giảm 8% trong 3 hành động; điều kiện khiên chỉ xét một lần lúc uống.",
    "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
   },
   "system2": {
    "branchId": "kim_than",
    "group": "combat_tonic",
    "useCondition": {
     "path": "the",
     "branch": "kim_than"
    },
    "effects": [
     {
      "type": "periodic_heal_hp",
      "ticks": 3,
      "start": "next_own_action",
      "base": 0.04,
      "cap": 0.06,
      "qualityScaled": true
     },
     {
      "type": "shield_hp",
      "durationOwnActions": 2,
      "requireHpAtMost": 0.4,
      "base": 0.06,
      "cap": 0.09,
      "qualityScaled": true
     }
    ],
    "negativeEffects": [
     {
      "type": "primary_damage_bonus",
      "value": -0.08,
      "qualityScaled": false
     }
    ],
    "durationOwnActions": 3,
    "durationSeconds": null,
    "qualityPotency": [
     1,
     1.1,
     1.22,
     1.36,
     1.5
    ],
    "design": {
     "role": "Dưỡng thương khi cần giữ thế thủ.",
     "identity": "Hồi 4% HP tối đa mỗi đầu hành động trong 3 hành động kế tiếp, trần gốc 6% theo phẩm. Nếu HP lúc uống không quá 40%, thêm khiên 6% HP (trần 9%) trong 2 hành động.",
     "tradeoff": "Sát thương chính giảm 8% trong 3 hành động; điều kiện khiên chỉ xét một lần lúc uống.",
     "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
    }
   },
   "effects": [
    {
     "type": "periodic_heal_hp",
     "ticks": 3,
     "start": "next_own_action",
     "base": 0.04,
     "cap": 0.06,
     "qualityScaled": true
    },
    {
     "type": "shield_hp",
     "durationOwnActions": 2,
     "requireHpAtMost": 0.4,
     "base": 0.06,
     "cap": 0.09,
     "qualityScaled": true
    }
   ],
   "negativeEffects": [
    {
     "type": "primary_damage_bonus",
     "value": -0.08,
     "qualityScaled": false
    }
   ],
   "durationOwnActions": 3,
   "durationSeconds": null
  },
  {
   "id": "it_pill_dao_ba_the_01",
   "code": "PILL-DL-016",
   "name": "Phá Chướng Đan",
   "kind": "PILL",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "number": 99,
   "sourceNumber": 99,
   "effect": "CHIEN_DAU",
   "category": "Đan dược",
   "branchId": "ba_the",
   "group": "combat_tonic",
   "useCondition": {
    "path": "the",
    "branch": "ba_the"
   },
   "effectProfileId": "eff_pill_dao_ba_the_01",
   "stateId": "st_pill_dao_ba_the_01",
   "description": "Xuyên phòng thủ +6 điểm phần trăm trong 3 hành động, trần +8 điểm theo phẩm.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "gradeId": "huyen",
   "originalName": "Phá Chướng Đan",
   "lore": "Đan khí hăng nơi đầu lưỡi, dồn thẳng vào một quyền phá chướng.",
   "desc": "Đan khí hăng nơi đầu lưỡi, dồn thẳng vào một quyền phá chướng.",
   "useReq": {
    "realmMin": 2
   },
   "tags": [
    "chien-dau",
    "ha-gioi",
    "dan-thuong"
   ],
   "recipe": {
    "explicit": true,
    "herbs": {
     "HERB-106": 2,
     "HERB-099": 2
    },
    "alternativeHerbs": {
     "HERB-101": 3,
     "HERB-099": 2
    },
    "alternativeRule": "Đổi 2 vị chủ thành 3 vị thay thế; giữ phẩm/hiệu lực, không cộng thêm thưởng.",
    "batchYield": 3,
    "fee": "0.10 * F.price_ha(tier, 0)",
    "timeSeconds": 145.2
   },
   "design": {
    "group": "đan dược",
    "role": "Đánh vào mục tiêu giáp dày.",
    "identity": "Xuyên phòng thủ +6 điểm phần trăm trong 3 hành động, trần +8 điểm theo phẩm.",
    "tradeoff": "Phòng thủ bản thân giảm 10% trong 3 hành động.",
    "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
   },
   "system2": {
    "branchId": "ba_the",
    "group": "combat_tonic",
    "useCondition": {
     "path": "the",
     "branch": "ba_the"
    },
    "effects": [
     {
      "type": "penetration_bonus",
      "base": 0.06,
      "cap": 0.08,
      "qualityScaled": true
     }
    ],
    "negativeEffects": [
     {
      "type": "defense_bonus",
      "value": -0.1,
      "qualityScaled": false
     }
    ],
    "durationOwnActions": 3,
    "durationSeconds": null,
    "qualityPotency": [
     1,
     1.1,
     1.22,
     1.36,
     1.5
    ],
    "design": {
     "role": "Đánh vào mục tiêu giáp dày.",
     "identity": "Xuyên phòng thủ +6 điểm phần trăm trong 3 hành động, trần +8 điểm theo phẩm.",
     "tradeoff": "Phòng thủ bản thân giảm 10% trong 3 hành động.",
     "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
    }
   },
   "effects": [
    {
     "type": "penetration_bonus",
     "base": 0.06,
     "cap": 0.08,
     "qualityScaled": true
    }
   ],
   "negativeEffects": [
    {
     "type": "defense_bonus",
     "value": -0.1,
     "qualityScaled": false
    }
   ],
   "durationOwnActions": 3,
   "durationSeconds": null
  },
  {
   "id": "it_pill_dao_ba_the_02",
   "code": "PILL-DL-017",
   "name": "Trọng Kình Đan",
   "kind": "PILL",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "number": 100,
   "sourceNumber": 100,
   "effect": "CHIEN_DAU",
   "category": "Đan dược",
   "branchId": "ba_the",
   "group": "combat_tonic",
   "useCondition": {
    "path": "the",
    "branch": "ba_the"
   },
   "effectProfileId": "eff_pill_dao_ba_the_02",
   "stateId": "st_pill_dao_ba_the_02",
   "description": "Ngoại tu công kích kế tiếp trong 3 hành động tăng 20% sát thương chính, trần 30% theo phẩm.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "gradeId": "huyen",
   "originalName": "Trọng Kình Đan",
   "lore": "Dược lực chìm xuống vai và khuỷu, nặng mà không tản.",
   "desc": "Dược lực chìm xuống vai và khuỷu, nặng mà không tản.",
   "useReq": {
    "realmMin": 2
   },
   "tags": [
    "chien-dau",
    "ha-gioi",
    "dan-thuong"
   ],
   "recipe": {
    "explicit": true,
    "herbs": {
     "HERB-101": 2,
     "HERB-024": 2
    },
    "alternativeHerbs": {
     "HERB-099": 3,
     "HERB-024": 2
    },
    "alternativeRule": "Đổi 2 vị chủ thành 3 vị thay thế; giữ phẩm/hiệu lực, không cộng thêm thưởng.",
    "batchYield": 3,
    "fee": "0.10 * F.price_ha(tier, 0)",
    "timeSeconds": 145.2
   },
   "design": {
    "group": "đan dược",
    "role": "Dồn một ngoại tu vào cửa sổ Phá Nhạc.",
    "identity": "Ngoại tu công kích kế tiếp trong 3 hành động tăng 20% sát thương chính, trần 30% theo phẩm.",
    "tradeoff": "Phòng thủ giảm 8% trong 3 hành động; dùng giữa chuỗi làm đứt Phá Nhạc như mọi hành động vật phẩm.",
    "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
   },
   "system2": {
    "branchId": "ba_the",
    "group": "combat_tonic",
    "useCondition": {
     "path": "the",
     "branch": "ba_the"
    },
    "effects": [
     {
      "type": "next_attack_manual_damage",
      "maxUses": 1,
      "base": 0.2,
      "cap": 0.3,
      "qualityScaled": true
     }
    ],
    "negativeEffects": [
     {
      "type": "defense_bonus",
      "value": -0.08,
      "qualityScaled": false
     }
    ],
    "durationOwnActions": 3,
    "durationSeconds": null,
    "qualityPotency": [
     1,
     1.1,
     1.22,
     1.36,
     1.5
    ],
    "design": {
     "role": "Dồn một ngoại tu vào cửa sổ Phá Nhạc.",
     "identity": "Ngoại tu công kích kế tiếp trong 3 hành động tăng 20% sát thương chính, trần 30% theo phẩm.",
     "tradeoff": "Phòng thủ giảm 8% trong 3 hành động; dùng giữa chuỗi làm đứt Phá Nhạc như mọi hành động vật phẩm.",
     "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
    }
   },
   "effects": [
    {
     "type": "next_attack_manual_damage",
     "maxUses": 1,
     "base": 0.2,
     "cap": 0.3,
     "qualityScaled": true
    }
   ],
   "negativeEffects": [
    {
     "type": "defense_bonus",
     "value": -0.08,
     "qualityScaled": false
    }
   ],
   "durationOwnActions": 3,
   "durationSeconds": null
  },
  {
   "id": "it_pill_dao_ba_the_03",
   "code": "PILL-DL-018",
   "name": "Hộ Cốt Đan",
   "kind": "PILL",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "number": 101,
   "sourceNumber": 101,
   "effect": "CHIEN_DAU",
   "category": "Đan dược",
   "branchId": "ba_the",
   "group": "combat_tonic",
   "useCondition": {
    "path": "the",
    "branch": "ba_the"
   },
   "effectProfileId": "eff_pill_dao_ba_the_03",
   "stateId": "st_pill_dao_ba_the_03",
   "description": "Tạo khiên 10% HP tối đa, trần gốc 15% theo phẩm, trong 2 hành động.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "gradeId": "huyen",
   "originalName": "Hộ Cốt Đan",
   "lore": "Hương sâm đi sâu vào cốt tủy, giữ khớp xương qua lần va đập tới.",
   "desc": "Hương sâm đi sâu vào cốt tủy, giữ khớp xương qua lần va đập tới.",
   "useReq": {
    "realmMin": 2
   },
   "tags": [
    "chien-dau",
    "ha-gioi",
    "dan-thuong"
   ],
   "recipe": {
    "explicit": true,
    "herbs": {
     "HERB-021": 2,
     "HERB-101": 2
    },
    "alternativeHerbs": {
     "HERB-107": 3,
     "HERB-101": 2
    },
    "alternativeRule": "Đổi 2 vị chủ thành 3 vị thay thế; giữ phẩm/hiệu lực, không cộng thêm thưởng.",
    "batchYield": 3,
    "fee": "0.10 * F.price_ha(tier, 0)",
    "timeSeconds": 145.2
   },
   "design": {
    "group": "đan dược",
    "role": "Đổi một phần bạo kích lấy lớp khiên ngắn.",
    "identity": "Tạo khiên 10% HP tối đa, trần gốc 15% theo phẩm, trong 2 hành động.",
    "tradeoff": "Bạo kích giảm 4 điểm phần trăm trong 2 hành động, kể cả khi khiên vỡ sớm.",
    "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
   },
   "system2": {
    "branchId": "ba_the",
    "group": "combat_tonic",
    "useCondition": {
     "path": "the",
     "branch": "ba_the"
    },
    "effects": [
     {
      "type": "shield_hp",
      "durationOwnActions": 2,
      "base": 0.1,
      "cap": 0.15,
      "qualityScaled": true
     }
    ],
    "negativeEffects": [
     {
      "type": "crit_chance_bonus",
      "value": -0.04,
      "qualityScaled": false,
      "durationOwnActions": 2
     }
    ],
    "durationOwnActions": 3,
    "durationSeconds": null,
    "qualityPotency": [
     1,
     1.1,
     1.22,
     1.36,
     1.5
    ],
    "design": {
     "role": "Đổi một phần bạo kích lấy lớp khiên ngắn.",
     "identity": "Tạo khiên 10% HP tối đa, trần gốc 15% theo phẩm, trong 2 hành động.",
     "tradeoff": "Bạo kích giảm 4 điểm phần trăm trong 2 hành động, kể cả khi khiên vỡ sớm.",
     "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
    }
   },
   "effects": [
    {
     "type": "shield_hp",
     "durationOwnActions": 2,
     "base": 0.1,
     "cap": 0.15,
     "qualityScaled": true
    }
   ],
   "negativeEffects": [
    {
     "type": "crit_chance_bonus",
     "value": -0.04,
     "qualityScaled": false,
     "durationOwnActions": 2
    }
   ],
   "durationOwnActions": 3,
   "durationSeconds": null
  },
  {
   "id": "it_pill_dao_huyen_anh_01",
   "code": "PILL-DL-019",
   "name": "Tật Ảnh Đan",
   "kind": "PILL",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "number": 102,
   "sourceNumber": 102,
   "effect": "CHIEN_DAU",
   "category": "Đan dược",
   "branchId": "huyen_anh",
   "group": "combat_tonic",
   "useCondition": {
    "path": "the",
    "branch": "huyen_anh"
   },
   "effectProfileId": "eff_pill_dao_huyen_anh_01",
   "stateId": "st_pill_dao_huyen_anh_01",
   "description": "Né tránh +6 điểm phần trăm trong 3 hành động, trần +9 điểm theo phẩm.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "gradeId": "huyen",
   "originalName": "Tật Ảnh Đan",
   "lore": "Dược hương thoảng qua trước khi người dùng kịp thở ra.",
   "desc": "Dược hương thoảng qua trước khi người dùng kịp thở ra.",
   "useReq": {
    "realmMin": 2
   },
   "tags": [
    "chien-dau",
    "ha-gioi",
    "dan-thuong"
   ],
   "recipe": {
    "explicit": true,
    "herbs": {
     "HERB-104": 2,
     "HERB-107": 2
    },
    "alternativeHerbs": {
     "HERB-102": 3,
     "HERB-107": 2
    },
    "alternativeRule": "Đổi 2 vị chủ thành 3 vị thay thế; giữ phẩm/hiệu lực, không cộng thêm thưởng.",
    "batchYield": 3,
    "fee": "0.10 * F.price_ha(tier, 0)",
    "timeSeconds": 145.2
   },
   "design": {
    "group": "đan dược",
    "role": "Tăng cơ hội mở Ảnh Dư.",
    "identity": "Né tránh +6 điểm phần trăm trong 3 hành động, trần +9 điểm theo phẩm.",
    "tradeoff": "Hiệu lực hồi HP nhận vào giảm 10% trong 3 hành động; không vượt trần né 60%.",
    "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
   },
   "system2": {
    "branchId": "huyen_anh",
    "group": "combat_tonic",
    "useCondition": {
     "path": "the",
     "branch": "huyen_anh"
    },
    "effects": [
     {
      "type": "dodge_chance_bonus",
      "base": 0.06,
      "cap": 0.09,
      "qualityScaled": true
     }
    ],
    "negativeEffects": [
     {
      "type": "received_healing_bonus",
      "value": -0.1,
      "qualityScaled": false
     }
    ],
    "durationOwnActions": 3,
    "durationSeconds": null,
    "qualityPotency": [
     1,
     1.1,
     1.22,
     1.36,
     1.5
    ],
    "design": {
     "role": "Tăng cơ hội mở Ảnh Dư.",
     "identity": "Né tránh +6 điểm phần trăm trong 3 hành động, trần +9 điểm theo phẩm.",
     "tradeoff": "Hiệu lực hồi HP nhận vào giảm 10% trong 3 hành động; không vượt trần né 60%.",
     "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
    }
   },
   "effects": [
    {
     "type": "dodge_chance_bonus",
     "base": 0.06,
     "cap": 0.09,
     "qualityScaled": true
    }
   ],
   "negativeEffects": [
    {
     "type": "received_healing_bonus",
     "value": -0.1,
     "qualityScaled": false
    }
   ],
   "durationOwnActions": 3,
   "durationSeconds": null
  },
  {
   "id": "it_pill_dao_huyen_anh_02",
   "code": "PILL-DL-020",
   "name": "Lưu Ảnh Đan",
   "kind": "PILL",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "number": 103,
   "sourceNumber": 103,
   "effect": "CHIEN_DAU",
   "category": "Đan dược",
   "branchId": "huyen_anh",
   "group": "combat_tonic",
   "useCondition": {
    "path": "the",
    "branch": "huyen_anh"
   },
   "effectProfileId": "eff_pill_dao_huyen_anh_02",
   "stateId": "st_pill_dao_huyen_anh_02",
   "description": "Công kích chính kế tiếp trong 3 hành động được một ảnh thân hệ số 0,45 × D0, trần 0,65 theo phẩm. Thay lần gieo liên kích tự nhiên; nếu có Ảnh Dư chỉ dùng hệ số bảo đảm lớn nhất và tiêu cả hai quyền.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "gradeId": "huyen",
   "originalName": "Lưu Ảnh Đan",
   "lore": "Một lớp vỏ đan mỏng vẫn lưu hình sau khi lõi đã tan.",
   "desc": "Một lớp vỏ đan mỏng vẫn lưu hình sau khi lõi đã tan.",
   "useReq": {
    "realmMin": 2
   },
   "tags": [
    "chien-dau",
    "ha-gioi",
    "dan-thuong"
   ],
   "recipe": {
    "explicit": true,
    "herbs": {
     "HERB-102": 2,
     "HERB-024": 2
    },
    "alternativeHerbs": {
     "HERB-107": 3,
     "HERB-024": 2
    },
    "alternativeRule": "Đổi 2 vị chủ thành 3 vị thay thế; giữ phẩm/hiệu lực, không cộng thêm thưởng.",
    "batchYield": 3,
    "fee": "0.10 * F.price_ha(tier, 0)",
    "timeSeconds": 145.2
   },
   "design": {
    "group": "đan dược",
    "role": "Bảo đảm một ảnh thân thay vì chờ ngẫu nhiên.",
    "identity": "Công kích chính kế tiếp trong 3 hành động được một ảnh thân hệ số 0,45 × D0, trần 0,65 theo phẩm. Thay lần gieo liên kích tự nhiên; nếu có Ảnh Dư chỉ dùng hệ số bảo đảm lớn nhất và tiêu cả hai quyền.",
    "tradeoff": "Sát thương trực tiếp nhận vào tăng 8% trong 2 hành động; tiêu quyền ảnh thân khi ra chiêu, trượt không hoàn lại.",
    "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
   },
   "system2": {
    "branchId": "huyen_anh",
    "group": "combat_tonic",
    "useCondition": {
     "path": "the",
     "branch": "huyen_anh"
    },
    "effects": [
     {
      "type": "guaranteed_followup",
      "maxUses": 1,
      "replacesNaturalCombo": true,
      "base": 0.45,
      "cap": 0.65,
      "qualityScaled": true
     }
    ],
    "negativeEffects": [
     {
      "type": "direct_damage_taken_bonus",
      "value": 0.08,
      "qualityScaled": false,
      "durationOwnActions": 2
     }
    ],
    "durationOwnActions": 3,
    "durationSeconds": null,
    "qualityPotency": [
     1,
     1.1,
     1.22,
     1.36,
     1.5
    ],
    "design": {
     "role": "Bảo đảm một ảnh thân thay vì chờ ngẫu nhiên.",
     "identity": "Công kích chính kế tiếp trong 3 hành động được một ảnh thân hệ số 0,45 × D0, trần 0,65 theo phẩm. Thay lần gieo liên kích tự nhiên; nếu có Ảnh Dư chỉ dùng hệ số bảo đảm lớn nhất và tiêu cả hai quyền.",
     "tradeoff": "Sát thương trực tiếp nhận vào tăng 8% trong 2 hành động; tiêu quyền ảnh thân khi ra chiêu, trượt không hoàn lại.",
     "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
    }
   },
   "effects": [
    {
     "type": "guaranteed_followup",
     "maxUses": 1,
     "replacesNaturalCombo": true,
     "base": 0.45,
     "cap": 0.65,
     "qualityScaled": true
    }
   ],
   "negativeEffects": [
    {
     "type": "direct_damage_taken_bonus",
     "value": 0.08,
     "qualityScaled": false,
     "durationOwnActions": 2
    }
   ],
   "durationOwnActions": 3,
   "durationSeconds": null
  },
  {
   "id": "it_pill_dao_huyen_anh_03",
   "code": "PILL-DL-021",
   "name": "Tịnh Ảnh Đan",
   "kind": "PILL",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "number": 104,
   "sourceNumber": 104,
   "effect": "CHIEN_DAU",
   "category": "Đan dược",
   "branchId": "huyen_anh",
   "group": "combat_tonic",
   "useCondition": {
    "path": "the",
    "branch": "huyen_anh"
   },
   "effectProfileId": "eff_pill_dao_huyen_anh_03",
   "stateId": "st_pill_dao_huyen_anh_03",
   "description": "Giải chảy máu hiện có; giảm 25% sát thương định kỳ nhận trong 3 hành động, trần 35% theo phẩm.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "gradeId": "huyen",
   "originalName": "Tịnh Ảnh Đan",
   "lore": "Đan dịch lạnh cuốn lớp huyết khí rối khỏi bóng thân.",
   "desc": "Đan dịch lạnh cuốn lớp huyết khí rối khỏi bóng thân.",
   "useReq": {
    "realmMin": 2
   },
   "tags": [
    "chien-dau",
    "ha-gioi",
    "dan-thuong"
   ],
   "recipe": {
    "explicit": true,
    "herbs": {
     "HERB-023": 2,
     "HERB-100": 2
    },
    "alternativeHerbs": {
     "HERB-105": 3,
     "HERB-100": 2
    },
    "alternativeRule": "Đổi 2 vị chủ thành 3 vị thay thế; giữ phẩm/hiệu lực, không cộng thêm thưởng.",
    "batchYield": 3,
    "fee": "0.10 * F.price_ha(tier, 0)",
    "timeSeconds": 145.2
   },
   "design": {
    "group": "đan dược",
    "role": "Ứng phó chảy máu và sát thương định kỳ.",
    "identity": "Giải chảy máu hiện có; giảm 25% sát thương định kỳ nhận trong 3 hành động, trần 35% theo phẩm.",
    "tradeoff": "Sát thương chính giảm 5% trong 3 hành động; không tạo miễn nhiễm hoặc tự giải mỗi nhịp.",
    "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
   },
   "system2": {
    "branchId": "huyen_anh",
    "group": "combat_tonic",
    "useCondition": {
     "path": "the",
     "branch": "huyen_anh"
    },
    "effects": [
     {
      "type": "cleanse_status",
      "status": "bleed"
     },
     {
      "type": "dot_damage_reduction",
      "base": 0.25,
      "cap": 0.35,
      "qualityScaled": true
     }
    ],
    "negativeEffects": [
     {
      "type": "primary_damage_bonus",
      "value": -0.05,
      "qualityScaled": false
     }
    ],
    "durationOwnActions": 3,
    "durationSeconds": null,
    "qualityPotency": [
     1,
     1.1,
     1.22,
     1.36,
     1.5
    ],
    "design": {
     "role": "Ứng phó chảy máu và sát thương định kỳ.",
     "identity": "Giải chảy máu hiện có; giảm 25% sát thương định kỳ nhận trong 3 hành động, trần 35% theo phẩm.",
     "tradeoff": "Sát thương chính giảm 5% trong 3 hành động; không tạo miễn nhiễm hoặc tự giải mỗi nhịp.",
     "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
    }
   },
   "effects": [
    {
     "type": "cleanse_status",
     "status": "bleed"
    },
    {
     "type": "dot_damage_reduction",
     "base": 0.25,
     "cap": 0.35,
     "qualityScaled": true
    }
   ],
   "negativeEffects": [
    {
     "type": "primary_damage_bonus",
     "value": -0.05,
     "qualityScaled": false
    }
   ],
   "durationOwnActions": 3,
   "durationSeconds": null
  },
  {
   "id": "it_pill_dao_cuong_bao_chien_the_01",
   "code": "PILL-DL-022",
   "name": "Nhiên Huyết Đan",
   "kind": "PILL",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "number": 105,
   "sourceNumber": 105,
   "effect": "CHIEN_DAU",
   "category": "Đan dược",
   "branchId": "cuong_bao_chien_the",
   "group": "combat_tonic",
   "useCondition": {
    "path": "the",
    "branch": "cuong_bao_chien_the"
   },
   "effectProfileId": "eff_pill_dao_cuong_bao_chien_the_01",
   "stateId": "st_pill_dao_cuong_bao_chien_the_01",
   "description": "Tăng 14% sát thương chính trong 3 hành động, trần 21% theo phẩm.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "gradeId": "huyen",
   "originalName": "Nhiên Huyết Đan",
   "lore": "Một vệt đỏ bùng lên trong tâm đan rồi giữ lửa dưới lớp tro.",
   "desc": "Một vệt đỏ bùng lên trong tâm đan rồi giữ lửa dưới lớp tro.",
   "useReq": {
    "realmMin": 2
   },
   "tags": [
    "chien-dau",
    "ha-gioi",
    "dan-thuong"
   ],
   "recipe": {
    "explicit": true,
    "herbs": {
     "HERB-099": 2,
     "HERB-024": 2
    },
    "alternativeHerbs": {
     "HERB-106": 3,
     "HERB-024": 2
    },
    "alternativeRule": "Đổi 2 vị chủ thành 3 vị thay thế; giữ phẩm/hiệu lực, không cộng thêm thưởng.",
    "batchYield": 3,
    "fee": "0.10 * F.price_ha(tier, 0)",
    "timeSeconds": 145.2
   },
   "design": {
    "group": "đan dược",
    "role": "Đổi HP thật lấy một cửa sổ liều chiến.",
    "identity": "Tăng 14% sát thương chính trong 3 hành động, trần 21% theo phẩm.",
    "tradeoff": "Trả 6% HP tối đa lúc dùng trong trận, hoặc ngay trước hành động đầu nếu đã chuẩn bị. Khi thu phí phải còn hơn 35% HP và sau phí còn ít nhất 1 HP; không đủ điều kiện thì không có buff. Phí không phải sát thương, không kích hoạt proc nhận đòn/cứu mệnh; Tàng Nộ vẫn xét HP thật ở đầu hành động kế tiếp.",
    "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
   },
   "system2": {
    "branchId": "cuong_bao_chien_the",
    "group": "combat_tonic",
    "useCondition": {
     "path": "the",
     "branch": "cuong_bao_chien_the"
    },
    "effects": [
     {
      "type": "primary_damage_bonus",
      "base": 0.14,
      "cap": 0.21,
      "qualityScaled": true
     }
    ],
    "negativeEffects": [
     {
      "type": "hp_cost_pct",
      "value": 0.06,
      "qualityScaled": false,
      "requireHpAbove": 0.35,
      "requireRemainingHpAtLeast": 1,
      "costIsDamage": false,
      "chargeTiming": "on_use_in_combat_or_before_first_own_action_if_prepared"
     }
    ],
    "durationOwnActions": 3,
    "durationSeconds": null,
    "qualityPotency": [
     1,
     1.1,
     1.22,
     1.36,
     1.5
    ],
    "design": {
     "role": "Đổi HP thật lấy một cửa sổ liều chiến.",
     "identity": "Tăng 14% sát thương chính trong 3 hành động, trần 21% theo phẩm.",
     "tradeoff": "Trả 6% HP tối đa lúc dùng trong trận, hoặc ngay trước hành động đầu nếu đã chuẩn bị. Khi thu phí phải còn hơn 35% HP và sau phí còn ít nhất 1 HP; không đủ điều kiện thì không có buff. Phí không phải sát thương, không kích hoạt proc nhận đòn/cứu mệnh; Tàng Nộ vẫn xét HP thật ở đầu hành động kế tiếp.",
     "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
    }
   },
   "effects": [
    {
     "type": "primary_damage_bonus",
     "base": 0.14,
     "cap": 0.21,
     "qualityScaled": true
    }
   ],
   "negativeEffects": [
    {
     "type": "hp_cost_pct",
     "value": 0.06,
     "qualityScaled": false,
     "requireHpAbove": 0.35,
     "requireRemainingHpAtLeast": 1,
     "costIsDamage": false,
     "chargeTiming": "on_use_in_combat_or_before_first_own_action_if_prepared"
    }
   ],
   "durationOwnActions": 3,
   "durationSeconds": null
  },
  {
   "id": "it_pill_dao_cuong_bao_chien_the_02",
   "code": "PILL-DL-023",
   "name": "Dưỡng Chiến Đan",
   "kind": "PILL",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "number": 106,
   "sourceNumber": 106,
   "effect": "CHIEN_DAU",
   "category": "Đan dược",
   "branchId": "cuong_bao_chien_the",
   "group": "combat_tonic",
   "useCondition": {
    "path": "the",
    "branch": "cuong_bao_chien_the"
   },
   "effectProfileId": "eff_pill_dao_cuong_bao_chien_the_02",
   "stateId": "st_pill_dao_cuong_bao_chien_the_02",
   "description": "Hút máu +2 điểm phần trăm trong 3 hành động, trần +3 điểm theo phẩm.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "gradeId": "huyen",
   "originalName": "Dưỡng Chiến Đan",
   "lore": "Dược khí quấn quanh huyết mạch, đợi lúc chiến ý kéo nó chảy về.",
   "desc": "Dược khí quấn quanh huyết mạch, đợi lúc chiến ý kéo nó chảy về.",
   "useReq": {
    "realmMin": 2
   },
   "tags": [
    "chien-dau",
    "ha-gioi",
    "dan-thuong"
   ],
   "recipe": {
    "explicit": true,
    "herbs": {
     "HERB-021": 2,
     "HERB-099": 2
    },
    "alternativeHerbs": {
     "HERB-103": 3,
     "HERB-099": 2
    },
    "alternativeRule": "Đổi 2 vị chủ thành 3 vị thay thế; giữ phẩm/hiệu lực, không cộng thêm thưởng.",
    "batchYield": 3,
    "fee": "0.10 * F.price_ha(tier, 0)",
    "timeSeconds": 145.2
   },
   "design": {
    "group": "đan dược",
    "role": "Bám trận bằng hút máu hữu hạn.",
    "identity": "Hút máu +2 điểm phần trăm trong 3 hành động, trần +3 điểm theo phẩm.",
    "tradeoff": "Phòng thủ giảm 8% trong 3 hành động; tổng hồi hút máu vẫn tối đa 2% HP tối đa mỗi hành động, sau mọi tăng hồi phục.",
    "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
   },
   "system2": {
    "branchId": "cuong_bao_chien_the",
    "group": "combat_tonic",
    "useCondition": {
     "path": "the",
     "branch": "cuong_bao_chien_the"
    },
    "effects": [
     {
      "type": "lifesteal_bonus",
      "unchangedNativeHealHpCap": 0.02,
      "base": 0.02,
      "cap": 0.03,
      "qualityScaled": true
     }
    ],
    "negativeEffects": [
     {
      "type": "defense_bonus",
      "value": -0.08,
      "qualityScaled": false
     }
    ],
    "durationOwnActions": 3,
    "durationSeconds": null,
    "qualityPotency": [
     1,
     1.1,
     1.22,
     1.36,
     1.5
    ],
    "design": {
     "role": "Bám trận bằng hút máu hữu hạn.",
     "identity": "Hút máu +2 điểm phần trăm trong 3 hành động, trần +3 điểm theo phẩm.",
     "tradeoff": "Phòng thủ giảm 8% trong 3 hành động; tổng hồi hút máu vẫn tối đa 2% HP tối đa mỗi hành động, sau mọi tăng hồi phục.",
     "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
    }
   },
   "effects": [
    {
     "type": "lifesteal_bonus",
     "unchangedNativeHealHpCap": 0.02,
     "base": 0.02,
     "cap": 0.03,
     "qualityScaled": true
    }
   ],
   "negativeEffects": [
    {
     "type": "defense_bonus",
     "value": -0.08,
     "qualityScaled": false
    }
   ],
   "durationOwnActions": 3,
   "durationSeconds": null
  },
  {
   "id": "it_pill_dao_cuong_bao_chien_the_03",
   "code": "PILL-DL-024",
   "name": "Tục Huyết Đan",
   "kind": "PILL",
   "tier": 2,
   "sub": 0,
   "rank": 2,
   "quality": 1,
   "number": 107,
   "sourceNumber": 107,
   "effect": "CHIEN_DAU",
   "category": "Đan dược",
   "branchId": "cuong_bao_chien_the",
   "group": "combat_tonic",
   "useCondition": {
    "path": "the",
    "branch": "cuong_bao_chien_the"
   },
   "effectProfileId": "eff_pill_dao_cuong_bao_chien_the_03",
   "stateId": "st_pill_dao_cuong_bao_chien_the_03",
   "description": "Chỉ dùng khi HP không quá 40%: hồi ngay 12% HP tối đa (trần gốc 18% theo phẩm) nhưng không nâng HP quá 50%; thêm giảm sát thương bổ sung 6% (trần 9%) trong 2 hành động.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "gradeId": "huyen",
   "originalName": "Tục Huyết Đan",
   "lore": "Sắc đỏ trở lại vừa đủ nơi đầu ngón, không dập hết chiến ý còn nóng.",
   "desc": "Sắc đỏ trở lại vừa đủ nơi đầu ngón, không dập hết chiến ý còn nóng.",
   "useReq": {
    "realmMin": 2
   },
   "tags": [
    "chien-dau",
    "ha-gioi",
    "dan-thuong"
   ],
   "recipe": {
    "explicit": true,
    "herbs": {
     "HERB-103": 2,
     "HERB-107": 2
    },
    "alternativeHerbs": {
     "HERB-021": 3,
     "HERB-107": 2
    },
    "alternativeRule": "Đổi 2 vị chủ thành 3 vị thay thế; giữ phẩm/hiệu lực, không cộng thêm thưởng.",
    "batchYield": 3,
    "fee": "0.10 * F.price_ha(tier, 0)",
    "timeSeconds": 145.2
   },
   "design": {
    "group": "đan dược",
    "role": "Thoát ngưỡng nguy cấp mà vẫn giữ một phần cuồng nộ.",
    "identity": "Chỉ dùng khi HP không quá 40%: hồi ngay 12% HP tối đa (trần gốc 18% theo phẩm) nhưng không nâng HP quá 50%; thêm giảm sát thương bổ sung 6% (trần 9%) trong 2 hành động.",
    "tradeoff": "Không dùng trên 40% HP, không hồi vượt 50% HP và chiếm cùng nhóm đan chiến đấu nên không chồng với Dưỡng Chiến/Nhiên Huyết.",
    "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
   },
   "system2": {
    "branchId": "cuong_bao_chien_the",
    "group": "combat_tonic",
    "useCondition": {
     "path": "the",
     "branch": "cuong_bao_chien_the"
    },
    "effects": [
     {
      "type": "heal_hp",
      "requireHpAtMost": 0.4,
      "resultingHpCeiling": 0.5,
      "base": 0.12,
      "cap": 0.18,
      "qualityScaled": true
     },
     {
      "type": "extra_damage_reduction",
      "durationOwnActions": 2,
      "base": 0.06,
      "cap": 0.09,
      "qualityScaled": true
     }
    ],
    "negativeEffects": [],
    "durationOwnActions": 3,
    "durationSeconds": null,
    "qualityPotency": [
     1,
     1.1,
     1.22,
     1.36,
     1.5
    ],
    "design": {
     "role": "Thoát ngưỡng nguy cấp mà vẫn giữ một phần cuồng nộ.",
     "identity": "Chỉ dùng khi HP không quá 40%: hồi ngay 12% HP tối đa (trần gốc 18% theo phẩm) nhưng không nâng HP quá 50%; thêm giảm sát thương bổ sung 6% (trần 9%) trong 2 hành động.",
     "tradeoff": "Không dùng trên 40% HP, không hồi vượt 50% HP và chiếm cùng nhóm đan chiến đấu nên không chồng với Dưỡng Chiến/Nhiên Huyết.",
     "progression": "Mốc tier 2; cùng họ ở tier cao hơn giữ cơ chế và trần, chỉ giảm phạt lệch cảnh giới."
    }
   },
   "effects": [
    {
     "type": "heal_hp",
     "requireHpAtMost": 0.4,
     "resultingHpCeiling": 0.5,
     "base": 0.12,
     "cap": 0.18,
     "qualityScaled": true
    },
    {
     "type": "extra_damage_reduction",
     "durationOwnActions": 2,
     "base": 0.06,
     "cap": 0.09,
     "qualityScaled": true
    }
   ],
   "negativeEffects": [],
   "durationOwnActions": 3,
   "durationSeconds": null
  }
 ],
 "BRANCH_MANUALS": [
  {
   "id": "man_dl_nho",
   "code": "BT-DL-001",
   "name": "Văn Tâm Định Ấn",
   "kind": "BT",
   "tier": 2,
   "sub": 0,
   "rank": 8,
   "quality": 1,
   "category": "Công pháp",
   "effect": "SAT",
   "description": "Ấn không ép linh lực bùng ra, chỉ dẫn nó trở về đúng mạch.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Văn Tâm Định Ấn",
   "bodyOnly": false,
   "design": {
    "group": "công pháp",
    "tên công pháp": "Văn Tâm Định Ấn",
    "hệ": "quang",
    "công dụng": "công kích",
    "tiêu hao mp": 0.07,
    "hồi chiêu (giây)": 6,
    "atk_multiplier": 1.5,
    "yêu cầu": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "mô tả": "Ấn không ép linh lực bùng ra, chỉ dẫn nó trở về đúng mạch.",
    "group2": "bí tịch nhánh",
    "designId": "BT-DL-001"
   },
   "system2": {
    "school": "ngoai",
    "branchId": "nho",
    "path": "phap",
    "tier": 2,
    "element": "quang",
    "identity": "Ngoại tu bền nhịp, quản lý linh lực và chọn lúc tung ấn.",
    "weakness": "Cần chuỗi ngoại tu; đổi nhịp bằng đánh thường hoặc cạn linh lực làm giảm hiệu quả.",
    "passive": {
     "id": "pas_van_tam",
     "name": "Văn Tâm",
     "effect": "Sau khi dùng hai kỹ năng khác nhau, kỹ năng kế tiếp giảm 15% tiêu hao linh lực. Tối đa một lần mỗi 3 hành động.",
     "condition": "Thuần thục 100%, đúng nhánh, đã ngộ đạo."
    },
    "skills": [
     {
      "tier": 1,
      "name": "Định Tâm Văn",
      "kind": "attack",
      "element": "quang",
      "mpPct": 0.07,
      "cooldown": 6,
      "multiplier": 1.5,
      "rider": "Trúng đích hoàn 2% MP tối đa.",
      "riderId": "rider_nho_1"
     },
     {
      "tier": 2,
      "name": "Trấn Văn Phù",
      "kind": "guard",
      "element": "quang",
      "mpPct": 0.08,
      "cooldown": 8,
      "value": 35,
      "seconds": 5,
      "rider": "Trong thời gian hiệu lực, ấn kế tiếp +10% sát thương.",
      "riderId": "rider_nho_2"
     },
     {
      "tier": 3,
      "name": "Tịnh Ý Quyết",
      "kind": "utility",
      "element": "quang",
      "mpPct": 0.09,
      "cooldown": 12,
      "value": 0.2,
      "seconds": 4,
      "cleanse": "giải 1 trạng thái khống chế",
      "rider": "Tăng 20% kháng khống chế trong 4 giây.",
      "riderId": "rider_nho_3"
     },
     {
      "tier": 4,
      "name": "Văn Mạch Xung",
      "kind": "attack",
      "element": "quang",
      "mpPct": 0.11,
      "cooldown": 11,
      "multiplier": 1.9,
      "rider": "Nếu MP từ 60% trở lên, +15% sát thương chính.",
      "riderId": "rider_nho_4"
     },
     {
      "tier": 5,
      "name": "Vạn Văn Quy Nhất",
      "kind": "attack",
      "element": "quang",
      "mpPct": 0.16,
      "cooldown": 30,
      "multiplier": 2.6,
      "ultimate": true,
      "oncePerBattle": true,
      "rider": "Tiêu mọi tầng Văn Mạch; mỗi tầng +15% sát thương. Sau khi dùng, không hồi MP trong 2 hành động.",
      "drawback": "Khóa hồi MP 2 hành động.",
      "riderId": "rider_nho_5"
     }
    ],
    "desc": "Ấn không ép linh lực bùng ra, chỉ dẫn nó trở về đúng mạch.",
    "qualityTable": [
     1,
     1.12,
     1.25,
     1.38,
     1.5
    ],
    "merge": true
   },
   "tags": [
    "bi-tich",
    "dao-lo",
    "nho"
   ]
  },
  {
   "id": "man_dl_kiem",
   "code": "BT-DL-002",
   "name": "Trầm Ngân Quy Kiếm",
   "kind": "BT",
   "tier": 2,
   "sub": 0,
   "rank": 8,
   "quality": 1,
   "category": "Công pháp",
   "effect": "SAT",
   "description": "Kiếm ngân lắng xuống rồi mới dội lại nơi vết chém.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Trầm Ngân Quy Kiếm",
   "bodyOnly": false,
   "design": {
    "group": "công pháp",
    "tên công pháp": "Trầm Ngân Quy Kiếm",
    "hệ": "kim",
    "công dụng": "công kích",
    "tiêu hao mp": 0.07,
    "hồi chiêu (giây)": 6,
    "atk_multiplier": 1.5,
    "yêu cầu": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "mô tả": "Kiếm ngân lắng xuống rồi mới dội lại nơi vết chém.",
    "group2": "bí tịch nhánh",
    "designId": "BT-DL-002"
   },
   "system2": {
    "school": "ngoai",
    "branchId": "kiem",
    "path": "phap",
    "tier": 2,
    "element": "kim",
    "identity": "Tạo kiếm ngân bằng ngoại tu rồi dùng đánh thường hoặc chiêu cuối kết chuỗi.",
    "weakness": "Mỏng, cần bám một mục tiêu; đổi mục tiêu xóa kiếm ngân.",
    "passive": {
     "id": "pas_kiem_tam",
     "name": "Kiếm Tâm",
     "effect": "Đòn đầu tiên mỗi trận +15% bạo kích; bạo kích tạo 1 Kiếm Ngân, tối đa 2.",
     "condition": "Thuần thục 100%, đúng nhánh, đã ngộ đạo."
    },
    "skills": [
     {
      "tier": 1,
      "name": "Trầm Ngân Trảm",
      "kind": "attack",
      "element": "kim",
      "mpPct": 0.07,
      "cooldown": 6,
      "multiplier": 1.5,
      "rider": "Tạo 1 Kiếm Ngân trên mục tiêu, tối đa 2.",
      "riderId": "rider_kiem_1"
     },
     {
      "tier": 2,
      "name": "Truy Phong Thức",
      "kind": "attack",
      "element": "kim",
      "mpPct": 0.08,
      "cooldown": 8,
      "multiplier": 1.7,
      "rider": "Nếu mục tiêu có Kiếm Ngân, +10% bạo kích.",
      "riderId": "rider_kiem_2"
     },
     {
      "tier": 3,
      "name": "Phá Phong Kiếm",
      "kind": "attack",
      "element": "kim",
      "mpPct": 0.09,
      "cooldown": 10,
      "multiplier": 1.85,
      "rider": "Xuyên 8% DEF; tiêu 1 Kiếm Ngân để xuyên thêm 8%.",
      "riderId": "rider_kiem_3"
     },
     {
      "tier": 4,
      "name": "Nhất Tuyến Quyết",
      "kind": "attack",
      "element": "kim",
      "mpPct": 0.11,
      "cooldown": 12,
      "multiplier": 2.1,
      "rider": "Nếu có 2 Kiếm Ngân, +25% sát thương bạo kích.",
      "riderId": "rider_kiem_4"
     },
     {
      "tier": 5,
      "name": "Nhất Kiếm Quy Nguyên",
      "kind": "attack",
      "element": "kim",
      "mpPct": 0.16,
      "cooldown": 30,
      "multiplier": 2.85,
      "ultimate": true,
      "oncePerBattle": true,
      "rider": "Tiêu mọi Kiếm Ngân; mỗi tầng +0,25 hệ số. Không bạo kích.",
      "drawback": "Không bạo kích; đổi mục tiêu xóa chuẩn bị.",
      "riderId": "rider_kiem_5"
     }
    ],
    "desc": "Kiếm ngân lắng xuống rồi mới dội lại nơi vết chém.",
    "qualityTable": [
     1,
     1.12,
     1.25,
     1.38,
     1.5
    ],
    "merge": true
   },
   "tags": [
    "bi-tich",
    "dao-lo",
    "kiem"
   ]
  },
  {
   "id": "man_dl_dan",
   "code": "BT-DL-003",
   "name": "Ôn Lô Dưỡng Mạch",
   "kind": "BT",
   "tier": 2,
   "sub": 0,
   "rank": 8,
   "quality": 1,
   "category": "Công pháp",
   "effect": "PHONG",
   "description": "Dược khí ấm len qua từng đoạn mạch, không nóng gấp như lửa bùng.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Ôn Lô Dưỡng Mạch",
   "bodyOnly": false,
   "design": {
    "group": "công pháp",
    "tên công pháp": "Ôn Lô Dưỡng Mạch",
    "hệ": "moc",
    "công dụng": "hồi phục",
    "tiêu hao mp": 0.08,
    "hồi chiêu (giây)": 8,
    "heal": 8,
    "yêu cầu": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "mô tả": "Dược khí ấm len qua từng đoạn mạch, không nóng gấp như lửa bùng.",
    "group2": "bí tịch nhánh",
    "designId": "BT-DL-003"
   },
   "system2": {
    "school": "ngoai",
    "branchId": "dan",
    "path": "phap",
    "tier": 2,
    "element": "moc",
    "identity": "Dùng hồi phục đúng thời điểm để dựng khiên nhỏ và giữ nhịp.",
    "weakness": "Sát thương thấp; khiên ngắn, không tự sinh từ hồi theo thời gian.",
    "passive": {
     "id": "pas_on_lo",
     "name": "Ôn Lô",
     "effect": "Hồi dư chuyển 20% thành khiên, tối đa 8% HP tối đa; khiên tồn tại 2 hành động.",
     "condition": "Thuần thục 100%, đúng nhánh, đã ngộ đạo."
    },
    "skills": [
     {
      "tier": 1,
      "name": "Ôn Mạch Châm",
      "kind": "heal",
      "element": "moc",
      "mpPct": 0.08,
      "cooldown": 8,
      "value": 0.08,
      "rider": "Hồi 8% HP tối đa; hồi dư mới tạo khiên Ôn Lô.",
      "riderId": "rider_dan_1"
     },
     {
      "tier": 2,
      "name": "Dư Sinh Thuật",
      "kind": "guard",
      "element": "moc",
      "mpPct": 0.1,
      "cooldown": 11,
      "value": 0.1,
      "seconds": 2,
      "shieldPct": true,
      "rider": "Tạo khiên 10% HP tối đa trong 2 hành động.",
      "riderId": "rider_dan_2"
     },
     {
      "tier": 3,
      "name": "Tịnh Hỏa Quyết",
      "kind": "utility",
      "element": "moc",
      "mpPct": 0.09,
      "cooldown": 12,
      "value": 0.15,
      "seconds": 3,
      "cleanse": "giải chảy máu và độc",
      "rider": "Giảm 15% sát thương định kỳ nhận trong 3 giây.",
      "riderId": "rider_dan_3"
     },
     {
      "tier": 4,
      "name": "Dưỡng Mạch Hồi Sinh",
      "kind": "heal",
      "element": "moc",
      "mpPct": 0.12,
      "cooldown": 15,
      "value": 0.05,
      "seconds": 3,
      "rider": "Hồi 5% HP mỗi hành động trong 3 hành động.",
      "riderId": "rider_dan_4"
     },
     {
      "tier": 5,
      "name": "Dư Sinh Bất Tử",
      "kind": "heal",
      "element": "moc",
      "mpPct": 0.18,
      "cooldown": 38,
      "value": 0.25,
      "shieldPct": true,
      "ultimate": true,
      "oncePerBattle": true,
      "rider": "Hồi 25% HP và tạo khiên 15% HP trong 2 hành động; chỉ dùng khi HP dưới 40%.",
      "drawback": "Chỉ dùng khi HP dưới 40%; không hồi sinh.",
      "riderId": "rider_dan_5"
     }
    ],
    "desc": "Dược khí ấm len qua từng đoạn mạch, không nóng gấp như lửa bùng.",
    "qualityTable": [
     1,
     1.12,
     1.25,
     1.38,
     1.5
    ],
    "merge": true
   },
   "tags": [
    "bi-tich",
    "dao-lo",
    "dan"
   ]
  },
  {
   "id": "man_dl_cam",
   "code": "BT-DL-004",
   "name": "Lưu Huyền Hồi Âm",
   "kind": "BT",
   "tier": 2,
   "sub": 0,
   "rank": 8,
   "quality": 1,
   "category": "Công pháp",
   "effect": "SAT",
   "description": "Một dây trầm ngân lâu hơn, để người gảy đủ thời gian đổi nhịp.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Lưu Huyền Hồi Âm",
   "bodyOnly": false,
   "design": {
    "group": "công pháp",
    "tên công pháp": "Lưu Huyền Hồi Âm",
    "hệ": "phong",
    "công dụng": "công kích",
    "tiêu hao mp": 0.06,
    "hồi chiêu (giây)": 6,
    "atk_multiplier": 1.4,
    "yêu cầu": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "mô tả": "Một dây trầm ngân lâu hơn, để người gảy đủ thời gian đổi nhịp.",
    "group2": "bí tịch nhánh",
    "designId": "BT-DL-004"
   },
   "system2": {
    "school": "ngoai",
    "branchId": "cam_tu",
    "path": "phap",
    "tier": 2,
    "element": "phong",
    "identity": "Luân phiên công và thủ để hồi một lượng nhỏ tài nguyên.",
    "weakness": "Lặp một loại hành động không tạo cộng hưởng; không có hồi cho đồng đội.",
    "passive": {
     "id": "pas_hoi_am",
     "name": "Hồi Âm",
     "effect": "Ghép một hành động công thành công với một hành động thủ hữu ích để hồi 2% HP và 2% MP; tối đa 5 lần/trận.",
     "condition": "Thuần thục 100%, đúng nhánh, đã ngộ đạo."
    },
    "skills": [
     {
      "tier": 1,
      "name": "Lưu Huyền Khúc",
      "kind": "attack",
      "element": "phong",
      "mpPct": 0.06,
      "cooldown": 6,
      "multiplier": 1.4,
      "rider": "Nếu hành động trước là thủ, +20% sát thương.",
      "riderId": "rider_cam_1"
     },
     {
      "tier": 2,
      "name": "Tĩnh Ba Thủ",
      "kind": "guard",
      "element": "phong",
      "mpPct": 0.07,
      "cooldown": 8,
      "value": 30,
      "seconds": 5,
      "rider": "Thêm 10% né trong thời gian hiệu lực.",
      "riderId": "rider_cam_2"
     },
     {
      "tier": 3,
      "name": "Hồi Âm Chỉ",
      "kind": "attack",
      "element": "phong",
      "mpPct": 0.09,
      "cooldown": 9,
      "multiplier": 1.7,
      "rider": "Nếu vừa ghép công-thủ, hồi 3% HP và 3% MP.",
      "riderId": "rider_cam_3"
     },
     {
      "tier": 4,
      "name": "Điều Tức Khúc",
      "kind": "evade",
      "element": "phong",
      "mpPct": 0.1,
      "cooldown": 12,
      "value": 0.18,
      "seconds": 6,
      "rider": "Đòn kế tiếp +15% sát thương.",
      "riderId": "rider_cam_4"
     },
     {
      "tier": 5,
      "name": "Thiên Cổ Hồi Âm",
      "kind": "attack",
      "element": "phong",
      "mpPct": 0.16,
      "cooldown": 30,
      "multiplier": 2.45,
      "ultimate": true,
      "oncePerBattle": true,
      "rider": "Gây sát thương và hồi 10% HP; làm mới hồi chiêu của một kỹ năng đã dùng.",
      "drawback": "Không làm mới chiêu cuối; hiệu lực hồi giảm 50% nếu HP trên 80%.",
      "riderId": "rider_cam_5"
     }
    ],
    "desc": "Một dây trầm ngân lâu hơn, để người gảy đủ thời gian đổi nhịp.",
    "qualityTable": [
     1,
     1.12,
     1.25,
     1.38,
     1.5
    ],
    "merge": true
   },
   "tags": [
    "bi-tich",
    "dao-lo",
    "cam_tu"
   ]
  },
  {
   "id": "man_dl_kim_than",
   "code": "BT-DL-005",
   "name": "Quy Nhạc Kim Thân",
   "kind": "BT",
   "tier": 2,
   "sub": 0,
   "rank": 8,
   "quality": 1,
   "category": "Công pháp",
   "effect": "SAT",
   "description": "Hộ uyển nặng vừa đủ để cổ tay không chệch trước đòn lớn.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Quy Nhạc Kim Thân",
   "bodyOnly": false,
   "design": {
    "group": "công pháp",
    "tên công pháp": "Quy Nhạc Kim Thân",
    "hệ": "tho",
    "công dụng": "công kích",
    "tiêu hao mp": 0.07,
    "hồi chiêu (giây)": 7,
    "atk_multiplier": 1.35,
    "yêu cầu": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "mô tả": "Hộ uyển nặng vừa đủ để cổ tay không chệch trước đòn lớn.",
    "group2": "bí tịch nhánh",
    "designId": "BT-DL-005"
   },
   "system2": {
    "school": "ngoai",
    "branchId": "kim_than",
    "path": "the",
    "tier": 2,
    "element": "tho",
    "identity": "Chịu một đòn khi thủ thế rồi trả lực ở lần công kích sau.",
    "weakness": "Phản kích cần thật sự nhận sát thương HP khi thủ; khiên hấp thụ hết đòn không tích lực.",
    "passive": {
     "id": "pas_tang_kinh",
     "name": "Tàng Kình",
     "effect": "Giữ 20% phần sát thương được thủ thế ngăn lại, tối đa 8% HP tối đa; đòn kế tiếp tiêu lượng giữ để gây thêm sát thương.",
     "condition": "Thuần thục 100%, đúng nhánh, đã ngộ đạo."
    },
    "skills": [
     {
      "tier": 1,
      "name": "Trấn Nhạc Quyền",
      "kind": "attack",
      "element": "tho",
      "mpPct": 0.07,
      "cooldown": 7,
      "multiplier": 1.35,
      "rider": "Cộng thêm 10% DEF vào sát thương.",
      "riderId": "rider_kimthan_1"
     },
     {
      "tier": 2,
      "name": "Quy Sơn Thủ",
      "kind": "guard",
      "element": "tho",
      "mpPct": 0.08,
      "cooldown": 9,
      "value": 45,
      "seconds": 6,
      "rider": "Giữ 10% sát thương bị chặn thành Tàng Kình.",
      "riderId": "rider_kimthan_2"
     },
     {
      "tier": 3,
      "name": "Bất Động Ấn",
      "kind": "utility",
      "element": "tho",
      "mpPct": 0.1,
      "cooldown": 13,
      "value": 0.2,
      "seconds": 4,
      "cleanse": "giải choáng và đóng băng",
      "rider": "Tăng 20% kháng khống chế trong 4 giây.",
      "riderId": "rider_kimthan_3"
     },
     {
      "tier": 4,
      "name": "Tàng Kình Kích",
      "kind": "attack",
      "element": "tho",
      "mpPct": 0.12,
      "cooldown": 12,
      "multiplier": 1.8,
      "rider": "Tiêu toàn bộ Tàng Kình để gây thêm sát thương, tối đa 0,60 × D0.",
      "riderId": "rider_kimthan_4"
     },
     {
      "tier": 5,
      "name": "Bất Động Như Sơn",
      "kind": "guard",
      "element": "tho",
      "mpPct": 0.16,
      "cooldown": 40,
      "value": 0.4,
      "seconds": 3,
      "ultimate": true,
      "oncePerBattle": true,
      "rider": "Giảm 40% sát thương nhận trong 3 hành động; không thể tấn công trong thời gian hiệu lực.",
      "drawback": "Không thể tấn công trong 3 hành động.",
      "riderId": "rider_kimthan_5"
     }
    ],
    "desc": "Hộ uyển nặng vừa đủ để cổ tay không chệch trước đòn lớn.",
    "qualityTable": [
     1,
     1.12,
     1.25,
     1.38,
     1.5
    ],
    "merge": true
   },
   "tags": [
    "bi-tich",
    "dao-lo",
    "kim_than"
   ]
  },
  {
   "id": "man_dl_ba_the",
   "code": "BT-DL-006",
   "name": "Đoạn Nhạc Bá Thể",
   "kind": "BT",
   "tier": 2,
   "sub": 0,
   "rank": 8,
   "quality": 1,
   "category": "Công pháp",
   "effect": "SAT",
   "description": "Tiếng trống không gọi người lui bước.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Đoạn Nhạc Bá Thể",
   "bodyOnly": false,
   "design": {
    "group": "công pháp",
    "tên công pháp": "Đoạn Nhạc Bá Thể",
    "hệ": "hoa",
    "công dụng": "công kích",
    "tiêu hao mp": 0.07,
    "hồi chiêu (giây)": 6,
    "atk_multiplier": 1.6,
    "yêu cầu": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "mô tả": "Tiếng trống không gọi người lui bước.",
    "group2": "bí tịch nhánh",
    "designId": "BT-DL-006"
   },
   "system2": {
    "school": "ngoai",
    "branchId": "ba_the",
    "path": "the",
    "tier": 2,
    "element": "hoa",
    "identity": "Cam kết tấn công liên tiếp để mở cửa sổ phá phòng.",
    "weakness": "Phải giữ thế công; phòng thủ, hồi phục hoặc dùng vật phẩm làm đứt chuỗi.",
    "passive": {
     "id": "pas_ba_the",
     "name": "Bá Thể",
     "effect": "Mỗi hai hành động công liên tiếp tăng 8% xuyên phòng thủ, tối đa 24%; hành động không công xóa chuỗi.",
     "condition": "Thuần thục 100%, đúng nhánh, đã ngộ đạo."
    },
    "skills": [
     {
      "tier": 1,
      "name": "Đoạn Nhạc Quyền",
      "kind": "attack",
      "element": "hoa",
      "mpPct": 0.07,
      "cooldown": 6,
      "multiplier": 1.6,
      "rider": "Tạo 1 tầng Phá Nhạc.",
      "riderId": "rider_bathe_1"
     },
     {
      "tier": 2,
      "name": "Liệt Cốt Kích",
      "kind": "attack",
      "element": "hoa",
      "mpPct": 0.08,
      "cooldown": 8,
      "multiplier": 1.75,
      "rider": "Xuyên thêm 10% DEF.",
      "riderId": "rider_bathe_2"
     },
     {
      "tier": 3,
      "name": "Chấn Nhạc Chưởng",
      "kind": "attack",
      "element": "hoa",
      "mpPct": 0.1,
      "cooldown": 10,
      "multiplier": 1.9,
      "rider": "Nếu có 2 Phá Nhạc, +20% sát thương.",
      "riderId": "rider_bathe_3"
     },
     {
      "tier": 4,
      "name": "Phá Thiên Quyền",
      "kind": "attack",
      "element": "hoa",
      "mpPct": 0.13,
      "cooldown": 13,
      "multiplier": 2.2,
      "rider": "Tiêu Phá Nhạc để xuyên thêm 25% DEF.",
      "riderId": "rider_bathe_4"
     },
     {
      "tier": 5,
      "name": "Đoạn Nhạc Phá Thiên",
      "kind": "attack",
      "element": "hoa",
      "mpPct": 0.18,
      "cooldown": 35,
      "multiplier": 3,
      "ultimate": true,
      "oncePerBattle": true,
      "rider": "Bỏ qua 30% DEF; tự giảm 20% DEF trong 2 hành động.",
      "drawback": "Tự giảm 20% DEF trong 2 hành động.",
      "riderId": "rider_bathe_5"
     }
    ],
    "desc": "Tiếng trống không gọi người lui bước.",
    "qualityTable": [
     1,
     1.12,
     1.25,
     1.38,
     1.5
    ],
    "merge": true
   },
   "tags": [
    "bi-tich",
    "dao-lo",
    "ba_the"
   ]
  },
  {
   "id": "man_dl_huyen_anh",
   "code": "BT-DL-007",
   "name": "Vô Tung Lưu Ảnh",
   "kind": "BT",
   "tier": 2,
   "sub": 0,
   "rank": 8,
   "quality": 1,
   "category": "Công pháp",
   "effect": "SAT",
   "description": "Lưỡi nhận ôm sát đầu ngón, chỉ hiện khi bóng tay đã đi qua.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Vô Tung Lưu Ảnh",
   "bodyOnly": false,
   "design": {
    "group": "công pháp",
    "tên công pháp": "Vô Tung Lưu Ảnh",
    "hệ": "phong",
    "công dụng": "công kích",
    "tiêu hao mp": 0.06,
    "hồi chiêu (giây)": 6,
    "atk_multiplier": 1.5,
    "yêu cầu": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "mô tả": "Lưỡi nhận ôm sát đầu ngón, chỉ hiện khi bóng tay đã đi qua.",
    "group2": "bí tịch nhánh",
    "designId": "BT-DL-007"
   },
   "system2": {
    "school": "ngoai",
    "branchId": "huyen_anh",
    "path": "the",
    "tier": 2,
    "element": "phong",
    "identity": "Biến lần né thành cơ hội đánh bồi có thể chủ động giữ.",
    "weakness": "Né không tránh được sát thương định kỳ; yếu khi bị khống chế.",
    "passive": {
     "id": "pas_anh_du",
     "name": "Ảnh Dư",
     "effect": "Né thành công một đòn trực tiếp tạo 1 Ảnh Dư, tối đa 1; đòn kế tiếp +0,30 hệ số sát thương.",
     "condition": "Thuần thục 100%, đúng nhánh, đã ngộ đạo."
    },
    "skills": [
     {
      "tier": 1,
      "name": "Vô Tung Chỉ",
      "kind": "attack",
      "element": "phong",
      "mpPct": 0.06,
      "cooldown": 6,
      "multiplier": 1.5,
      "rider": "+5% né trong 2 hành động.",
      "riderId": "rider_huyen_1"
     },
     {
      "tier": 2,
      "name": "Lưu Ảnh Bộ",
      "kind": "evade",
      "element": "phong",
      "mpPct": 0.08,
      "cooldown": 10,
      "value": 0.15,
      "seconds": 4,
      "rider": "Né thành công tạo Ảnh Dư.",
      "riderId": "rider_huyen_2"
     },
     {
      "tier": 3,
      "name": "Ảnh Dư Kích",
      "kind": "attack",
      "element": "phong",
      "mpPct": 0.09,
      "cooldown": 9,
      "multiplier": 1.7,
      "rider": "Nếu đã né từ hành động trước, +1 Ảnh Dư.",
      "riderId": "rider_huyen_3"
     },
     {
      "tier": 4,
      "name": "Tàn Ảnh Liên",
      "kind": "attack",
      "element": "phong",
      "mpPct": 0.12,
      "cooldown": 12,
      "multiplier": 1.9,
      "rider": "Tiêu Ảnh Dư để thêm một đòn 0,45 × D0; đòn thêm không bạo kích.",
      "riderId": "rider_huyen_4"
     },
     {
      "tier": 5,
      "name": "Vạn Ảnh Quy Nhất",
      "kind": "attack",
      "element": "phong",
      "mpPct": 0.17,
      "cooldown": 30,
      "multiplier": 2.45,
      "ultimate": true,
      "oncePerBattle": true,
      "rider": "Thêm ba đòn 0,35 × D0; mỗi đòn có thể bạo kích nhưng không tạo Ảnh Dư.",
      "drawback": "Ba đòn phụ không hút máu, không tạo Ảnh Dư.",
      "riderId": "rider_huyen_5"
     }
    ],
    "desc": "Lưỡi nhận ôm sát đầu ngón, chỉ hiện khi bóng tay đã đi qua.",
    "qualityTable": [
     1,
     1.12,
     1.25,
     1.38,
     1.5
    ],
    "merge": true
   },
   "tags": [
    "bi-tich",
    "dao-lo",
    "huyen_anh"
   ]
  },
  {
   "id": "man_dl_cuong_bao",
   "code": "BT-DL-008",
   "name": "Tàng Nộ Huyết Chiến",
   "kind": "BT",
   "tier": 2,
   "sub": 0,
   "rank": 8,
   "quality": 1,
   "category": "Công pháp",
   "effect": "SAT",
   "description": "Lá cờ sờn giữ thẳng một nếp dù cán đã nứt.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Tàng Nộ Huyết Chiến",
   "bodyOnly": false,
   "design": {
    "group": "công pháp",
    "tên công pháp": "Tàng Nộ Huyết Chiến",
    "hệ": "hoa",
    "công dụng": "công kích",
    "tiêu hao mp": 0.06,
    "hồi chiêu (giây)": 6,
    "atk_multiplier": 1.55,
    "yêu cầu": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "mô tả": "Lá cờ sờn giữ thẳng một nếp dù cán đã nứt.",
    "group2": "bí tịch nhánh",
    "designId": "BT-DL-008"
   },
   "system2": {
    "school": "ngoai",
    "branchId": "cuong_bao_chien_the",
    "path": "the",
    "tier": 2,
    "element": "hoa",
    "identity": "Có một cửa sổ liều chiến ở thấp máu, không biến thành hồi sinh miễn phí.",
    "weakness": "Đòn chí mạng trước đầu lượt vẫn giết được; hồi nhiều làm giảm ưu thế cuồng nộ.",
    "passive": {
     "id": "pas_tang_no",
     "name": "Tàng Nộ",
     "effect": "Khi HP không quá 35%, tăng 15% sát thương và 5% hút máu; mỗi trận một lần.",
     "condition": "Thuần thục 100%, đúng nhánh, đã ngộ đạo."
    },
    "skills": [
     {
      "tier": 1,
      "name": "Huyết Nộ Quyền",
      "kind": "attack",
      "element": "hoa",
      "mpPct": 0.06,
      "cooldown": 6,
      "multiplier": 1.55,
      "hpCost": 0.02,
      "rider": "Nếu HP không quá 50%, +10% sát thương.",
      "riderId": "rider_cuong_1"
     },
     {
      "tier": 2,
      "name": "Tàng Nộ Thủ",
      "kind": "guard",
      "element": "hoa",
      "mpPct": 0.07,
      "cooldown": 9,
      "value": 30,
      "seconds": 5,
      "rider": "Thêm 10% hút máu trong 2 hành động.",
      "riderId": "rider_cuong_2"
     },
     {
      "tier": 3,
      "name": "Huyết Chiến Kích",
      "kind": "attack",
      "element": "hoa",
      "mpPct": 0.09,
      "cooldown": 10,
      "multiplier": 1.8,
      "rider": "Hồi 5% sát thương đã gây, vẫn chịu trần 2% HP mỗi hành động.",
      "riderId": "rider_cuong_3"
     },
     {
      "tier": 4,
      "name": "Bất Khuất Ý",
      "kind": "utility",
      "element": "hoa",
      "mpPct": 0.1,
      "cooldown": 14,
      "value": 0.15,
      "seconds": 3,
      "cleanse": "giải sợ hãi và choáng",
      "rider": "Nếu HP không quá 35%, +15% sát thương trong 3 hành động.",
      "riderId": "rider_cuong_4"
     },
     {
      "tier": 5,
      "name": "Huyết Chiến Bất Khuất",
      "kind": "attack",
      "element": "hoa",
      "mpPct": 0.18,
      "cooldown": 40,
      "multiplier": 3,
      "ultimate": true,
      "oncePerBattle": true,
      "rider": "Không thể chết trong 1 hành động; nếu HP về 0, giữ 1 HP.",
      "drawback": "Sau hiệu lực, giảm 20% hiệu lực hồi phục trong 3 hành động; không hồi sinh sau đòn chí mạng trước đầu lượt.",
      "riderId": "rider_cuong_5"
     }
    ],
    "desc": "Lá cờ sờn giữ thẳng một nếp dù cán đã nứt.",
    "qualityTable": [
     1,
     1.12,
     1.25,
     1.38,
     1.5
    ],
    "merge": true
   },
   "tags": [
    "bi-tich",
    "dao-lo",
    "cuong_bao_chien_the"
   ]
  }
 ],
 "NOI_MANUALS": [
  {
   "id": "man_noi_tu_linh",
   "code": "BT-NOI-001",
   "name": "Tụ Linh Kinh",
   "kind": "BT",
   "tier": 2,
   "sub": 0,
   "rank": 8,
   "quality": 1,
   "category": "Bí tịch",
   "effect": "TOC",
   "description": "Tốc độ tu luyện +2% / 3% / 4% / 5% / 7% theo phẩm.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Tụ Linh Kinh",
   "design": {
    "group": "bí tịch",
    "thể loại": "luyện khí",
    "hệ": "quang",
    "công dụng": "Tốc độ tu luyện +2% / 3% / 4% / 5% / 7% theo phẩm.",
    "tên bí tịch": "Tụ Linh Kinh",
    "độ hiếm": "huyền",
    "yêu cầu học": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "yêu cầu": "kết đan",
    "mô tả": "Một vòng khí mỏng chạy đều, không vội mà không dứt.",
    "designId": "BT-NOI-001"
   },
   "system2": {
    "school": "noi",
    "branchId": null,
    "path": null,
    "tier": 2,
    "element": "quang",
    "identity": "Tăng tốc tu luyện khi vận hành.",
    "weakness": "Không tăng sức chiến đấu trực tiếp.",
    "values": [
     0.02,
     0.03,
     0.04,
     0.05,
     0.07
    ],
    "stat": "rate",
    "effect": "Tốc độ tu luyện +2% / 3% / 4% / 5% / 7% theo phẩm.",
    "desc": "Một vòng khí mỏng chạy đều, không vội mà không dứt.",
    "qualityTable": [
     1,
     1.12,
     1.25,
     1.38,
     1.5
    ]
   },
   "tags": [
    "noi-kinh",
    "dao-lo"
   ]
  },
  {
   "id": "man_noi_ho_mach",
   "code": "BT-NOI-002",
   "name": "Hộ Mạch Kinh",
   "kind": "BT",
   "tier": 2,
   "sub": 0,
   "rank": 8,
   "quality": 1,
   "category": "Công pháp",
   "effect": "PHONG",
   "description": "HP và DEF +3% / 4,5% / 6% / 7,5% / 10% theo phẩm.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Hộ Mạch Kinh",
   "design": {
    "group": "bí tịch",
    "thể loại": "luyện khí",
    "hệ": "tho",
    "công dụng": "HP và DEF +3% / 4,5% / 6% / 7,5% / 10% theo phẩm.",
    "tên bí tịch": "Hộ Mạch Kinh",
    "độ hiếm": "huyền",
    "yêu cầu học": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "yêu cầu": "kết đan",
    "mô tả": "Mạch giữ một nhịp chắc, đủ để thân không rung trước gió lớn.",
    "designId": "BT-NOI-002"
   },
   "system2": {
    "school": "noi",
    "branchId": null,
    "path": null,
    "tier": 2,
    "element": "tho",
    "identity": "Tăng HP và phòng thủ khi vận hành.",
    "weakness": "Không tăng sát thương.",
    "values": [
     0.03,
     0.045,
     0.06,
     0.075,
     0.1
    ],
    "stat": "guard",
    "effect": "HP và DEF +3% / 4,5% / 6% / 7,5% / 10% theo phẩm.",
    "desc": "Mạch giữ một nhịp chắc, đủ để thân không rung trước gió lớn.",
    "qualityTable": [
     1,
     1.12,
     1.25,
     1.38,
     1.5
    ]
   },
   "tags": [
    "noi-kinh",
    "dao-lo"
   ]
  },
  {
   "id": "man_noi_duong_sinh",
   "code": "BT-NOI-003",
   "name": "Dưỡng Sinh Kinh",
   "kind": "BT",
   "tier": 2,
   "sub": 0,
   "rank": 8,
   "quality": 1,
   "category": "Bí tịch",
   "effect": "TOC",
   "description": "Hiệu lực hồi phục +3% / 4,5% / 6% / 7,5% / 10% theo phẩm.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Dưỡng Sinh Kinh",
   "design": {
    "group": "bí tịch",
    "thể loại": "luyện khí",
    "hệ": "moc",
    "công dụng": "Hiệu lực hồi phục +3% / 4,5% / 6% / 7,5% / 10% theo phẩm.",
    "tên bí tịch": "Dưỡng Sinh Kinh",
    "độ hiếm": "huyền",
    "yêu cầu học": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "yêu cầu": "kết đan",
    "mô tả": "Sinh cơ không bùng lên, chỉ trở lại đúng chỗ đã mất.",
    "designId": "BT-NOI-003"
   },
   "system2": {
    "school": "noi",
    "branchId": null,
    "path": null,
    "tier": 2,
    "element": "moc",
    "identity": "Tăng hiệu lực hồi phục khi vận hành.",
    "weakness": "Không tăng sát thương hay phòng thủ trực tiếp.",
    "values": [
     0.03,
     0.045,
     0.06,
     0.075,
     0.1
    ],
    "stat": "heal",
    "effect": "Hiệu lực hồi phục +3% / 4,5% / 6% / 7,5% / 10% theo phẩm.",
    "desc": "Sinh cơ không bùng lên, chỉ trở lại đúng chỗ đã mất.",
    "qualityTable": [
     1,
     1.12,
     1.25,
     1.38,
     1.5
    ]
   },
   "tags": [
    "noi-kinh",
    "dao-lo"
   ]
  },
  {
   "id": "man_noi_tinh_tam",
   "code": "BT-NOI-004",
   "name": "Tịnh Tâm Kinh",
   "kind": "BT",
   "tier": 2,
   "sub": 0,
   "rank": 8,
   "quality": 1,
   "category": "Công pháp",
   "effect": "PHONG",
   "description": "Giảm thời gian khống chế +4 / 6 / 8 / 10 / 14 điểm phần trăm theo phẩm.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Tịnh Tâm Kinh",
   "design": {
    "group": "bí tịch",
    "thể loại": "luyện khí",
    "hệ": "thuy",
    "công dụng": "Giảm thời gian khống chế +4 / 6 / 8 / 10 / 14 điểm phần trăm theo phẩm.",
    "tên bí tịch": "Tịnh Tâm Kinh",
    "độ hiếm": "huyền",
    "yêu cầu học": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "yêu cầu": "kết đan",
    "mô tả": "Một niệm lắng lại trước khi tiếng chuông kịp động.",
    "designId": "BT-NOI-004"
   },
   "system2": {
    "school": "noi",
    "branchId": null,
    "path": null,
    "tier": 2,
    "element": "thuy",
    "identity": "Giảm thời gian khống chế và tăng kháng hiệu ứng xấu.",
    "weakness": "Không tăng sát thương hay hồi phục.",
    "values": [
     0.04,
     0.06,
     0.08,
     0.1,
     0.14
    ],
    "stat": "controlResist",
    "effect": "Giảm thời gian khống chế +4 / 6 / 8 / 10 / 14 điểm phần trăm theo phẩm.",
    "desc": "Một niệm lắng lại trước khi tiếng chuông kịp động.",
    "qualityTable": [
     1,
     1.12,
     1.25,
     1.38,
     1.5
    ]
   },
   "tags": [
    "noi-kinh",
    "dao-lo"
   ]
  }
 ],
 "PROFESSION_BOOKS": [
  {
   "id": "man_nghe_dan_1",
   "code": "BT-NGHE-DAN-1",
   "name": "Đan Đạo Nhập Môn",
   "kind": "BT",
   "tier": 0,
   "sub": 0,
   "rank": 0,
   "quality": 1,
   "category": "Bí tịch",
   "effect": "DAN",
   "description": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
   "map": "Hạ Giới",
   "realm": "Luyện Khí",
   "grade": "Phàm phẩm",
   "originalName": "Đan Đạo Nhập Môn",
   "design": {
    "group": "bí tịch",
    "thể loại": "luyện đan",
    "công dụng": "+5% tỉ lệ thành đan",
    "tên bí tịch": "Đan Đạo Nhập Môn",
    "độ hiếm": "phàm",
    "yêu cầu học": "luyện khí",
    "nguồn gốc": "cửa hàng; chế tạo",
    "yêu cầu": "luyện khí",
    "mô tả": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
    "designId": "BT-NGHE-DAN-1"
   },
   "system2": {
    "school": "nghe",
    "trade": "dan",
    "tradeLabel": "Luyện đan",
    "tier": 0,
    "sub": 0,
    "rank": 0,
    "craftTierCap": 1,
    "effectId": "alchemyChance",
    "effectValue": 0.05,
    "effect": "+5% tỉ lệ thành đan",
    "desc": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
    "recipe": {
     "paper": "MAT-003",
     "ink": "INK-HG",
     "wood": "MAT-014",
     "paperCount": 2,
     "inkCount": 1,
     "woodCount": 1,
     "fee": "0.50 * F.price_ha(tier, sub)"
    }
   },
   "recipe": {
    "paper": "MAT-003",
    "ink": "INK-HG",
    "wood": "MAT-014",
    "paperCount": 2,
    "inkCount": 1,
    "woodCount": 1,
    "fee": "0.50 * F.price_ha(tier, sub)"
   },
   "tags": [
    "bi-tich-nghe",
    "dao-lo",
    "dan"
   ]
  },
  {
   "id": "man_nghe_dan_2",
   "code": "BT-NGHE-DAN-2",
   "name": "Đan Hỏa Chân Giải",
   "kind": "BT",
   "tier": 2,
   "sub": 1,
   "rank": 9,
   "quality": 2,
   "category": "Bí tịch",
   "effect": "DAN",
   "description": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Đan Hỏa Chân Giải",
   "design": {
    "group": "bí tịch",
    "thể loại": "luyện đan",
    "công dụng": "+8% tỉ lệ thành đan",
    "tên bí tịch": "Đan Hỏa Chân Giải",
    "độ hiếm": "huyền",
    "yêu cầu học": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "yêu cầu": "kết đan",
    "mô tả": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
    "designId": "BT-NGHE-DAN-2"
   },
   "system2": {
    "school": "nghe",
    "trade": "dan",
    "tradeLabel": "Luyện đan",
    "tier": 2,
    "sub": 1,
    "rank": 9,
    "craftTierCap": 3,
    "effectId": "alchemyChance",
    "effectValue": 0.08,
    "effect": "+8% tỉ lệ thành đan",
    "desc": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
    "recipe": {
     "paper": "MAT-003",
     "ink": "INK-HG",
     "wood": "MAT-014",
     "paperCount": 2,
     "inkCount": 1,
     "woodCount": 1,
     "fee": "0.50 * F.price_ha(tier, sub)"
    }
   },
   "recipe": {
    "paper": "MAT-003",
    "ink": "INK-HG",
    "wood": "MAT-014",
    "paperCount": 2,
    "inkCount": 1,
    "woodCount": 1,
    "fee": "0.50 * F.price_ha(tier, sub)"
   },
   "tags": [
    "bi-tich-nghe",
    "dao-lo",
    "dan"
   ]
  },
  {
   "id": "man_nghe_dan_3",
   "code": "BT-NGHE-DAN-3",
   "name": "Ôn Lô Chân Kinh",
   "kind": "BT",
   "tier": 4,
   "sub": 2,
   "rank": 18,
   "quality": 3,
   "category": "Bí tịch",
   "effect": "DAN",
   "description": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
   "map": "Hạ Giới",
   "realm": "Hóa Thần",
   "grade": "Thiên phẩm",
   "originalName": "Ôn Lô Chân Kinh",
   "design": {
    "group": "bí tịch",
    "thể loại": "luyện đan",
    "công dụng": "+11% tỉ lệ thành đan",
    "tên bí tịch": "Ôn Lô Chân Kinh",
    "độ hiếm": "thiên",
    "yêu cầu học": "hóa thần",
    "nguồn gốc": "cửa hàng; chế tạo",
    "yêu cầu": "hóa thần",
    "mô tả": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
    "designId": "BT-NGHE-DAN-3"
   },
   "system2": {
    "school": "nghe",
    "trade": "dan",
    "tradeLabel": "Luyện đan",
    "tier": 4,
    "sub": 2,
    "rank": 18,
    "craftTierCap": 5,
    "effectId": "alchemyChance",
    "effectValue": 0.11,
    "effect": "+11% tỉ lệ thành đan",
    "desc": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
    "recipe": {
     "paper": "MAT-003",
     "ink": "INK-HG",
     "wood": "MAT-014",
     "paperCount": 2,
     "inkCount": 1,
     "woodCount": 1,
     "fee": "0.50 * F.price_ha(tier, sub)"
    }
   },
   "recipe": {
    "paper": "MAT-003",
    "ink": "INK-HG",
    "wood": "MAT-014",
    "paperCount": 2,
    "inkCount": 1,
    "woodCount": 1,
    "fee": "0.50 * F.price_ha(tier, sub)"
   },
   "tags": [
    "bi-tich-nghe",
    "dao-lo",
    "dan"
   ]
  },
  {
   "id": "man_nghe_dan_4",
   "code": "BT-NGHE-DAN-4",
   "name": "Cửu Chuyển Đan Kinh",
   "kind": "BT",
   "tier": 7,
   "sub": 3,
   "rank": 31,
   "quality": 4,
   "category": "Bí tịch",
   "effect": "DAN",
   "description": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
   "map": "Linh Giới",
   "realm": "Đại Thừa",
   "grade": "Thiên phẩm",
   "originalName": "Cửu Chuyển Đan Kinh",
   "design": {
    "group": "bí tịch",
    "thể loại": "luyện đan",
    "công dụng": "+14% tỉ lệ thành đan",
    "tên bí tịch": "Cửu Chuyển Đan Kinh",
    "độ hiếm": "thiên",
    "yêu cầu học": "đại thừa",
    "nguồn gốc": "cửa hàng; chế tạo",
    "yêu cầu": "đại thừa",
    "mô tả": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
    "designId": "BT-NGHE-DAN-4"
   },
   "system2": {
    "school": "nghe",
    "trade": "dan",
    "tradeLabel": "Luyện đan",
    "tier": 7,
    "sub": 3,
    "rank": 31,
    "craftTierCap": 8,
    "effectId": "alchemyChance",
    "effectValue": 0.14,
    "effect": "+14% tỉ lệ thành đan",
    "desc": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
    "recipe": {
     "paper": "MAT-035",
     "ink": "INK-LG",
     "wood": "MAT-026",
     "paperCount": 2,
     "inkCount": 1,
     "woodCount": 1,
     "fee": "0.50 * F.price_ha(tier, sub)"
    }
   },
   "recipe": {
    "paper": "MAT-035",
    "ink": "INK-LG",
    "wood": "MAT-026",
    "paperCount": 2,
    "inkCount": 1,
    "woodCount": 1,
    "fee": "0.50 * F.price_ha(tier, sub)"
   },
   "tags": [
    "bi-tich-nghe",
    "dao-lo",
    "dan"
   ]
  },
  {
   "id": "man_nghe_dan_5",
   "code": "BT-NGHE-DAN-5",
   "name": "Đạo Hỏa Đan Điển",
   "kind": "BT",
   "tier": 10,
   "sub": 4,
   "rank": 44,
   "quality": 5,
   "category": "Bí tịch",
   "effect": "DAN",
   "description": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
   "map": "Tiên Giới",
   "realm": "Kim Tiên",
   "grade": "Tiên phẩm",
   "originalName": "Đạo Hỏa Đan Điển",
   "design": {
    "group": "bí tịch",
    "thể loại": "luyện đan",
    "công dụng": "+17% tỉ lệ thành đan",
    "tên bí tịch": "Đạo Hỏa Đan Điển",
    "độ hiếm": "tiên",
    "yêu cầu học": "kim tiên",
    "nguồn gốc": "cửa hàng; chế tạo",
    "yêu cầu": "kim tiên",
    "mô tả": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
    "designId": "BT-NGHE-DAN-5"
   },
   "system2": {
    "school": "nghe",
    "trade": "dan",
    "tradeLabel": "Luyện đan",
    "tier": 10,
    "sub": 4,
    "rank": 44,
    "craftTierCap": 13,
    "effectId": "alchemyChance",
    "effectValue": 0.17,
    "effect": "+17% tỉ lệ thành đan",
    "desc": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
    "recipe": {
     "paper": "MAT-042",
     "ink": "INK-TG",
     "wood": "MAT-043",
     "paperCount": 2,
     "inkCount": 1,
     "woodCount": 1,
     "fee": "0.50 * F.price_ha(tier, sub)"
    }
   },
   "recipe": {
    "paper": "MAT-042",
    "ink": "INK-TG",
    "wood": "MAT-043",
    "paperCount": 2,
    "inkCount": 1,
    "woodCount": 1,
    "fee": "0.50 * F.price_ha(tier, sub)"
   },
   "tags": [
    "bi-tich-nghe",
    "dao-lo",
    "dan"
   ]
  },
  {
   "id": "man_nghe_khi_1",
   "code": "BT-NGHE-KHI-1",
   "name": "Lô Hỏa Sơ Giải",
   "kind": "BT",
   "tier": 0,
   "sub": 0,
   "rank": 0,
   "quality": 1,
   "category": "Bí tịch",
   "effect": "DAN",
   "description": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
   "map": "Hạ Giới",
   "realm": "Luyện Khí",
   "grade": "Phàm phẩm",
   "originalName": "Lô Hỏa Sơ Giải",
   "design": {
    "group": "bí tịch",
    "thể loại": "luyện pháp bảo",
    "công dụng": "-5% phí rèn",
    "tên bí tịch": "Lô Hỏa Sơ Giải",
    "độ hiếm": "phàm",
    "yêu cầu học": "luyện khí",
    "nguồn gốc": "cửa hàng; chế tạo",
    "yêu cầu": "luyện khí",
    "mô tả": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
    "designId": "BT-NGHE-KHI-1"
   },
   "system2": {
    "school": "nghe",
    "trade": "khi",
    "tradeLabel": "Luyện khí",
    "tier": 0,
    "sub": 0,
    "rank": 0,
    "craftTierCap": 1,
    "effectId": "forgeCost",
    "effectValue": -0.05,
    "effect": "-5% phí rèn",
    "desc": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
    "recipe": {
     "paper": "MAT-003",
     "ink": "INK-HG",
     "wood": "MAT-014",
     "paperCount": 2,
     "inkCount": 1,
     "woodCount": 1,
     "fee": "0.50 * F.price_ha(tier, sub)"
    }
   },
   "recipe": {
    "paper": "MAT-003",
    "ink": "INK-HG",
    "wood": "MAT-014",
    "paperCount": 2,
    "inkCount": 1,
    "woodCount": 1,
    "fee": "0.50 * F.price_ha(tier, sub)"
   },
   "tags": [
    "bi-tich-nghe",
    "dao-lo",
    "khi"
   ]
  },
  {
   "id": "man_nghe_khi_2",
   "code": "BT-NGHE-KHI-2",
   "name": "Tôi Phong Lục",
   "kind": "BT",
   "tier": 2,
   "sub": 1,
   "rank": 9,
   "quality": 2,
   "category": "Bí tịch",
   "effect": "DAN",
   "description": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Tôi Phong Lục",
   "design": {
    "group": "bí tịch",
    "thể loại": "luyện pháp bảo",
    "công dụng": "-10% phí rèn",
    "tên bí tịch": "Tôi Phong Lục",
    "độ hiếm": "huyền",
    "yêu cầu học": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "yêu cầu": "kết đan",
    "mô tả": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
    "designId": "BT-NGHE-KHI-2"
   },
   "system2": {
    "school": "nghe",
    "trade": "khi",
    "tradeLabel": "Luyện khí",
    "tier": 2,
    "sub": 1,
    "rank": 9,
    "craftTierCap": 3,
    "effectId": "forgeCost",
    "effectValue": -0.1,
    "effect": "-10% phí rèn",
    "desc": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
    "recipe": {
     "paper": "MAT-003",
     "ink": "INK-HG",
     "wood": "MAT-014",
     "paperCount": 2,
     "inkCount": 1,
     "woodCount": 1,
     "fee": "0.50 * F.price_ha(tier, sub)"
    }
   },
   "recipe": {
    "paper": "MAT-003",
    "ink": "INK-HG",
    "wood": "MAT-014",
    "paperCount": 2,
    "inkCount": 1,
    "woodCount": 1,
    "fee": "0.50 * F.price_ha(tier, sub)"
   },
   "tags": [
    "bi-tich-nghe",
    "dao-lo",
    "khi"
   ]
  },
  {
   "id": "man_nghe_khi_3",
   "code": "BT-NGHE-KHI-3",
   "name": "Khí Văn Chân Kinh",
   "kind": "BT",
   "tier": 4,
   "sub": 2,
   "rank": 18,
   "quality": 3,
   "category": "Bí tịch",
   "effect": "DAN",
   "description": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
   "map": "Hạ Giới",
   "realm": "Hóa Thần",
   "grade": "Thiên phẩm",
   "originalName": "Khí Văn Chân Kinh",
   "design": {
    "group": "bí tịch",
    "thể loại": "luyện pháp bảo",
    "công dụng": "-15% phí rèn",
    "tên bí tịch": "Khí Văn Chân Kinh",
    "độ hiếm": "thiên",
    "yêu cầu học": "hóa thần",
    "nguồn gốc": "cửa hàng; chế tạo",
    "yêu cầu": "hóa thần",
    "mô tả": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
    "designId": "BT-NGHE-KHI-3"
   },
   "system2": {
    "school": "nghe",
    "trade": "khi",
    "tradeLabel": "Luyện khí",
    "tier": 4,
    "sub": 2,
    "rank": 18,
    "craftTierCap": 5,
    "effectId": "forgeCost",
    "effectValue": -0.15,
    "effect": "-15% phí rèn",
    "desc": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
    "recipe": {
     "paper": "MAT-003",
     "ink": "INK-HG",
     "wood": "MAT-014",
     "paperCount": 2,
     "inkCount": 1,
     "woodCount": 1,
     "fee": "0.50 * F.price_ha(tier, sub)"
    }
   },
   "recipe": {
    "paper": "MAT-003",
    "ink": "INK-HG",
    "wood": "MAT-014",
    "paperCount": 2,
    "inkCount": 1,
    "woodCount": 1,
    "fee": "0.50 * F.price_ha(tier, sub)"
   },
   "tags": [
    "bi-tich-nghe",
    "dao-lo",
    "khi"
   ]
  },
  {
   "id": "man_nghe_khi_4",
   "code": "BT-NGHE-KHI-4",
   "name": "Thiên Công Khí Điển",
   "kind": "BT",
   "tier": 7,
   "sub": 3,
   "rank": 31,
   "quality": 4,
   "category": "Bí tịch",
   "effect": "DAN",
   "description": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
   "map": "Linh Giới",
   "realm": "Đại Thừa",
   "grade": "Thiên phẩm",
   "originalName": "Thiên Công Khí Điển",
   "design": {
    "group": "bí tịch",
    "thể loại": "luyện pháp bảo",
    "công dụng": "-20% phí rèn",
    "tên bí tịch": "Thiên Công Khí Điển",
    "độ hiếm": "thiên",
    "yêu cầu học": "đại thừa",
    "nguồn gốc": "cửa hàng; chế tạo",
    "yêu cầu": "đại thừa",
    "mô tả": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
    "designId": "BT-NGHE-KHI-4"
   },
   "system2": {
    "school": "nghe",
    "trade": "khi",
    "tradeLabel": "Luyện khí",
    "tier": 7,
    "sub": 3,
    "rank": 31,
    "craftTierCap": 8,
    "effectId": "forgeCost",
    "effectValue": -0.2,
    "effect": "-20% phí rèn",
    "desc": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
    "recipe": {
     "paper": "MAT-035",
     "ink": "INK-LG",
     "wood": "MAT-026",
     "paperCount": 2,
     "inkCount": 1,
     "woodCount": 1,
     "fee": "0.50 * F.price_ha(tier, sub)"
    }
   },
   "recipe": {
    "paper": "MAT-035",
    "ink": "INK-LG",
    "wood": "MAT-026",
    "paperCount": 2,
    "inkCount": 1,
    "woodCount": 1,
    "fee": "0.50 * F.price_ha(tier, sub)"
   },
   "tags": [
    "bi-tich-nghe",
    "dao-lo",
    "khi"
   ]
  },
  {
   "id": "man_nghe_khi_5",
   "code": "BT-NGHE-KHI-5",
   "name": "Đạo Lô Hỗn Nguyên",
   "kind": "BT",
   "tier": 10,
   "sub": 4,
   "rank": 44,
   "quality": 5,
   "category": "Bí tịch",
   "effect": "DAN",
   "description": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
   "map": "Tiên Giới",
   "realm": "Kim Tiên",
   "grade": "Tiên phẩm",
   "originalName": "Đạo Lô Hỗn Nguyên",
   "design": {
    "group": "bí tịch",
    "thể loại": "luyện pháp bảo",
    "công dụng": "-25% phí rèn",
    "tên bí tịch": "Đạo Lô Hỗn Nguyên",
    "độ hiếm": "tiên",
    "yêu cầu học": "kim tiên",
    "nguồn gốc": "cửa hàng; chế tạo",
    "yêu cầu": "kim tiên",
    "mô tả": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
    "designId": "BT-NGHE-KHI-5"
   },
   "system2": {
    "school": "nghe",
    "trade": "khi",
    "tradeLabel": "Luyện khí",
    "tier": 10,
    "sub": 4,
    "rank": 44,
    "craftTierCap": 13,
    "effectId": "forgeCost",
    "effectValue": -0.25,
    "effect": "-25% phí rèn",
    "desc": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
    "recipe": {
     "paper": "MAT-042",
     "ink": "INK-TG",
     "wood": "MAT-043",
     "paperCount": 2,
     "inkCount": 1,
     "woodCount": 1,
     "fee": "0.50 * F.price_ha(tier, sub)"
    }
   },
   "recipe": {
    "paper": "MAT-042",
    "ink": "INK-TG",
    "wood": "MAT-043",
    "paperCount": 2,
    "inkCount": 1,
    "woodCount": 1,
    "fee": "0.50 * F.price_ha(tier, sub)"
   },
   "tags": [
    "bi-tich-nghe",
    "dao-lo",
    "khi"
   ]
  },
  {
   "id": "man_nghe_phu_1",
   "code": "BT-NGHE-PHU-1",
   "name": "Phù Văn Nhập Môn",
   "kind": "BT",
   "tier": 0,
   "sub": 0,
   "rank": 0,
   "quality": 1,
   "category": "Bí tịch",
   "effect": "DAN",
   "description": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
   "map": "Hạ Giới",
   "realm": "Luyện Khí",
   "grade": "Phàm phẩm",
   "originalName": "Phù Văn Nhập Môn",
   "design": {
    "group": "bí tịch",
    "thể loại": "vẽ phù lục",
    "công dụng": "+3% tỉ lệ thành phù",
    "tên bí tịch": "Phù Văn Nhập Môn",
    "độ hiếm": "phàm",
    "yêu cầu học": "luyện khí",
    "nguồn gốc": "cửa hàng; chế tạo",
    "yêu cầu": "luyện khí",
    "mô tả": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
    "designId": "BT-NGHE-PHU-1"
   },
   "system2": {
    "school": "nghe",
    "trade": "phu",
    "tradeLabel": "Vẽ phù",
    "tier": 0,
    "sub": 0,
    "rank": 0,
    "craftTierCap": 1,
    "effectId": "talismanChance",
    "effectValue": 0.03,
    "effect": "+3% tỉ lệ thành phù",
    "desc": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
    "recipe": {
     "paper": "MAT-003",
     "ink": "INK-HG",
     "wood": "MAT-014",
     "paperCount": 2,
     "inkCount": 1,
     "woodCount": 1,
     "fee": "0.50 * F.price_ha(tier, sub)"
    }
   },
   "recipe": {
    "paper": "MAT-003",
    "ink": "INK-HG",
    "wood": "MAT-014",
    "paperCount": 2,
    "inkCount": 1,
    "woodCount": 1,
    "fee": "0.50 * F.price_ha(tier, sub)"
   },
   "tags": [
    "bi-tich-nghe",
    "dao-lo",
    "phu"
   ]
  },
  {
   "id": "man_nghe_phu_2",
   "code": "BT-NGHE-PHU-2",
   "name": "Chu Sa Bút Pháp",
   "kind": "BT",
   "tier": 2,
   "sub": 1,
   "rank": 9,
   "quality": 2,
   "category": "Bí tịch",
   "effect": "DAN",
   "description": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
   "map": "Hạ Giới",
   "realm": "Kết Đan",
   "grade": "Huyền phẩm",
   "originalName": "Chu Sa Bút Pháp",
   "design": {
    "group": "bí tịch",
    "thể loại": "vẽ phù lục",
    "công dụng": "+6% tỉ lệ thành phù, -5% mực",
    "tên bí tịch": "Chu Sa Bút Pháp",
    "độ hiếm": "huyền",
    "yêu cầu học": "kết đan",
    "nguồn gốc": "cửa hàng; chế tạo",
    "yêu cầu": "kết đan",
    "mô tả": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
    "designId": "BT-NGHE-PHU-2"
   },
   "system2": {
    "school": "nghe",
    "trade": "phu",
    "tradeLabel": "Vẽ phù",
    "tier": 2,
    "sub": 1,
    "rank": 9,
    "craftTierCap": 3,
    "effectId": "talismanChance",
    "effectValue": 0.06,
    "effect": "+6% tỉ lệ thành phù, -5% mực",
    "desc": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
    "recipe": {
     "paper": "MAT-003",
     "ink": "INK-HG",
     "wood": "MAT-014",
     "paperCount": 2,
     "inkCount": 1,
     "woodCount": 1,
     "fee": "0.50 * F.price_ha(tier, sub)"
    }
   },
   "recipe": {
    "paper": "MAT-003",
    "ink": "INK-HG",
    "wood": "MAT-014",
    "paperCount": 2,
    "inkCount": 1,
    "woodCount": 1,
    "fee": "0.50 * F.price_ha(tier, sub)"
   },
   "tags": [
    "bi-tich-nghe",
    "dao-lo",
    "phu"
   ]
  },
  {
   "id": "man_nghe_phu_3",
   "code": "BT-NGHE-PHU-3",
   "name": "Linh Văn Trấn Pháp",
   "kind": "BT",
   "tier": 4,
   "sub": 2,
   "rank": 18,
   "quality": 3,
   "category": "Bí tịch",
   "effect": "DAN",
   "description": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
   "map": "Hạ Giới",
   "realm": "Hóa Thần",
   "grade": "Thiên phẩm",
   "originalName": "Linh Văn Trấn Pháp",
   "design": {
    "group": "bí tịch",
    "thể loại": "vẽ phù lục",
    "công dụng": "+9% tỉ lệ thành phù, -10% mực",
    "tên bí tịch": "Linh Văn Trấn Pháp",
    "độ hiếm": "thiên",
    "yêu cầu học": "hóa thần",
    "nguồn gốc": "cửa hàng; chế tạo",
    "yêu cầu": "hóa thần",
    "mô tả": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
    "designId": "BT-NGHE-PHU-3"
   },
   "system2": {
    "school": "nghe",
    "trade": "phu",
    "tradeLabel": "Vẽ phù",
    "tier": 4,
    "sub": 2,
    "rank": 18,
    "craftTierCap": 5,
    "effectId": "talismanChance",
    "effectValue": 0.09,
    "effect": "+9% tỉ lệ thành phù, -10% mực",
    "desc": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
    "recipe": {
     "paper": "MAT-003",
     "ink": "INK-HG",
     "wood": "MAT-014",
     "paperCount": 2,
     "inkCount": 1,
     "woodCount": 1,
     "fee": "0.50 * F.price_ha(tier, sub)"
    }
   },
   "recipe": {
    "paper": "MAT-003",
    "ink": "INK-HG",
    "wood": "MAT-014",
    "paperCount": 2,
    "inkCount": 1,
    "woodCount": 1,
    "fee": "0.50 * F.price_ha(tier, sub)"
   },
   "tags": [
    "bi-tich-nghe",
    "dao-lo",
    "phu"
   ]
  },
  {
   "id": "man_nghe_phu_4",
   "code": "BT-NGHE-PHU-4",
   "name": "Thiên Cương Phù Điển",
   "kind": "BT",
   "tier": 7,
   "sub": 3,
   "rank": 31,
   "quality": 4,
   "category": "Bí tịch",
   "effect": "DAN",
   "description": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
   "map": "Linh Giới",
   "realm": "Đại Thừa",
   "grade": "Thiên phẩm",
   "originalName": "Thiên Cương Phù Điển",
   "design": {
    "group": "bí tịch",
    "thể loại": "vẽ phù lục",
    "công dụng": "+12% tỉ lệ thành phù, -15% mực, +1 phù/mẻ",
    "tên bí tịch": "Thiên Cương Phù Điển",
    "độ hiếm": "thiên",
    "yêu cầu học": "đại thừa",
    "nguồn gốc": "cửa hàng; chế tạo",
    "yêu cầu": "đại thừa",
    "mô tả": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
    "designId": "BT-NGHE-PHU-4"
   },
   "system2": {
    "school": "nghe",
    "trade": "phu",
    "tradeLabel": "Vẽ phù",
    "tier": 7,
    "sub": 3,
    "rank": 31,
    "craftTierCap": 8,
    "effectId": "talismanChance",
    "effectValue": 0.12,
    "effect": "+12% tỉ lệ thành phù, -15% mực, +1 phù/mẻ",
    "desc": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
    "recipe": {
     "paper": "MAT-035",
     "ink": "INK-LG",
     "wood": "MAT-026",
     "paperCount": 2,
     "inkCount": 1,
     "woodCount": 1,
     "fee": "0.50 * F.price_ha(tier, sub)"
    }
   },
   "recipe": {
    "paper": "MAT-035",
    "ink": "INK-LG",
    "wood": "MAT-026",
    "paperCount": 2,
    "inkCount": 1,
    "woodCount": 1,
    "fee": "0.50 * F.price_ha(tier, sub)"
   },
   "tags": [
    "bi-tich-nghe",
    "dao-lo",
    "phu"
   ]
  },
  {
   "id": "man_nghe_phu_5",
   "code": "BT-NGHE-PHU-5",
   "name": "Đạo Văn Chân Kinh",
   "kind": "BT",
   "tier": 10,
   "sub": 4,
   "rank": 44,
   "quality": 5,
   "category": "Bí tịch",
   "effect": "DAN",
   "description": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
   "map": "Tiên Giới",
   "realm": "Kim Tiên",
   "grade": "Tiên phẩm",
   "originalName": "Đạo Văn Chân Kinh",
   "design": {
    "group": "bí tịch",
    "thể loại": "vẽ phù lục",
    "công dụng": "+15% tỉ lệ thành phù, -20% mực, +2 phù/mẻ",
    "tên bí tịch": "Đạo Văn Chân Kinh",
    "độ hiếm": "tiên",
    "yêu cầu học": "kim tiên",
    "nguồn gốc": "cửa hàng; chế tạo",
    "yêu cầu": "kim tiên",
    "mô tả": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
    "designId": "BT-NGHE-PHU-5"
   },
   "system2": {
    "school": "nghe",
    "trade": "phu",
    "tradeLabel": "Vẽ phù",
    "tier": 10,
    "sub": 4,
    "rank": 44,
    "craftTierCap": 13,
    "effectId": "talismanChance",
    "effectValue": 0.15,
    "effect": "+15% tỉ lệ thành phù, -20% mực, +2 phù/mẻ",
    "desc": "Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.",
    "recipe": {
     "paper": "MAT-042",
     "ink": "INK-TG",
     "wood": "MAT-043",
     "paperCount": 2,
     "inkCount": 1,
     "woodCount": 1,
     "fee": "0.50 * F.price_ha(tier, sub)"
    }
   },
   "recipe": {
    "paper": "MAT-042",
    "ink": "INK-TG",
    "wood": "MAT-043",
    "paperCount": 2,
    "inkCount": 1,
    "woodCount": 1,
    "fee": "0.50 * F.price_ha(tier, sub)"
   },
   "tags": [
    "bi-tich-nghe",
    "dao-lo",
    "phu"
   ]
  }
 ],
 "SETS": [
  {
   "id": "set_dao_van_tam_dinh_an",
   "name": "Văn Tâm Định Ấn",
   "branchId": "nho",
   "equipmentCodes": [
    "EQ-DL-001",
    "EQ-DL-002",
    "EQ-DL-003",
    "EQ-DL-004"
   ],
   "bonuses": [
    {
     "id": "eff_set_van_tam_dinh_an_2",
     "count": 2,
     "minQuality": 1,
     "description": "Linh lực tối đa +6%.",
     "modifiers": [
      {
       "affixId": "aff_dao_max_mp",
       "value": 0.06
      }
     ]
    },
    {
     "id": "eff_set_van_tam_dinh_an_4",
     "count": 4,
     "minQuality": 2,
     "stateId": "st_set_van_tam_dinh_an",
     "description": "Văn Mạch: ngoại tu công kích có trả linh lực và gây sát thương thật nhận 1 Văn Mạch, tối đa 2. Khi có 2 tầng, lần thi triển ngoại tu công kích tiếp theo tiêu cả 2 tầng ngay lúc ra chiêu, tăng 20% sát thương chính và hoàn 20% linh lực thực trả. Lần tiêu tầng không tạo tầng mới; trượt vẫn mất tầng nhưng không được hoàn linh lực.",
     "parameters": {
      "maxStacks": 2,
      "primaryDamageBonus": 0.2,
      "paidMpRefund": 0.2,
      "empoweredActionRecharges": false
     }
    }
   ],
   "path": "phap",
   "bodyOnly": false
  },
  {
   "id": "set_dao_tram_ngan_quy_kiem",
   "name": "Trầm Ngân Quy Kiếm",
   "branchId": "kiem",
   "equipmentCodes": [
    "EQ-DL-005",
    "EQ-DL-006",
    "EQ-DL-007",
    "EQ-DL-008"
   ],
   "bonuses": [
    {
     "id": "eff_set_tram_ngan_quy_kiem_2",
     "count": 2,
     "minQuality": 1,
     "description": "Bạo kích +3 điểm phần trăm.",
     "modifiers": [
      {
       "affixId": "aff_dao_crit",
       "value": 0.03
      }
     ]
    },
    {
     "id": "eff_set_tram_ngan_quy_kiem_4",
     "count": 4,
     "minQuality": 2,
     "stateId": "st_set_tram_ngan_quy_kiem",
     "description": "Quy Kiếm: mỗi ngoại tu công kích chính đánh trúng tạo 1 Kiếm Ngân trên mục tiêu, tối đa 2, hết sau 3 hành động của bản thân nếu không được làm mới. Đánh thường khi mục tiêu có 2 tầng tiêu cả 2 để thêm một kiếm khí bằng 0,45 × D0. Đòn phụ không bạo kích, hút máu hoặc tạo Kiếm Ngân. Đổi mục tiêu xóa tầng.",
     "parameters": {
      "maxStacks": 2,
      "markOwnActions": 3,
      "followupCoefficient": 0.45,
      "consumer": "basic_attack"
     }
    }
   ],
   "path": "phap",
   "bodyOnly": false
  },
  {
   "id": "set_dao_on_lo_duong_mach",
   "name": "Ôn Lô Dưỡng Mạch",
   "branchId": "dan",
   "equipmentCodes": [
    "EQ-DL-009",
    "EQ-DL-010",
    "EQ-DL-011",
    "EQ-DL-012"
   ],
   "bonuses": [
    {
     "id": "eff_set_on_lo_duong_mach_2",
     "count": 2,
     "minQuality": 1,
     "description": "Hiệu lực hồi phục +8%.",
     "modifiers": [
      {
       "affixId": "aff_dao_healing",
       "value": 0.08
      }
     ]
    },
    {
     "id": "eff_set_on_lo_duong_mach_4",
     "count": 4,
     "minQuality": 2,
     "stateId": "st_set_on_lo_duong_mach",
     "description": "Dư Dược: hồi HP trực tiếp từ ngoại tu hoặc một lần dùng đan có thể chuyển 25% phần hồi dư thành khiên. Mỗi hành động tạo tối đa 4% HP tối đa, tổng khiên Dư Dược tối đa 8% HP, tồn tại 2 hành động của bản thân. Làm mới lượng khiên theo trần và đặt lại hạn khi có hồi dư mới. Hồi định kỳ, hút máu, hồi MP và khiên tự vỡ không kích hoạt.",
     "parameters": {
      "overhealConversion": 0.25,
      "perActionShieldHpCap": 0.04,
      "totalShieldHpCap": 0.08,
      "shieldOwnActions": 2
     }
    }
   ],
   "path": "phap",
   "bodyOnly": false
  },
  {
   "id": "set_dao_luu_huyen_hoi_am",
   "name": "Lưu Huyền Hồi Âm",
   "branchId": "cam_tu",
   "equipmentCodes": [
    "EQ-DL-013",
    "EQ-DL-014",
    "EQ-DL-015",
    "EQ-DL-016"
   ],
   "bonuses": [
    {
     "id": "eff_set_luu_huyen_hoi_am_2",
     "count": 2,
     "minQuality": 1,
     "description": "Né tránh +3 điểm phần trăm.",
     "modifiers": [
      {
       "affixId": "aff_dao_dodge",
       "value": 0.03
      }
     ]
    },
    {
     "id": "eff_set_luu_huyen_hoi_am_4",
     "count": 4,
     "minQuality": 2,
     "stateId": "st_set_luu_huyen_hoi_am",
     "description": "Hồi Âm: ghép một hành động công thành công với một hành động thủ hữu ích theo bất kỳ thứ tự nào để hồi 2% HP và 2% MP. Công là đánh thường/ngoại tu gây mất HP hoặc khiên thật; thủ là thủ thế thực sự giảm sát thương HP, hoặc ngoại tu hồi được HP thật. Mỗi hành động chỉ thuộc một cặp, tối đa 1 lần mỗi 2 hành động và 5 lần/trận. Ghép lặp cùng nhóm thay lượt đầu; quá 2 hành động không ghép được thì xóa lượt đầu. Dùng vật phẩm không tạo cặp.",
     "parameters": {
      "healHpPct": 0.02,
      "restoreMpPct": 0.02,
      "minActionGap": 2,
      "maxProcsPerBattle": 5,
      "pairWindowOwnActions": 2
     }
    }
   ],
   "path": "phap",
   "bodyOnly": false
  },
  {
   "id": "set_dao_quy_nhac_kim_than",
   "name": "Quy Nhạc Kim Thân",
   "branchId": "kim_than",
   "equipmentCodes": [
    "EQ-DL-017",
    "EQ-DL-018",
    "EQ-DL-019",
    "EQ-DL-020"
   ],
   "bonuses": [
    {
     "id": "eff_set_quy_nhac_kim_than_2",
     "count": 2,
     "minQuality": 1,
     "description": "Giảm sát thương bổ sung 3%, ghép nhân với giảm 8% vốn có.",
     "modifiers": [
      {
       "affixId": "aff_dao_damage_reduction",
       "value": 0.03
      }
     ]
    },
    {
     "id": "eff_set_quy_nhac_kim_than_4",
     "count": 4,
     "minQuality": 2,
     "stateId": "st_set_quy_nhac_kim_than",
     "description": "Tàng Kình: đòn địch làm mất HP khi đang thủ thế cho phép giữ 20% phần sát thương được riêng thủ thế ngăn lại. Giữ tối đa 8% HP tối đa, mỗi hành động nhận thêm tối đa 6% HP. Đánh thường/ngoại tu công kích tiếp theo tiêu lượng giữ để gây thêm min(lượng giữ, 0,60 × D0). Không bạo kích, hút máu hoặc tạo lại Tàng Kình; không chống đỡ được đòn chí mạng bằng cơ chế này.",
     "parameters": {
      "preventedDamageStore": 0.2,
      "perActionStoredHpCap": 0.06,
      "totalStoredHpCap": 0.08,
      "releaseD0Cap": 0.6
     }
    }
   ],
   "path": "the",
   "bodyOnly": true
  },
  {
   "id": "set_dao_doan_nhac_ba_the",
   "name": "Đoạn Nhạc Bá Thể",
   "branchId": "ba_the",
   "equipmentCodes": [
    "EQ-DL-021",
    "EQ-DL-022",
    "EQ-DL-023",
    "EQ-DL-024"
   ],
   "bonuses": [
    {
     "id": "eff_set_doan_nhac_ba_the_2",
     "count": 2,
     "minQuality": 1,
     "description": "Xuyên phòng thủ +4 điểm phần trăm.",
     "modifiers": [
      {
       "affixId": "aff_dao_penetration",
       "value": 0.04
      }
     ]
    },
    {
     "id": "eff_set_doan_nhac_ba_the_4",
     "count": 4,
     "minQuality": 2,
     "stateId": "st_set_doan_nhac_ba_the",
     "description": "Phá Nhạc: hai hành động công liên tiếp gây sát thương thật chuẩn bị Phá Nhạc cho ngoại tu công kích kế tiếp. Lần đó tăng 10% sát thương chính và xuyên thêm 8 điểm phần trăm phòng thủ, rồi xóa chuỗi; không tự tính là hành động đầu của chuỗi mới. Hạn chờ 2 hành động của bản thân; hành động không công xóa cả chuỗi và thế đã chuẩn bị.",
     "parameters": {
      "requiredAttacks": 2,
      "primaryDamageBonus": 0.1,
      "penetrationBonus": 0.08,
      "readyOwnActions": 2,
      "consumer": "attack_manual",
      "refreshReadyTimer": false
     }
    }
   ],
   "path": "the",
   "bodyOnly": true
  },
  {
   "id": "set_dao_vo_tung_luu_anh",
   "name": "Vô Tung Lưu Ảnh",
   "branchId": "huyen_anh",
   "equipmentCodes": [
    "EQ-DL-025",
    "EQ-DL-026",
    "EQ-DL-027",
    "EQ-DL-028"
   ],
   "bonuses": [
    {
     "id": "eff_set_vo_tung_luu_anh_2",
     "count": 2,
     "minQuality": 1,
     "description": "Xác suất liên kích tự nhiên +4 điểm phần trăm; hệ số cơ bản vẫn 0,45.",
     "modifiers": [],
     "parameters": {
      "comboChanceBonus": 0.04
     }
    },
    {
     "id": "eff_set_vo_tung_luu_anh_4",
     "count": 4,
     "minQuality": 2,
     "stateId": "st_set_vo_tung_luu_anh",
     "description": "Ảnh Dư: né thành công một đòn trực tiếp tạo 1 Ảnh Dư, tối đa 1, tồn tại 2 hành động của bản thân; hồi nội tại 3 hành động từ lúc tạo. Công kích chính kế tiếp tiêu Ảnh Dư ngay khi ra chiêu. Nếu trúng, có đúng một ảnh thân hệ số 0,30 × D0 thay cho lần gieo liên kích tự nhiên của hành động đó. Nếu đồng thời có đan bảo đảm ảnh thân, chỉ dùng hệ số bảo đảm lớn nhất và tiêu cả hai quyền bảo đảm; không gieo thêm liên kích.",
     "parameters": {
      "maxStacks": 1,
      "chargeOwnActions": 2,
      "internalCooldownOwnActions": 3,
      "guaranteedFollowup": 0.3,
      "replacesNaturalCombo": true
     }
    }
   ],
   "path": "the",
   "bodyOnly": true
  },
  {
   "id": "set_dao_tang_no_huyet_chien",
   "name": "Tàng Nộ Huyết Chiến",
   "branchId": "cuong_bao_chien_the",
   "equipmentCodes": [
    "EQ-DL-029",
    "EQ-DL-030",
    "EQ-DL-031",
    "EQ-DL-032"
   ],
   "bonuses": [
    {
     "id": "eff_set_tang_no_huyet_chien_2",
     "count": 2,
     "minQuality": 1,
     "description": "Hút máu +1 điểm phần trăm; giữ trần hồi 2% HP tối đa mỗi hành động.",
     "modifiers": [
      {
       "affixId": "aff_dao_lifesteal",
       "value": 0.01
      }
     ]
    },
    {
     "id": "eff_set_tang_no_huyet_chien_4",
     "count": 4,
     "minQuality": 2,
     "stateId": "st_set_tang_no_huyet_chien",
     "description": "Tàng Nộ: ở đầu hành động khi còn sống và HP không quá 35%, nhận khiên bằng 8% HP tối đa trong 2 hành động và tăng 15% sát thương cho công kích chính kế tiếp trong 2 hành động. Mỗi trận đúng 1 lần. Không hồi HP, không hồi sinh, không đặt lại khi tháo đồ, đổi mục tiêu hoặc tải lại.",
     "parameters": {
      "triggerHpAtMost": 0.35,
      "shieldHpPct": 0.08,
      "shieldOwnActions": 2,
      "nextPrimaryDamageBonus": 0.15,
      "bonusOwnActions": 2,
      "maxProcsPerBattle": 1
     }
    }
   ],
   "path": "the",
   "bodyOnly": true
  }
 ],
 "AFFIXES": [
  {
   "id": "aff_dao_manual_damage",
   "label": "Uy lực ngoại tu công kích",
   "unit": "ratio",
   "rule": "Cộng vào nhóm tăng sát thương mới; chỉ hành động chính, không áp cho Ma kỹ."
  },
  {
   "id": "aff_dao_control_duration",
   "label": "Giảm thời gian khống chế",
   "unit": "ratio",
   "rule": "Nhân với các nguồn giảm thời gian hiện có; không tạo miễn nhiễm."
  },
  {
   "id": "aff_dao_max_mp",
   "label": "Linh lực tối đa",
   "unit": "ratio",
   "rule": "Cộng trong nhóm trang bị rồi nhân với linh lực nền theo pipeline hiện tại."
  },
  {
   "id": "aff_dao_manual_cost",
   "label": "Giảm tiêu hao ngoại tu",
   "unit": "ratio",
   "rule": "Nhân sau hệ số tiêu hao của nhánh; không hoàn quá linh lực thực trả."
  },
  {
   "id": "aff_dao_crit_damage",
   "label": "Sát thương bạo kích",
   "unit": "multiplier_points",
   "rule": "Cộng vào CRIT_DMG, ví dụ 0.04 đổi 1.50 thành 1.54."
  },
  {
   "id": "aff_dao_dodge",
   "label": "Né tránh",
   "unit": "probability_points",
   "rule": "Cộng điểm phần trăm trước trần né 60% hiện có."
  },
  {
   "id": "aff_dao_crit",
   "label": "Bạo kích",
   "unit": "probability_points",
   "rule": "Cộng điểm phần trăm trước trần bạo 75% hiện có."
  },
  {
   "id": "aff_dao_penetration",
   "label": "Xuyên phòng thủ",
   "unit": "probability_points",
   "rule": "Cộng trước trần xuyên phòng thủ hiện có; thêm trần riêng cho nội dung mới."
  },
  {
   "id": "aff_dao_healing",
   "label": "Hiệu lực hồi phục",
   "unit": "ratio",
   "rule": "Cộng nhóm trang bị; tôn trọng trần hồi theo từng hành động."
  },
  {
   "id": "aff_dao_shield_gain",
   "label": "Lượng hộ thuẫn tạo ra",
   "unit": "ratio",
   "rule": "Chỉ tăng lượng khiên được tạo; không kéo dài thời gian hoặc tự tái tạo."
  },
  {
   "id": "aff_dao_alchemy_chance",
   "label": "Xác suất thành đan",
   "unit": "probability_points",
   "rule": "Chụp lúc xếp mẻ; không vượt xác suất thành đan 95%."
  },
  {
   "id": "aff_dao_control_resist",
   "label": "Kháng choáng/đóng băng",
   "unit": "probability_points",
   "rule": "Cộng vào xác suất kháng của nhánh; không áp cho mọi loại trạng thái."
  },
  {
   "id": "aff_dao_damage_reduction",
   "label": "Giảm sát thương bổ sung",
   "unit": "ratio",
   "rule": "Gộp theo 1-tích(1-nguồn), sau đó giới hạn nhóm mới ở 15%."
  },
  {
   "id": "aff_dao_combo_multiplier",
   "label": "Uy lực liên kích tự nhiên",
   "unit": "multiplier_points",
   "rule": "Chỉ cộng hệ số liên kích vốn có của Huyễn Ảnh; không tăng số đòn."
  },
  {
   "id": "aff_dao_lifesteal",
   "label": "Hút máu",
   "unit": "ratio",
   "rule": "Cộng tỷ lệ hút máu nhưng giữ trần 2% HP tối đa mỗi hành động của Cuồng Bạo."
  },
  {
   "id": "aff_dao_low_hp_damage",
   "label": "Sát thương khi HP không quá 35%",
   "unit": "ratio",
   "rule": "Chụp HP trước hành động; thuộc nhóm tăng sát thương mới."
  }
 ],
 "SHARED_PILLS": [
  {
   "code": "PILL-018",
   "name": "Tử Hồn Đan",
   "tier": 2,
   "effect": "HOI_HP",
   "recipe": {
    "herbs": {
     "HERB-023": 2,
     "HERB-024": 2
    }
   },
   "sourceId": "src_legacy_catalog",
   "policy": "Giữ toàn bộ công thức F.dan_effect và cách dùng hiện hành, không áp bảng tinh thuần mới."
  },
  {
   "code": "PILL-009",
   "name": "Hồng Liên Đan",
   "tier": 0,
   "effect": "HOI_MP",
   "recipe": {
    "herbs": {
     "HERB-003": 2,
     "HERB-004": 2
    }
   },
   "sourceId": "src_legacy_catalog",
   "policy": "Giữ toàn bộ công thức F.dan_effect và cách dùng hiện hành, không áp bảng tinh thuần mới."
  },
  {
   "code": "PILL-013",
   "name": "Xích Hỏa Đan",
   "tier": 1,
   "effect": "GIAI_DOC",
   "recipe": {
    "herbs": {
     "HERB-011": 2,
     "HERB-012": 2
    }
   },
   "sourceId": "src_legacy_catalog",
   "policy": "Giữ toàn bộ công thức F.dan_effect và cách dùng hiện hành, không áp bảng tinh thuần mới."
  },
  {
   "code": "PILL-017",
   "name": "Hàn Nguyệt Đan",
   "tier": 2,
   "effect": "KIEP",
   "recipe": {
    "herbs": {
     "HERB-021": 2,
     "HERB-022": 2
    }
   },
   "sourceId": "src_legacy_catalog",
   "policy": "Giữ toàn bộ công thức F.dan_effect và cách dùng hiện hành, không áp bảng tinh thuần mới."
  }
 ]
};
root.HU_ITEM_SYSTEM_2 = API;
export default API;
export { API as 'module.exports' };
