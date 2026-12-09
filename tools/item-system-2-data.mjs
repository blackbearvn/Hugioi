// Dữ liệu thiết kế Hệ thống vật phẩm 2.0 — chỉ là dữ liệu thiết kế, không nạp runtime.
// Chạy: node tools/build-item-system-2.mjs

export const QUALITY_LABELS = ['Hạ', 'Trung', 'Thượng', 'Cực', 'Tuyệt'];
export const QUALITY_POWER = [1.0, 1.12, 1.25, 1.38, 1.5];
export const QUALITY_POTENCY = [1.0, 1.1, 1.22, 1.36, 1.5];
export const AFFINITY = Object.freeze({
  matching: { multiplier: 1.0, mpCost: 1.0, ultimate: true, label: 'Đúng nhánh' },
  samePath: { multiplier: 0.85, mpCost: 1.1, ultimate: true, label: 'Cùng đạo lộ, khác nhánh' },
  opposite: { multiplier: 0.6, mpCost: 1.25, ultimate: false, label: 'Khác đạo lộ' },
  generic: { multiplier: 0.9, mpCost: 1.05, ultimate: true, label: 'Sách dùng chung' }
});
export const POWER_MODEL = Object.freeze({
  formula: 'Power = Q(sub) × M(mastery) × T(tier) × A(affinity)',
  quality: QUALITY_POWER,
  mastery: 'M = 0.50 + 0.50 × mastery',
  tierMismatch: 'T = 0.5 ^ max(0, realm - book.tier)',
  affinity: AFFINITY,
  damage: 'Hệ số cuối = 1 + (hệ số gốc - 1) × Power',
  heal: 'Lượng hồi = hệ số gốc × Power, trần 35% HP tối đa mỗi lần',
  guard: 'Giá trị thủ = hệ số gốc × Power, trần 50% DEF',
  evade: 'Né = hệ số gốc × Power, trần 60% tổng né',
  mp: 'MP = hệ số gốc × (1 + 0.10 × tầng) × affinity.mpCost, trần 45% MP tối đa',
  cooldown: 'Hồi chiêu = hệ số gốc + 1 giây mỗi tầng; trần giảm hồi chiêu 30%'
});
export const CAPS = Object.freeze({
  critTotal: 0.75,
  alchemyChance: 0.95,
  damageMultiplier: 4.0,
  healPerCast: 0.35,
  guardOfDef: 0.5,
  evadeTotal: 0.6,
  mpCost: 0.45,
  ultimatePerBattle: 1,
  lifestealPerAction: 0.02,
  newDamageReductionGroup: 0.15,
  cooldownReduction: 0.3,
  manualPower: 1.5,
  pillHealInstant: 0.3,
  pillHealPeriodic: 0.1,
  pillShield: 0.25,
  pillDamageBonus: 0.35,
  pillPenEquipment: 0.14,
  pillPenPill: 0.08
});

// Shared by both builders: policy is declarative and cannot depend on saved state.
export const POLICY = Object.freeze({
  maxForgeQuality: 3,
  enlightenment: {
    // First existing same-tier MAT; endgame keeps the named Đạo Tâm Mảnh sink.
    catalystByTier: { 0: 'MAT-001', 1: 'MAT-005', 2: 'MAT-009', 3: 'MAT-012',
      4: 'MAT-016', 5: 'MAT-019', 6: 'MAT-023', 7: 'MAT-026', 8: 'MAT-031',
      9: 'MAT-035', 10: 'MAT-037', 11: 'MAT-041', 12: 'MAT-044', 13: 'MAT-052' },
    catalystCount: 1,
    feeMultiplier: 1
  },
  qualityUpgradeSuccess: [1, 1, 0.6, 0.3],
  equipmentMultiplier: [1, 2, 4, 8, 16],
  qualityPotency: QUALITY_POTENCY,
  manualPower: QUALITY_POWER,
  caps: CAPS,
  pricing: { equipmentValueMultiplier: 3, pillSaleRatio: 0.25, defaultSaleRatio: 0.4, maxNpcDiscount: 0.3 },
  professions: { maxForgeFeeDiscount: 0.25, maxInkDiscount: 0.2, talismanYields: [2, 3, 4] },
  talisman: { baseYield: 2, professionYields: [2, 3, 4], herbsPerOutput: 2,
    paperPerOutput: 1, inkPerOutput: 1, materialQualityScaling: true,
    feeRatio: 0.05, feeOnBatchValue: true },
  sharedState: { overlappingCoefficient: 'max', duplicateTriggers: false, derivedHitProcs: false,
    derivedHitCrit: false, derivedHitLifesteal: false, recoveryPairsPerBattle: 5, followupsPerAction: 1 },
  pills: { cooldownOwnActions: 5, dosesPerBattle: 2, dosesPer60Seconds: 2,
    realtimeCooldownSeconds: 30, preparationExpirySeconds: 60 }
});

// Role pairs are ordered; an original ID is never selected as its alternate.
export const ALTERNATE_AFFIXES = Object.freeze({
  weapon: [{ id: 'aff_dao_penetration', value: 0.02 }, { id: 'aff_dao_crit_damage', value: 0.04 }],
  armor: [{ id: 'aff_dao_damage_reduction', value: 0.01 }, { id: 'aff_dao_control_duration', value: 0.03 }],
  accessory: [{ id: 'aff_dao_crit', value: 0.01 }, { id: 'aff_dao_healing', value: 0.025 }],
  artifact: [{ id: 'aff_dao_manual_cost', value: 0.02 }, { id: 'aff_dao_penetration', value: 0.02 }]
});
export function alternateAffix(equipment) {
  const selected = ALTERNATE_AFFIXES[equipment.slotRole]?.find(a => a.id !== equipment.affix.id);
  if (!selected) throw new Error('Missing alternate affix for ' + equipment.code);
  return { ...selected, minQuality: 2 };
}

const skill = (tier, name, kind, element, mpPct, cooldown, extra = {}) => ({
  tier, name, kind, element, mpPct, cooldown, ...extra
});

export const BRANCH_MANUALS = [
  {
    id: 'man_dl_nho', code: 'BT-DL-001', name: 'Văn Tâm Định Ấn', school: 'ngoai',
    branchId: 'nho', path: 'phap', tier: 2, element: 'quang',
    identity: 'Ngoại tu bền nhịp, quản lý linh lực và chọn lúc tung ấn.',
    weakness: 'Cần chuỗi ngoại tu; đổi nhịp bằng đánh thường hoặc cạn linh lực làm giảm hiệu quả.',
    passive: {
      id: 'pas_van_tam', name: 'Văn Tâm',
      effect: 'Sau khi dùng hai kỹ năng khác nhau, kỹ năng kế tiếp giảm 15% tiêu hao linh lực. Tối đa một lần mỗi 3 hành động.',
      condition: 'Thuần thục 100%, đúng nhánh, đã ngộ đạo.'
    },
    skills: [
      skill(1, 'Định Tâm Văn', 'attack', 'quang', 0.07, 6, { multiplier: 1.50, rider: 'Trúng đích hoàn 2% MP tối đa.', riderId: 'rider_nho_1' }),
      skill(2, 'Trấn Văn Phù', 'guard', 'quang', 0.08, 8, { value: 35, seconds: 5, rider: 'Trong thời gian hiệu lực, ấn kế tiếp +10% sát thương.', riderId: 'rider_nho_2' }),
      skill(3, 'Tịnh Ý Quyết', 'utility', 'quang', 0.09, 12, { value: 0.20, seconds: 4, cleanse: 'giải 1 trạng thái khống chế', rider: 'Tăng 20% kháng khống chế trong 4 giây.', riderId: 'rider_nho_3' }),
      skill(4, 'Văn Mạch Xung', 'attack', 'quang', 0.11, 11, { multiplier: 1.90, rider: 'Nếu MP từ 60% trở lên, +15% sát thương chính.', riderId: 'rider_nho_4' }),
      skill(5, 'Vạn Văn Quy Nhất', 'attack', 'quang', 0.16, 30, { multiplier: 2.60, ultimate: true, oncePerBattle: true, rider: 'Tiêu mọi tầng Văn Mạch; mỗi tầng +15% sát thương. Sau khi dùng, không hồi MP trong 2 hành động.', drawback: 'Khóa hồi MP 2 hành động.', riderId: 'rider_nho_5' })
    ],
    desc: 'Ấn không ép linh lực bùng ra, chỉ dẫn nó trở về đúng mạch.'
  },
  {
    id: 'man_dl_kiem', code: 'BT-DL-002', name: 'Trầm Ngân Quy Kiếm', school: 'ngoai',
    branchId: 'kiem', path: 'phap', tier: 2, element: 'kim',
    identity: 'Tạo kiếm ngân bằng ngoại tu rồi dùng đánh thường hoặc chiêu cuối kết chuỗi.',
    weakness: 'Mỏng, cần bám một mục tiêu; đổi mục tiêu xóa kiếm ngân.',
    passive: {
      id: 'pas_kiem_tam', name: 'Kiếm Tâm',
      effect: 'Đòn đầu tiên mỗi trận +15% bạo kích; bạo kích tạo 1 Kiếm Ngân, tối đa 2.',
      condition: 'Thuần thục 100%, đúng nhánh, đã ngộ đạo.'
    },
    skills: [
      skill(1, 'Trầm Ngân Trảm', 'attack', 'kim', 0.07, 6, { multiplier: 1.50, rider: 'Tạo 1 Kiếm Ngân trên mục tiêu, tối đa 2.', riderId: 'rider_kiem_1' }),
      skill(2, 'Truy Phong Thức', 'attack', 'kim', 0.08, 8, { multiplier: 1.70, rider: 'Nếu mục tiêu có Kiếm Ngân, +10% bạo kích.', riderId: 'rider_kiem_2' }),
      skill(3, 'Phá Phong Kiếm', 'attack', 'kim', 0.09, 10, { multiplier: 1.85, rider: 'Xuyên 8% DEF; tiêu 1 Kiếm Ngân để xuyên thêm 8%.', riderId: 'rider_kiem_3' }),
      skill(4, 'Nhất Tuyến Quyết', 'attack', 'kim', 0.11, 12, { multiplier: 2.10, rider: 'Nếu có 2 Kiếm Ngân, +25% sát thương bạo kích.', riderId: 'rider_kiem_4' }),
      skill(5, 'Nhất Kiếm Quy Nguyên', 'attack', 'kim', 0.16, 30, { multiplier: 2.85, ultimate: true, oncePerBattle: true, rider: 'Tiêu mọi Kiếm Ngân; mỗi tầng +0,25 hệ số. Không bạo kích.', drawback: 'Không bạo kích; đổi mục tiêu xóa chuẩn bị.', riderId: 'rider_kiem_5' })
    ],
    desc: 'Kiếm ngân lắng xuống rồi mới dội lại nơi vết chém.'
  },
  {
    id: 'man_dl_dan', code: 'BT-DL-003', name: 'Ôn Lô Dưỡng Mạch', school: 'ngoai',
    branchId: 'dan', path: 'phap', tier: 2, element: 'moc',
    identity: 'Dùng hồi phục đúng thời điểm để dựng khiên nhỏ và giữ nhịp.',
    weakness: 'Sát thương thấp; khiên ngắn, không tự sinh từ hồi theo thời gian.',
    passive: {
      id: 'pas_on_lo', name: 'Ôn Lô',
      effect: 'Hồi dư chuyển 20% thành khiên, tối đa 8% HP tối đa; khiên tồn tại 2 hành động.',
      condition: 'Thuần thục 100%, đúng nhánh, đã ngộ đạo.'
    },
    skills: [
      skill(1, 'Ôn Mạch Châm', 'heal', 'moc', 0.08, 8, { value: 0.08, rider: 'Hồi 8% HP tối đa; hồi dư mới tạo khiên Ôn Lô.', riderId: 'rider_dan_1' }),
      skill(2, 'Dư Sinh Thuật', 'guard', 'moc', 0.10, 11, { value: 0.10, seconds: 2, shieldPct: true, rider: 'Tạo khiên 10% HP tối đa trong 2 hành động.', riderId: 'rider_dan_2' }),
      skill(3, 'Tịnh Hỏa Quyết', 'utility', 'moc', 0.09, 12, { value: 0.15, seconds: 3, cleanse: 'giải chảy máu và độc', rider: 'Giảm 15% sát thương định kỳ nhận trong 3 giây.', riderId: 'rider_dan_3' }),
      skill(4, 'Dưỡng Mạch Hồi Sinh', 'heal', 'moc', 0.12, 15, { value: 0.05, seconds: 3, rider: 'Hồi 5% HP mỗi hành động trong 3 hành động.', riderId: 'rider_dan_4' }),
      skill(5, 'Dư Sinh Bất Tử', 'heal', 'moc', 0.18, 38, { value: 0.25, shieldPct: true, ultimate: true, oncePerBattle: true, rider: 'Hồi 25% HP và tạo khiên 15% HP trong 2 hành động; chỉ dùng khi HP dưới 40%.', drawback: 'Chỉ dùng khi HP dưới 40%; không hồi sinh.', riderId: 'rider_dan_5' })
    ],
    desc: 'Dược khí ấm len qua từng đoạn mạch, không nóng gấp như lửa bùng.'
  },
  {
    id: 'man_dl_cam', code: 'BT-DL-004', name: 'Lưu Huyền Hồi Âm', school: 'ngoai',
    branchId: 'cam_tu', path: 'phap', tier: 2, element: 'phong',
    identity: 'Luân phiên công và thủ để hồi một lượng nhỏ tài nguyên.',
    weakness: 'Lặp một loại hành động không tạo cộng hưởng; không có hồi cho đồng đội.',
    passive: {
      id: 'pas_hoi_am', name: 'Hồi Âm',
      effect: 'Ghép một hành động công thành công với một hành động thủ hữu ích để hồi 2% HP và 2% MP; tối đa 5 lần/trận.',
      condition: 'Thuần thục 100%, đúng nhánh, đã ngộ đạo.'
    },
    skills: [
      skill(1, 'Lưu Huyền Khúc', 'attack', 'phong', 0.06, 6, { multiplier: 1.40, rider: 'Nếu hành động trước là thủ, +20% sát thương.', riderId: 'rider_cam_1' }),
      skill(2, 'Tĩnh Ba Thủ', 'guard', 'phong', 0.07, 8, { value: 30, seconds: 5, rider: 'Thêm 10% né trong thời gian hiệu lực.', riderId: 'rider_cam_2' }),
      skill(3, 'Hồi Âm Chỉ', 'attack', 'phong', 0.09, 9, { multiplier: 1.70, rider: 'Nếu vừa ghép công-thủ, hồi 3% HP và 3% MP.', riderId: 'rider_cam_3' }),
      skill(4, 'Điều Tức Khúc', 'evade', 'phong', 0.10, 12, { value: 0.18, seconds: 6, rider: 'Đòn kế tiếp +15% sát thương.', riderId: 'rider_cam_4' }),
      skill(5, 'Thiên Cổ Hồi Âm', 'attack', 'phong', 0.16, 30, { multiplier: 2.45, ultimate: true, oncePerBattle: true, rider: 'Gây sát thương và hồi 10% HP; làm mới hồi chiêu của một kỹ năng đã dùng.', drawback: 'Không làm mới chiêu cuối; hiệu lực hồi giảm 50% nếu HP trên 80%.', riderId: 'rider_cam_5' })
    ],
    desc: 'Một dây trầm ngân lâu hơn, để người gảy đủ thời gian đổi nhịp.'
  },
  {
    id: 'man_dl_kim_than', code: 'BT-DL-005', name: 'Quy Nhạc Kim Thân', school: 'ngoai',
    branchId: 'kim_than', path: 'the', tier: 2, element: 'tho',
    identity: 'Chịu một đòn khi thủ thế rồi trả lực ở lần công kích sau.',
    weakness: 'Phản kích cần thật sự nhận sát thương HP khi thủ; khiên hấp thụ hết đòn không tích lực.',
    passive: {
      id: 'pas_tang_kinh', name: 'Tàng Kình',
      effect: 'Giữ 20% phần sát thương được thủ thế ngăn lại, tối đa 8% HP tối đa; đòn kế tiếp tiêu lượng giữ để gây thêm sát thương.',
      condition: 'Thuần thục 100%, đúng nhánh, đã ngộ đạo.'
    },
    skills: [
      skill(1, 'Trấn Nhạc Quyền', 'attack', 'tho', 0.07, 7, { multiplier: 1.35, rider: 'Cộng thêm 10% DEF vào sát thương.', riderId: 'rider_kimthan_1' }),
      skill(2, 'Quy Sơn Thủ', 'guard', 'tho', 0.08, 9, { value: 45, seconds: 6, rider: 'Giữ 10% sát thương bị chặn thành Tàng Kình.', riderId: 'rider_kimthan_2' }),
      skill(3, 'Bất Động Ấn', 'utility', 'tho', 0.10, 13, { value: 0.20, seconds: 4, cleanse: 'giải choáng và đóng băng', rider: 'Tăng 20% kháng khống chế trong 4 giây.', riderId: 'rider_kimthan_3' }),
      skill(4, 'Tàng Kình Kích', 'attack', 'tho', 0.12, 12, { multiplier: 1.80, rider: 'Tiêu toàn bộ Tàng Kình để gây thêm sát thương, tối đa 0,60 × D0.', riderId: 'rider_kimthan_4' }),
      skill(5, 'Bất Động Như Sơn', 'guard', 'tho', 0.16, 40, { value: 0.40, seconds: 3, ultimate: true, oncePerBattle: true, rider: 'Giảm 40% sát thương nhận trong 3 hành động; không thể tấn công trong thời gian hiệu lực.', drawback: 'Không thể tấn công trong 3 hành động.', riderId: 'rider_kimthan_5' })
    ],
    desc: 'Hộ uyển nặng vừa đủ để cổ tay không chệch trước đòn lớn.'
  },
  {
    id: 'man_dl_ba_the', code: 'BT-DL-006', name: 'Đoạn Nhạc Bá Thể', school: 'ngoai',
    branchId: 'ba_the', path: 'the', tier: 2, element: 'hoa',
    identity: 'Cam kết tấn công liên tiếp để mở cửa sổ phá phòng.',
    weakness: 'Phải giữ thế công; phòng thủ, hồi phục hoặc dùng vật phẩm làm đứt chuỗi.',
    passive: {
      id: 'pas_ba_the', name: 'Bá Thể',
      effect: 'Mỗi hai hành động công liên tiếp tăng 8% xuyên phòng thủ, tối đa 24%; hành động không công xóa chuỗi.',
      condition: 'Thuần thục 100%, đúng nhánh, đã ngộ đạo.'
    },
    skills: [
      skill(1, 'Đoạn Nhạc Quyền', 'attack', 'hoa', 0.07, 6, { multiplier: 1.60, rider: 'Tạo 1 tầng Phá Nhạc.', riderId: 'rider_bathe_1' }),
      skill(2, 'Liệt Cốt Kích', 'attack', 'hoa', 0.08, 8, { multiplier: 1.75, rider: 'Xuyên thêm 10% DEF.', riderId: 'rider_bathe_2' }),
      skill(3, 'Chấn Nhạc Chưởng', 'attack', 'hoa', 0.10, 10, { multiplier: 1.90, rider: 'Nếu có 2 Phá Nhạc, +20% sát thương.', riderId: 'rider_bathe_3' }),
      skill(4, 'Phá Thiên Quyền', 'attack', 'hoa', 0.13, 13, { multiplier: 2.20, rider: 'Tiêu Phá Nhạc để xuyên thêm 25% DEF.', riderId: 'rider_bathe_4' }),
      skill(5, 'Đoạn Nhạc Phá Thiên', 'attack', 'hoa', 0.18, 35, { multiplier: 3.00, ultimate: true, oncePerBattle: true, rider: 'Bỏ qua 30% DEF; tự giảm 20% DEF trong 2 hành động.', drawback: 'Tự giảm 20% DEF trong 2 hành động.', riderId: 'rider_bathe_5' })
    ],
    desc: 'Tiếng trống không gọi người lui bước.'
  },
  {
    id: 'man_dl_huyen_anh', code: 'BT-DL-007', name: 'Vô Tung Lưu Ảnh', school: 'ngoai',
    branchId: 'huyen_anh', path: 'the', tier: 2, element: 'phong',
    identity: 'Biến lần né thành cơ hội đánh bồi có thể chủ động giữ.',
    weakness: 'Né không tránh được sát thương định kỳ; yếu khi bị khống chế.',
    passive: {
      id: 'pas_anh_du', name: 'Ảnh Dư',
      effect: 'Né thành công một đòn trực tiếp tạo 1 Ảnh Dư, tối đa 1; đòn kế tiếp +0,30 hệ số sát thương.',
      condition: 'Thuần thục 100%, đúng nhánh, đã ngộ đạo.'
    },
    skills: [
      skill(1, 'Vô Tung Chỉ', 'attack', 'phong', 0.06, 6, { multiplier: 1.50, rider: '+5% né trong 2 hành động.', riderId: 'rider_huyen_1' }),
      skill(2, 'Lưu Ảnh Bộ', 'evade', 'phong', 0.08, 10, { value: 0.15, seconds: 4, rider: 'Né thành công tạo Ảnh Dư.', riderId: 'rider_huyen_2' }),
      skill(3, 'Ảnh Dư Kích', 'attack', 'phong', 0.09, 9, { multiplier: 1.70, rider: 'Nếu đã né từ hành động trước, +1 Ảnh Dư.', riderId: 'rider_huyen_3' }),
      skill(4, 'Tàn Ảnh Liên', 'attack', 'phong', 0.12, 12, { multiplier: 1.90, rider: 'Tiêu Ảnh Dư để thêm một đòn 0,45 × D0; đòn thêm không bạo kích.', riderId: 'rider_huyen_4' }),
      skill(5, 'Vạn Ảnh Quy Nhất', 'attack', 'phong', 0.17, 30, { multiplier: 2.45, ultimate: true, oncePerBattle: true, rider: 'Thêm ba đòn 0,35 × D0; mỗi đòn có thể bạo kích nhưng không tạo Ảnh Dư.', drawback: 'Ba đòn phụ không hút máu, không tạo Ảnh Dư.', riderId: 'rider_huyen_5' })
    ],
    desc: 'Lưỡi nhận ôm sát đầu ngón, chỉ hiện khi bóng tay đã đi qua.'
  },
  {
    id: 'man_dl_cuong_bao', code: 'BT-DL-008', name: 'Tàng Nộ Huyết Chiến', school: 'ngoai',
    branchId: 'cuong_bao_chien_the', path: 'the', tier: 2, element: 'hoa',
    identity: 'Có một cửa sổ liều chiến ở thấp máu, không biến thành hồi sinh miễn phí.',
    weakness: 'Đòn chí mạng trước đầu lượt vẫn giết được; hồi nhiều làm giảm ưu thế cuồng nộ.',
    passive: {
      id: 'pas_tang_no', name: 'Tàng Nộ',
      effect: 'Khi HP không quá 35%, tăng 15% sát thương và 5% hút máu; mỗi trận một lần.',
      condition: 'Thuần thục 100%, đúng nhánh, đã ngộ đạo.'
    },
    skills: [
      skill(1, 'Huyết Nộ Quyền', 'attack', 'hoa', 0.06, 6, { multiplier: 1.55, hpCost: 0.02, rider: 'Nếu HP không quá 50%, +10% sát thương.', riderId: 'rider_cuong_1' }),
      skill(2, 'Tàng Nộ Thủ', 'guard', 'hoa', 0.07, 9, { value: 30, seconds: 5, rider: 'Thêm 10% hút máu trong 2 hành động.', riderId: 'rider_cuong_2' }),
      skill(3, 'Huyết Chiến Kích', 'attack', 'hoa', 0.09, 10, { multiplier: 1.80, rider: 'Hồi 5% sát thương đã gây, vẫn chịu trần 2% HP mỗi hành động.', riderId: 'rider_cuong_3' }),
      skill(4, 'Bất Khuất Ý', 'utility', 'hoa', 0.10, 14, { value: 0.15, seconds: 3, cleanse: 'giải sợ hãi và choáng', rider: 'Nếu HP không quá 35%, +15% sát thương trong 3 hành động.', riderId: 'rider_cuong_4' }),
      skill(5, 'Huyết Chiến Bất Khuất', 'attack', 'hoa', 0.18, 40, { multiplier: 3.00, ultimate: true, oncePerBattle: true, rider: 'Không thể chết trong 1 hành động; nếu HP về 0, giữ 1 HP.', drawback: 'Sau hiệu lực, giảm 20% hiệu lực hồi phục trong 3 hành động; không hồi sinh sau đòn chí mạng trước đầu lượt.', riderId: 'rider_cuong_5' })
    ],
    desc: 'Lá cờ sờn giữ thẳng một nếp dù cán đã nứt.'
  }
];

export const NOI_MANUALS = [
  {
    id: 'man_noi_tu_linh', code: 'BT-NOI-001', name: 'Tụ Linh Kinh', school: 'noi',
    branchId: null, path: null, tier: 2, element: 'quang',
    identity: 'Tăng tốc tu luyện khi vận hành.', weakness: 'Không tăng sức chiến đấu trực tiếp.',
    values: [0.02, 0.03, 0.04, 0.05, 0.07],
    effect: 'Tốc độ tu luyện +2% / 3% / 4% / 5% / 7% theo phẩm.',
    desc: 'Một vòng khí mỏng chạy đều, không vội mà không dứt.'
  },
  {
    id: 'man_noi_ho_mach', code: 'BT-NOI-002', name: 'Hộ Mạch Kinh', school: 'noi',
    branchId: null, path: null, tier: 2, element: 'tho',
    identity: 'Tăng HP và phòng thủ khi vận hành.', weakness: 'Không tăng sát thương.',
    values: [0.03, 0.045, 0.06, 0.075, 0.10],
    effect: 'HP và DEF +3% / 4,5% / 6% / 7,5% / 10% theo phẩm.',
    desc: 'Mạch giữ một nhịp chắc, đủ để thân không rung trước gió lớn.'
  },
  {
    id: 'man_noi_duong_sinh', code: 'BT-NOI-003', name: 'Dưỡng Sinh Kinh', school: 'noi',
    branchId: null, path: null, tier: 2, element: 'moc',
    identity: 'Tăng hiệu lực hồi phục khi vận hành.', weakness: 'Không tăng sát thương hay phòng thủ trực tiếp.',
    values: [0.03, 0.045, 0.06, 0.075, 0.10],
    effect: 'Hiệu lực hồi phục +3% / 4,5% / 6% / 7,5% / 10% theo phẩm.',
    desc: 'Sinh cơ không bùng lên, chỉ trở lại đúng chỗ đã mất.'
  },
  {
    id: 'man_noi_tinh_tam', code: 'BT-NOI-004', name: 'Tịnh Tâm Kinh', school: 'noi',
    branchId: null, path: null, tier: 2, element: 'thuy',
    identity: 'Giảm thời gian khống chế và tăng kháng hiệu ứng xấu.', weakness: 'Không tăng sát thương hay hồi phục.',
    values: [0.04, 0.06, 0.08, 0.10, 0.14],
    effect: 'Giảm thời gian khống chế +4 / 6 / 8 / 10 / 14 điểm phần trăm theo phẩm.',
    desc: 'Một niệm lắng lại trước khi tiếng chuông kịp động.'
  }
];

const PROFESSION_TIERS = [0, 2, 4, 7, 10];
const PROFESSION_SUBS = [0, 1, 2, 3, 4];
const PROFESSION_CAPS = [1, 3, 5, 8, 13];
const TRADE_DEFS = [
  {
    trade: 'dan', label: 'Luyện đan', prefix: 'BT-NGHE-DAN', names: ['Đan Đạo Nhập Môn', 'Đan Hỏa Chân Giải', 'Ôn Lô Chân Kinh', 'Cửu Chuyển Đan Kinh', 'Đạo Hỏa Đan Điển'],
    effects: ['+5% tỉ lệ thành đan', '+8% tỉ lệ thành đan', '+11% tỉ lệ thành đan', '+14% tỉ lệ thành đan', '+17% tỉ lệ thành đan'],
    effectIds: ['alchemyChance', 'alchemyChance', 'alchemyChance', 'alchemyChance', 'alchemyChance'],
    values: [0.05, 0.08, 0.11, 0.14, 0.17]
  },
  {
    trade: 'khi', label: 'Luyện khí', prefix: 'BT-NGHE-KHI', names: ['Lô Hỏa Sơ Giải', 'Tôi Phong Lục', 'Khí Văn Chân Kinh', 'Thiên Công Khí Điển', 'Đạo Lô Hỗn Nguyên'],
    effects: ['-5% phí rèn', '-10% phí rèn', '-15% phí rèn', '-20% phí rèn', '-25% phí rèn'],
    effectIds: ['forgeCost', 'forgeCost', 'forgeCost', 'forgeCost', 'forgeCost'],
    values: [-0.05, -0.10, -0.15, -0.20, -0.25]
  },
  {
    trade: 'phu', label: 'Vẽ phù', prefix: 'BT-NGHE-PHU', names: ['Phù Văn Nhập Môn', 'Chu Sa Bút Pháp', 'Linh Văn Trấn Pháp', 'Thiên Cương Phù Điển', 'Đạo Văn Chân Kinh'],
    effects: ['+3% tỉ lệ thành phù', '+6% tỉ lệ thành phù, -5% mực', '+9% tỉ lệ thành phù, -10% mực', '+12% tỉ lệ thành phù, -15% mực, +1 phù/mẻ', '+15% tỉ lệ thành phù, -20% mực, +2 phù/mẻ'],
    effectIds: ['talismanChance', 'talismanChance', 'talismanChance', 'talismanChance', 'talismanChance'],
    values: [0.03, 0.06, 0.09, 0.12, 0.15]
  }
];

export const PROFESSION_BOOKS = TRADE_DEFS.flatMap(def => def.names.map((name, i) => ({
  id: 'man_nghe_' + def.trade + '_' + (i + 1),
  code: def.prefix + '-' + (i + 1),
  name,
  trade: def.trade,
  tradeLabel: def.label,
  school: 'nghe',
  tier: PROFESSION_TIERS[i],
  sub: PROFESSION_SUBS[i],
  rank: 4 * PROFESSION_TIERS[i] + PROFESSION_SUBS[i],
  craftTierCap: PROFESSION_CAPS[i],
  effectId: def.effectIds[i],
  effectValue: def.values[i],
  effect: def.effects[i],
  recipe: professionRecipe(PROFESSION_TIERS[i], PROFESSION_SUBS[i]),
  desc: 'Trang giấy giữ mực cũ, mỗi lần mở lại vẫn đủ để dẫn một lò mới.'
})));

function professionRecipe(tier, sub) {
  if (tier <= 4) return { paper: 'MAT-003', ink: 'INK-HG', wood: 'MAT-014', paperCount: 2, inkCount: 1, woodCount: 1, fee: '0.50 * F.price_ha(tier, sub)' };
  if (tier <= 9) return { paper: 'MAT-035', ink: 'INK-LG', wood: 'MAT-026', paperCount: 2, inkCount: 1, woodCount: 1, fee: '0.50 * F.price_ha(tier, sub)' };
  return { paper: 'MAT-042', ink: 'INK-TG', wood: 'MAT-043', paperCount: 2, inkCount: 1, woodCount: 1, fee: '0.50 * F.price_ha(tier, sub)' };
}

export const BRANCHES = [
  { id: 'nho', path: 'phap', name: 'Nho tu', set: 'Văn Tâm Định Ấn', manualCode: 'BT-DL-001', pills: ['PILL-DL-001', 'PILL-DL-002', 'PILL-DL-003'], shared: 'PILL-009', cultivation: 'Đạo Ấn' },
  { id: 'kiem', path: 'phap', name: 'Kiếm tu', set: 'Trầm Ngân Quy Kiếm', manualCode: 'BT-DL-002', pills: ['PILL-DL-004', 'PILL-DL-005', 'PILL-DL-006'], shared: 'PILL-009', cultivation: 'Kiếm Linh' },
  { id: 'dan', path: 'phap', name: 'Đan tu', set: 'Ôn Lô Dưỡng Mạch', manualCode: 'BT-DL-003', pills: ['PILL-DL-007', 'PILL-DL-008', 'PILL-DL-009'], shared: 'PILL-018', cultivation: 'Linh Hỏa' },
  { id: 'cam_tu', path: 'phap', name: 'Cầm tu', set: 'Lưu Huyền Hồi Âm', manualCode: 'BT-DL-004', pills: ['PILL-DL-010', 'PILL-DL-011', 'PILL-DL-012'], shared: 'PILL-009', cultivation: 'Đạo Ấn' },
  { id: 'kim_than', path: 'the', name: 'Kim Thân', set: 'Quy Nhạc Kim Thân', manualCode: 'BT-DL-005', pills: ['PILL-DL-013', 'PILL-DL-014', 'PILL-DL-015'], shared: 'PILL-017', cultivation: 'Linh Cốt' },
  { id: 'ba_the', path: 'the', name: 'Bá Thể', set: 'Đoạn Nhạc Bá Thể', manualCode: 'BT-DL-006', pills: ['PILL-DL-016', 'PILL-DL-017', 'PILL-DL-018'], shared: 'PILL-018', cultivation: 'Linh Cốt' },
  { id: 'huyen_anh', path: 'the', name: 'Huyễn Ảnh', set: 'Vô Tung Lưu Ảnh', manualCode: 'BT-DL-007', pills: ['PILL-DL-019', 'PILL-DL-020', 'PILL-DL-021'], shared: 'PILL-013', cultivation: 'Linh Cốt' },
  { id: 'cuong_bao_chien_the', path: 'the', name: 'Cuồng Bạo Chiến Thể', set: 'Tàng Nộ Huyết Chiến', manualCode: 'BT-DL-008', pills: ['PILL-DL-022', 'PILL-DL-023', 'PILL-DL-024'], shared: 'PILL-018', cultivation: 'Linh Cốt' }
].map(b => ({ ...b, condition: { path: b.path, branch: b.id === 'nho' ? '' : b.id } }));

export const RECIPE_RULES = {
  equipment: {
    maxForgeQuality: POLICY.maxForgeQuality,
    mainMaterialCountAtQuality1: 2,
    alternativeMaterialCountAtQuality1: 3,
    countMultiplier: '2 ** (quality - 1)',
    fee: '0.10 × 3 × F.price_ha(tier, quality - 1)',
    output: 1,
    success: 1,
    qualityChoice: 'Chỉ rèn trực tiếp phẩm 1-3; Cực/Tuyệt có sẵn giữ nguyên. Định phẩm lên 4/5 có tỷ lệ 60%/30%; thất bại giữ món.'
  },
  pills: {
    mainHerbs: 4,
    alternativeHerbs: 5,
    batchYield: 3,
    fee: '0.10 × F.price_ha(tier, 0)',
    time: 'F.craft_time(tier)',
    success: '5%-95%, F.craft_success(tier, skill)',
    focusShift: 'Dưới 25 hạ một bậc, từ 75 nâng một bậc, ở giữa giữ nguyên.',
    failure: 'Mất nguyên liệu và phí; không hoàn.'
  },
  manualMerge: {
    copies: 3,
    sameCode: true,
    sameSub: true,
    catalyst: 'MAT-035',
    catalystCount: 1,
    fee: '0.50 × F.price_ha(tier, sub)',
    outputSub: 'sub + 1, tối đa 4',
    success: 1,
    note: 'Ba bản cùng mã, cùng phẩm; không dùng bản khác phẩm để ghép.'
  },
  professionBook: {
    paper: 'Theo dải tier: MAT-003 / MAT-035 / MAT-042',
    ink: 'Theo dải tier: INK-HG / INK-LG / INK-TG',
    wood: 'Theo dải tier: MAT-014 / MAT-026 / MAT-043',
    counts: '2 giấy + 1 mực + 1 linh mộc',
    fee: '0.50 × F.price_ha(tier, sub)',
    success: 1
  },
  talisman: {
    paper: 'Theo dải tier: MAT-003 / MAT-035 / MAT-042',
    ink: 'Theo dải tier: INK-HG / INK-LG / INK-TG',
    herb: '2 × sản lượng × 2^sub linh thảo rẻ nhất cùng tier',
    materialScale: 'sản lượng × 2^sub; giấy/mực cũng nhân theo hệ số này; mực làm tròn lên sau giảm nghề',
    policy: POLICY.talisman,
    fee: '0.05 × sản lượng × F.price_ha(tier, sub)',
    yield: '2; +1 ở phẩm nghề cấp 4, +2 ở cấp 5',
    success: '90% + bonus nghề, trần 95%'
  },
  qualityUpgrade: {
    input: '1 trang bị cùng role, cùng tier',
    materials: '4 × Q vật liệu chính + 1 chất trợ luyện (MAT-013)',
    fee: '0.25 × giá trị phẩm đích',
    success: 'Hạ→Trung 100%; Trung→Thượng 100%; Thượng→Cực 60%; Cực→Tuyệt 30%',
    failure: 'Mất nguyên liệu và phí; giữ nguyên món ở phẩm cũ.',
    cap: 'Không nâng quá Tuyệt; không đổi tier.'
  },
  affixReroll: {
    input: '1 trang bị đã có dòng phụ',
    catalyst: '1 × MAT-035',
    fee: '0.50 × F.price_ha(tier, 0)',
    effect: 'Đổi sang dòng phụ cố định còn lại của cùng role; không RNG.',
    success: 1
  }
};

export const ECONOMY = {
  currency: 'Linh thạch hạ phẩm nội bộ; hiển thị qua F.currency.',
  equipmentValue: '3 × F.price_ha(tier, quality - 1)',
  pillValue: 'F.price_ha(tier, 0) × QUALITY_POTENCY[quality - 1]',
  bookValue: 'F.price_ha(tier, sub)',
  buyMarkup: 1.2,
  sellRatioEquipment: 0.4,
  sellRatioPill: 0.25,
  sellRatioBook: 0.4,
  antiArbitrage: [
    'Rèn: kiểm phẩm đích 1-3, cả công thức chính/thay, giảm phí nghề tối đa 25% và ưu đãi NPC 30%.',
    'Đan: 4 linh thảo + phí > 3 viên bán NPC ở mọi phẩm, kể cả ưu đãi 30% và luôn Tuyệt.',
    'Ghép bí tịch: 3 bản cùng phẩm + mực + phí > giá bán bản phẩm +1.',
    'Định phẩm: 4Q vật liệu + MAT-013 + phí đã giảm 25% > chênh giá bán NPC giữa hai phẩm.',
    'Sách nghề: 2 giấy + 1 mực + 1 linh mộc + phí > giá bán NPC.',
    'Phù: kiểm cả 37 mã, sản lượng 2/3/4, đầu ra Tuyệt, nguyên liệu rẻ nhất, giảm mực 20%, giảm phí 25%, ưu đãi NPC 30%; nguyên liệu/phí theo phẩm và sản lượng.'
  ],
  sinks: [
    'Phí rèn, phí luyện đan, phí ghép bí tịch, phí định phẩm.',
    'Tiêu hao nguyên liệu theo phẩm và tier.',
    'Đổi dòng phụ bằng Linh Văn Mực.',
    'Ngộ đạo tiêu 1 linh tài cùng bậc; tier 13 dùng Đạo Tâm Mảnh (MAT-052), tier 2 dùng Lôi Tinh (MAT-009). Phí = F.price_ha(book.tier, book.sub).',
    'Mua sách nghề, mượn sách tại Tàng Kinh Các.'
  ]
};

export const QA_CASES = [
  'Đủ 8 nhánh, 8 bộ, 32 trang bị, 24 đan chuyên nhánh và 4 đan dùng chung.',
  'Mỗi nhánh có đúng một dòng bí tịch chủ động 5 tầng và một bộ trang bị 4 món.',
  'Mỗi dòng bí tịch có đủ 5 phẩm; phẩm mở đúng số tầng kỹ năng.',
  'Mọi kỹ năng có MP, hồi chiêu, hệ số và điều kiện rõ; chiêu cuối chỉ dùng một lần mỗi trận.',
  'Sách khác đạo lộ không dùng được chiêu cuối; sách cùng đạo lộ khác nhánh giảm 15% hiệu lực.',
  'Thuần thục 0% cho 50% hiệu lực; 100% cho đủ hiệu lực; không có sách nào vượt trần 1,50.',
  'Lệch hai tier còn 25% hiệu lực; sách tier thấp không thay thế sách tier cao.',
  'Ghép 3 bản cùng mã cùng phẩm lên đúng một phẩm; không ghép bản khác phẩm.',
  'Định phẩm không vượt Tuyệt; thất bại giữ món, mất nguyên liệu và phí.',
  'Đổi dòng phụ không RNG, chỉ đổi giữa hai dòng cố định của role.',
  'Mọi công thức dùng mã MAT/HERB/INK có thật trong catalog.',
  'Mỗi nguyên liệu mới dùng ít nhất hai công thức hoặc hai mục đích.',
  'Vòng mua nguyên liệu → chế → bán NPC không sinh lời ở cả 5 phẩm.',
  'Đan chuyên nhánh chỉ dùng đúng nhánh; đan dùng chung giữ luật cũ.',
  'Đan chiến đấu tối đa 2 liều/trận và 2 liều/60 giây; một combat_tonic cùng lúc.',
  'Tác dụng phụ của đan không bị giải độc/giải khống chế tẩy.',
  'Hồi tức thời không quá 30% HP; hồi định kỳ không quá 10% HP/hành động.',
  'Khiên mới không quá 25% HP; Dư Dược không quá 4%/hành động và 8%/nguồn.',
  'Tăng sát thương mới cộng chung không quá +35%; xuyên trang bị +14 điểm, xuyên đan +8 điểm.',
  'Giảm sát thương mới ghép theo 1 − tích(1 − nguồn), trần nhóm 15%.',
  'Hút máu Cuồng Bạo vẫn bị chặn 2% HP tối đa/hành động.',
  'Nghề đan dùng rank cao nhất đã học; cổng đan hiếm là tier + 2, không phải 2×tier + 4.',
  'Sách nghề cấp cao mở tier chế tạo cao hơn nhưng không vượt cảnh giới nhân vật.',
  'Phù chế theo lô 2; phẩm nghề cấp 4/5 thêm 1/2 phù, không vượt trần 95%.',
  'Mọi trạng thái mới có thời hạn, tầng tối đa, quy tắc làm mới và xóa khi kết thúc trận.',
  'Checkpoint tải lại không đổi RNG, số liều, tầng hoặc cờ ngộ đạo.',
  'Sinh Tử Đài chỉ so CP; không chạy proc bí tịch hay đan chuẩn bị.',
  'Bí tịch và trang bị không tạo nguồn tiền mới; chỉ tiêu hao và bán thu hồi.',
  'Không thêm gacha, khí linh, ô trang bị mới hoặc cảnh giới mới.',
  'Không dùng tên/mã vật phẩm trùng với catalog hiện có.'
];

export const CHANGES_FROM_V1 = [
  'Bí tịch trở thành trụ cột thứ ba ngang trang bị và đan dược, không còn là vật phẩm phụ.',
  'Mỗi nhánh có một dòng bí tịch chủ động 5 tầng, đồng bộ với bộ trang bị 4 món và ba đan chuyên nhánh.',
  'Hệ số phẩm bí tịch giảm từ 1,0-2,2 xuống 1,0-1,5; bù bằng số tầng kỹ năng và ngộ đạo.',
  'Thêm bốn dòng nội kinh dùng chung và mười lăm sách nghề ba tuyến đan/khi/phù.',
  'Cổng đan hiếm đổi từ 2×tier+4 sang tier+2; sách nghề trung cấp vẫn dùng được cho đan cao.',
  'Thêm ghép bí tịch, định phẩm trang bị, đổi dòng phụ và chế sách nghề vào cùng đồ thị công thức.',
  'Giữ nguyên 32 trang bị, 24 đan chuyên nhánh, 4 đan dùng chung, 4 ô EQ và 4+4 ô công pháp.'
];
