/**
 * Bộ probe dùng chung cho parity test.
 *
 * Cùng một hàm này được gọi với engine legacy (`data/formulas.js`) để sinh
 * golden, và với bản port (`packages/engine/src/formulas.ts`) để so khớp.
 * Nhờ vậy hai bên luôn đo đúng cùng một tập đầu vào.
 *
 * File để dạng JS thuần để script sinh golden chạy trực tiếp bằng Node mà
 * không cần bước build.
 */

/** Rút gọn mảng lớn về vài mẫu + tổng, tránh golden phình to. */
function digest(arr) {
  if (!Array.isArray(arr)) return arr;
  const n = arr.length;
  return {
    length: n,
    sum: arr.reduce((a, b) => a + b, 0),
    first: arr.slice(0, 3),
    middle: n > 6 ? arr.slice(Math.floor(n / 2) - 1, Math.floor(n / 2) + 2) : [],
    last: n > 3 ? arr.slice(-3) : []
  };
}

/** RNG có seed để craft_quality lặp lại được. */
function mulberry32(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** @param {Record<string, any>} F
 *  @param {{ roots?: Record<string, any>, character?: Record<string, any> }} [extra]
 *  @returns {Record<string, any>} */
export function buildProbes(F, extra = {}) {
  const golden = {};
  const put = (name, value) => {
    golden[name] = value;
  };

  const realms = F.REALMS.map((_, i) => i);
  const stagesOf = (r) => Array.from({ length: F.STAGES[r] }, (_, s) => s);
  const rootTypes = [...Object.keys(F.LINH_CAN_RATE), 'Không có'];
  const tiers = [0, 1, 2, 4, 7, 10, 13];
  const kinds = ['thường', 'tinh anh', 'boss', 'boss kiếp'];

  /* ---------- Cảnh giới / tu luyện ---------- */
  put(
    'stage_time',
    realms.map((r) => stagesOf(r).map((s) => F.stage_time(r, s)))
  );
  put(
    'base_rate',
    realms.map((r) => F.base_rate(r))
  );
  put(
    'ref_rate',
    realms.map((r) => stagesOf(r).map((s) => F.ref_rate(r, s)))
  );
  put(
    'exp_need',
    realms.map((r) => stagesOf(r).map((s) => F.exp_need(r, s)))
  );
  put(
    'cultivation_rate',
    [0, 1, 3, 5, 9, 13].flatMap((r) =>
      rootTypes.flatMap((root) => [
        F.cultivation_rate(r, 0, [], root, 1),
        F.cultivation_rate(r, 0.5, [0.1, -0.05], root, 1.7)
      ])
    )
  );
  put('time_to_goal', [F.time_to_goal(100, 10, 3), F.time_to_goal(100, 250, 3)]);
  put('time_to_goal_nonfinite', [String(F.time_to_goal(100, 0, 0))]);
  put(
    'stat_scale',
    realms.map((r) => stagesOf(r).map((s) => F.stat_scale(r, s)))
  );
  put(
    'stats',
    realms.flatMap((r) =>
      stagesOf(r).flatMap((s) => [
        F.stats(r, s),
        F.stats(r, s, 'Thiên'),
        F.stats(r, s, 'Dị'),
        F.stats(r, s, 'Hỗn Độn')
      ])
    )
  );

  /* ---------- Thể tu ---------- */
  put(
    'body_index',
    realms.map((r) => F.body_index(r))
  );
  put(
    'body_of',
    realms.map((r) => F.body_of(r)?.id ?? null)
  );
  put(
    'body_for_requirement',
    realms.map((r) => F.body_for_requirement(r).id)
  );
  put(
    'body_next_slot',
    realms.map((r) => F.body_next_slot(r))
  );
  put(
    'body_common_stage',
    [0, 1, 2, 3, 5, 6, 8].map((r) => [0, 1, 2].map((s) => F.body_common_stage(r, s)))
  );
  put(
    'body_realm_seconds',
    [0, 1, 2, 3, 5, 6, 8].map((r) => F.body_realm_seconds(r))
  );
  put(
    'body_exp_need',
    [0, 1, 2, 3, 5, 6, 8].map((r) => [0, 1, 2].map((s) => F.body_exp_need(r, s)))
  );
  put(
    'body_stage_time',
    [0, 1, 2, 3, 5, 6, 8].map((r) => [0, 1, 2].map((s) => F.body_stage_time(r, s)))
  );
  put(
    'body_rate',
    [0, 1, 2, 3, 5, 6, 8].flatMap((r) => [F.body_rate(r), F.body_rate(r, 0.25, [0.1], 1.2)])
  );
  put(
    'body_stats',
    [0, 1, 2, 3, 5, 6, 8].map((r) => [0, 1, 2].map((s) => F.body_stats(r, s)))
  );
  put(
    'body_chance',
    [0, 1, 2, 3, 5, 6, 8].flatMap((r) => [
      F.body_chance(r),
      F.body_chance(r, 0.4, 3),
      F.body_chance(r, -0.2, 30)
    ])
  );
  put(
    'body_fail_tier',
    [0, 0.5, 0.71, 0.72, 0.9, 0.92, 0.93, 1].map((u) => F.body_fail_tier(0, u, 1))
  );
  put(
    'body_ascension',
    [0, 2, 3, 4, 5, 6, 7, 8].map((r) => F.body_ascension(r)?.name ?? null)
  );
  put(
    'body_ascension_bolts',
    [2, 3, 5, 6, 8].map((r) => digest(F.body_ascension_bolts(r)))
  );
  put(
    'body_survive_ascension',
    [2, 3, 5, 6, 8].map((r) => [
      F.body_survive_ascension(r, F.body_stats(r, 2).HP * 0.5),
      F.body_survive_ascension(r, F.body_stats(r, 2).HP * 2, 0, 0.2, 100)
    ])
  );
  put(
    'body_lifespan',
    [0, 1, 2, 4, 6, 8].map((r) => F.body_lifespan(r))
  );
  put(
    'body_aging_speed',
    [0, 1, 2, 4, 6, 8].map((r) => F.body_aging_speed(r))
  );

  /* ---------- Chiến đấu ---------- */
  put(
    'item_flat_bonus',
    [0, 1, 3, 7, 13].map((r) => [0, 2, 4].map((sub) => F.item_flat_bonus(r, sub)))
  );
  put(
    'diminishing',
    [0, 0.1, 1, 10].flatMap((x) => [0.5, 0.35].map((max) => F.diminishing(x, max, 0.5)))
  );
  put(
    'crit_rate',
    [-0.5, 0, 0.5, 2, 10].map((x) => F.crit_rate(x))
  );
  put(
    'dodge_rate',
    [-0.5, 0, 0.5, 2, 10].map((x) => F.dodge_rate(x))
  );
  put('damage', [
    F.damage(10, 5),
    F.damage(100, 50, 1.5),
    F.damage(100, 50, 1.2, 0.5, true, 2),
    F.damage(1, 1e9)
  ]);
  put('combat_power', [
    F.combat_power(100, 10, 5),
    F.combat_power(1200, 500, 300, 0.2, 2)
  ]);
  put('win_probability', [
    F.win_probability(100, 100),
    F.win_probability(100, 300),
    F.win_probability(0, 10)
  ]);
  put(
    'monster_cp',
    [0, 3, 7, 13].flatMap((r) => kinds.map((kind) => F.monster_cp(r, 0, kind)))
  );

  /* ---------- Đột phá / lôi kiếp ---------- */
  put(
    'p_base',
    realms.map((r) => F.p_base(r))
  );
  put(
    'p_breakthrough',
    [0, 3, 7, 13].flatMap((r) =>
      [0, F.STAGES[r] - 1].flatMap((s) => [
        F.p_breakthrough(r, s),
        F.p_breakthrough(r, s, 0.2, 2, 0.1),
        F.p_breakthrough(r, s, 1, 30, 0.5)
      ])
    )
  );
  put(
    'on_breakthrough_fail',
    [100, 12345.678].map((x) => F.on_breakthrough_fail(x))
  );
  put(
    'tribulation_total',
    realms.flatMap((r) => [
      F.tribulation_total(r),
      F.tribulation_total(r, 'Thiên'),
      F.tribulation_total(r, 'Hỗn Độn', 2)
    ])
  );
  put(
    'tribulation_bolts',
    [0, 2, 3, 8, 9, 13].map((r) => digest(F.tribulation_bolts(r)))
  );
  put(
    'survive_tribulation',
    [2, 3, 8, 9, 13].flatMap((r) => {
      const hp = F.tribulation_total(r);
      return [
        F.survive_tribulation(r, hp),
        F.survive_tribulation(r, hp * 0.3),
        F.survive_tribulation(r, hp * 0.6, hp * 0.2, 0.2, hp * 0.01)
      ];
    })
  );
  put(
    'realm_map',
    realms.map((r) => F.realm_map(r))
  );
  put(
    'bolts_of',
    realms.flatMap((r) => [F.bolts_of(r), F.bolts_of(r, true)])
  );
  put(
    'bolts_by_map',
    ['Hạ Giới', 'Linh Giới', 'Tiên Giới'].flatMap((name) => [
      F.bolts_by_map(name),
      F.bolts_by_map(name, true),
      F.bolts_by_map(name, false, true),
      F.bolts_by_map(name, true, true, true)
    ])
  );
  put(
    'tribulation_avg_bolt',
    realms.map((r) => F.tribulation_avg_bolt(r))
  );
  put(
    'ascension_bolts',
    [4, 5].map((r) => digest(F.ascension_bolts(r)))
  );
  put(
    'survive_ascension',
    [4].flatMap((r) => [
      F.survive_ascension(r, F.tribulation_total(r, null, F.ASCEND_TRIB_MULT)),
      F.survive_ascension(r, 1)
    ])
  );
  put(
    'tribulation_events',
    [2, 3, 4, 8, 13].map((r) => F.tribulation_events(r))
  );

  /* ---------- Kinh tế / nâng cấp ---------- */
  put(
    'upgrade_base_cost',
    [0, 3, 7, 13].map((r) => F.upgrade_base_cost(r, 0.1))
  );
  put('cost', [F.cost(50, 1.15, 0), F.cost(50, 1.15, 10)]);
  put('bulk_cost', [
    F.bulk_cost(50, 1.15, 0, 5),
    F.bulk_cost(50, 1.15, 10, 5),
    F.bulk_cost(50, 1, 3, 7)
  ]);
  put(
    'max_buy',
    [0, 100, 1000, 1e9].flatMap((money) => [
      F.max_buy(money, 50, 1.15, 0),
      F.max_buy(money, 50, 1, 0),
      F.max_buy(money, 0, 1.15, 0)
    ])
  );
  put(
    'offline_cap',
    [0, 1, 5, 20].map((l) => F.offline_cap(l))
  );
  put(
    'offline_efficiency',
    [0, 1, 5, 20].map((l) => F.offline_efficiency(l))
  );
  put('offline_gain', [
    F.offline_gain(2, 0),
    F.offline_gain(2, 3600),
    F.offline_gain(2, 1e6, 2, 3),
    F.offline_gain(2, 100, 0, 10)
  ]);
  put('prestige_k', [F.prestige_k()]);
  put(
    'dao_van',
    [0, 1e6, 1e12, 1e30].map((x) => F.dao_van(x))
  );
  put(
    'prestige_mult',
    [0, 1, 10].map((p) => F.prestige_mult(p))
  );
  put(
    'exp_for_dao_van',
    [1, 2, 10].map((t) => F.exp_for_dao_van(t))
  );
  put(
    'price_ha',
    tiers.map((t) => [0, 2, 4].map((sub) => F.price_ha(t, sub)))
  );
  put(
    'craft_time',
    tiers.map((t) => F.craft_time(t))
  );
  put(
    'craft_success',
    tiers.flatMap((t) => [0, 2, 5].map((skill) => F.craft_success(t, skill)))
  );
  put(
    'craft_quality',
    tiers.flatMap((t) => [0, 2, 5].map((skill) => F.craft_quality(t, skill, mulberry32(t * 100 + skill))))
  );
  put(
    'lifespan',
    [0, 1, 2, 5, 9, 13].map((r) => F.lifespan(r))
  );
  put(
    'realm_time',
    realms.map((r) => F.realm_time(r))
  );
  put(
    'aging_speed',
    realms.map((r) => F.aging_speed(r))
  );

  /* ---------- Công pháp / đan dược ---------- */
  put(
    'congphap_bonus',
    [0, 1, 2, 4].flatMap((sub) => [0, 1, 3].map((diff) => F.congphap_bonus(sub, diff, 0.7)))
  );
  put('congphap_total', [
    F.congphap_total([]),
    F.congphap_total([[0, 0, 1]]),
    F.congphap_total([
      [0, 0, 1],
      [2, 1, 0.5],
      [4, 3, 0.9],
      [1, 0, 0.2]
    ])
  ]);
  put(
    'dan_exp_gain',
    [0, 3, 7, 13].flatMap((r) =>
      [0, F.STAGES[r] - 1].flatMap((s) =>
        [0, 2, 4].flatMap((sub) => [
          F.dan_exp_gain(r, s, sub),
          F.dan_exp_gain(r, s, sub, 3, 1)
        ])
      )
    )
  );
  put(
    'dan_buff',
    [0, 0.1, 1, 10].map((x) => F.dan_buff(x))
  );
  put('dan_buff_extra_exp', [F.dan_buff_extra_exp(1, 0.1, 100), F.dan_buff_extra_exp(0.5, 2, 0)]);
  put(
    'budget_multiplier',
    [F.budget_multiplier(0), F.budget_multiplier(0.5, 1.2, 0.3)]
  );
  put(
    'avg_stage_time',
    realms.map((r) => F.avg_stage_time(r))
  );
  put(
    'income_rate',
    realms.map((r) => F.income_rate(r))
  );
  put(
    'income_by_source',
    [0, 5, 13].map((r) => F.income_by_source(r))
  );
  put(
    'kill_time',
    realms.map((r) => F.kill_time(r))
  );
  put(
    'loot_ev',
    [0, 4, 9, 13].flatMap((r) => kinds.map((kind) => F.loot_ev(r, kind)))
  );
  put(
    'loot_linh_thach',
    [0, 7, 13].flatMap((r) => kinds.map((kind) => F.loot_linh_thach(r, kind)))
  );
  put(
    'yeu_dan_value',
    [0, 7, 13].map((r) => kinds.map((kind) => F.yeu_dan_value(r, kind)))
  );
  put(
    'yeu_dan_drop_chance',
    [0, 7, 13].map((r) => kinds.map((kind) => F.yeu_dan_drop_chance(r, kind)))
  );
  put(
    'shop_buy_price',
    [0, 100, 1e9].map((v) => F.shop_buy_price(v))
  );
  put(
    'shop_sell_price',
    [0, 100, 1e9].map((v) => F.shop_sell_price(v))
  );
  put(
    'auction_net',
    [0, 1000, 1e9].flatMap((v) => [F.auction_net(v), F.auction_net(v, 1.5)])
  );
  put(
    'barter_value',
    [100, 5000].flatMap((v) => Object.keys(F.BARTER_LIQ).map((k) => F.barter_value(v, k)))
  );
  put(
    'exp_per_ha',
    realms.map((r) => F.exp_per_ha(r))
  );
  put('absorb_exp', [
    F.absorb_exp(0, 0),
    F.absorb_exp(3, 0, 10),
    F.absorb_exp(7, 3, 100),
    F.absorb_exp(13, 4, 1e4),
    F.absorb_exp(5, 2)
  ]);
  put(
    'herb_price',
    [0, 3, 7, 11].flatMap((h) => [
      F.herb_price(h),
      F.herb_price(h, 2),
      F.herb_price(h, 0, 50),
      F.herb_price(h, 4, 500000)
    ])
  );
  put(
    'dan_by_loai',
    Object.keys(F.DAN_LOAI).map((type) => F.dan_by_loai(type))
  );
  const DAN_EFFECT_TYPES = [
    'TU_VI',
    'BUFF_TOC',
    'DOT_PHA',
    'KIEP',
    'HOI_PHUC',
    'HOI_HP',
    'HOI_MP',
    'KHANG_HIEU_UNG',
    'THO_NGUYEN',
    'CUNG_CO',
    'GIAI_DOC',
    'CHIEN_DAU',
    'TRONG_SINH'
  ];
  put(
    'dan_effect',
    DAN_EFFECT_TYPES.flatMap((type) =>
      [0, 3, 7, 13].flatMap((r) =>
        [0, F.STAGES[r] - 1].flatMap((s) => [0, 2, 4].map((sub) => F.dan_effect(type, r, s, sub, 1, 1)))
      )
    )
  );
  put(
    'realm_exp_total',
    realms.map((r) => F.realm_exp_total(r))
  );
  put('dan_exp_gain_capped', [
    F.dan_exp_gain_capped(0, 0, 4, 0, 0),
    F.dan_exp_gain_capped(7, 1, 2, 3, 1e6),
    F.dan_exp_gain_capped(13, 0, 4, 10, 0, 2)
  ]);
  put(
    'cong_phap_realm',
    [0, 2, 4, 5, 7].flatMap((p) => [F.cong_phap_realm(p), F.cong_phap_realm(p, 2)])
  );
  put(
    'cong_phap_effect',
    ['TOC', 'SAT', 'PHONG', 'DAN'].flatMap((type) =>
      [0, 2, 4].flatMap((sub) => [
        F.cong_phap_effect(type, sub),
        F.cong_phap_effect(type, sub, 1, 0.4)
      ])
    )
  );

  /* ---------- Định dạng ---------- */
  put(
    'currency',
    [0, 1, 5, 9, 13].map((r) => F.currency(r))
  );
  put('fmt', [0, 1, 1234, -1234.5, 1e4, 1.234e8, 1.234e12, 1.234e24, 1.234e36]);
  put('fmt_nonfinite', [F.fmt(Infinity), F.fmt(-Infinity), F.fmt(NaN)]);
  put('money_amount', [
    F.money_amount(0),
    F.money_amount(1234),
    F.money_amount(0.004),
    F.money_amount(-0.004),
    F.money_amount(1e4),
    F.money_amount(1e6, 1),
    F.money_amount(1e18, 2),
    F.money_amount(12345.678, 0, false),
    F.money_amount(NaN)
  ]);
  put('format_linh_thach', [
    F.format_linh_thach(0),
    F.format_linh_thach(123456, 0),
    F.format_linh_thach(1e12, 1),
    F.format_linh_thach(1e18, 2)
  ]);

  /* ---------- Linh căn ---------- */
  if (extra.roots) {
    const R = extra.roots;
    const types = Object.keys(R.TYPES);
    put(
      'roots_types',
      types.map((type) => ({ type, group: R.TYPES[type].group, order: R.TYPES[type].order }))
    );
    put('roots_label', [
      ...types.flatMap((type) => [R.label(type), R.label(type, R.DI_KEYS[0])]),
      R.label('Dị'),
      R.label('Dị', 'khong_co')
    ]);
    put(
      'roots_di_from',
      [
        [80, 10, 10, 10, 10],
        [10, 80, 10, 10, 10],
        [10, 10, 80, 10, 10],
        [10, 10, 10, 80, 10],
        [10, 10, 10, 10, 80],
        [60, 58, 20, 10, 10]
      ].map((r) => R.diFromRoots(r))
    );
    put('roots_data', {
      elements: R.ELEMENTS,
      diKeys: R.DI_KEYS,
      chaos: R.CHAOS,
      groups: R.GROUPS.map((g) => g.id)
    });
  }

  /* ---------- Khởi nguyên / thiên mệnh ---------- */
  if (extra.character) {
    const C = extra.character;

    put(
      'character_root_type',
      [
        [10, 10, 10, 10, 10],
        [60, 10, 10, 10, 10],
        [60, 60, 10, 10, 10],
        [60, 60, 60, 10, 10],
        [60, 60, 60, 60, 10],
        [60, 60, 60, 60, 60]
      ].map((r) => C.rootType(r))
    );
    put(
      'character_roll_roots',
      [1, 2, 3, 7, 11, 19, 42, 99].map((seed) => C.rollRoots(mulberry32(seed)))
    );
    put(
      'character_roll_race',
      [1, 2, 3, 7, 11, 19, 42, 99].map((seed) => C.rollRace(mulberry32(seed)))
    );
    put(
      'character_random_name',
      ['nam', 'nu', 'khac'].flatMap((gender) =>
        [1, 2, 3, 7, 19].map((seed) => C.randomName(gender, mulberry32(seed)))
      )
    );
    put(
      'character_clean_name',
      [
        'Hàn Thiên',
        '  Hàn   Thiên  ',
        'A',
        'H',
        'Nguyễn Văn A',
        'Tên😀',
        'Mộ Dung Tử Yên',
        '',
        null
      ].map((x) => C.cleanName(x))
    );
    put(
      'character_sanitize_text',
      ['Hàn  Thiên', ' Lý  ', 'Tên😀  Đẹp', '  ', 'A\nB', 'Đoàn Vô Kỵ'].map((x) =>
        C.sanitizeText(x)
      )
    );
    put(
      'character_origin_name',
      ['pham', 'linh', 'huyen', 'ba', 'thanh', 'hon_don', 'tien', 'ma', 'khong_co'].map((id) =>
        C.originName(id)
      )
    );
    put(
      'character_race_life',
      ['pham', 'linh', 'huyen', 'ba', 'thanh', 'hon_don', 'khong_co'].flatMap((race) =>
        [0, 3, 9, 13].map((realm) => C.raceLife(race, realm))
      )
    );
    put(
      'character_life_pace',
      ['pham', 'ba', 'thanh'].flatMap((race) =>
        [0, 5, 13].map((realm) => C.lifePace(race, realm, realm * 100))
      )
    );
    put('character_start_stone', [
      C.startStone(undefined, undefined),
      C.startStone({ tuongMao: 3 }, undefined),
      C.startStone({ tuongMao: 8 }, { upgrades: { stone: 2 } }),
      C.startStone({}, { upgrades: {} })
    ]);
    put(
      'character_achievements',
      [
        { realm: 0, stage: 1 },
        { realm: 0, stage: 2 },
        { realm: 13, stage: 3 },
        {
          realm: 2,
          stage: 1,
          progress: { kill: 120, meditate: 7200, alchemy: 10, breaks: 11 },
          social: { pvp: { wins: 10 }, friends: { a: { metAt: 1 }, b: { metAt: 2 }, c: { metAt: 3 } } }
        }
      ].map((state) => C.META_ACHIEVEMENTS.map((a) => a.check(state)))
    );
    put(
      'character_talent_effects',
      C.TALENT_INFO.map((t) => [t.key, t.effect(1), t.effect(4)])
    );
    put('character_pavilion', {
      bonus: [0, 3, 20, 25, -2, 'abc'].map((l) => C.PAVILION.bonus(l)),
      upgradeCost: [0, 4, 5, 9, 10, 14, 15, 19, 20].map((l) => C.PAVILION.upgradeCost(l)),
      realmReward: [0, 1, 7, 13, 14, -1].map((r) => C.PAVILION.realmReward(r)),
      starterConflict: [
        C.PAVILION.starterConflict(undefined, 'destinyExp'),
        C.PAVILION.starterConflict({ destinyExp: 1 }, 'destinyStone'),
        C.PAVILION.starterConflict({ destinyExp: 1 }, 'destinyExp'),
        C.PAVILION.starterConflict({ linhThach: 1 }, 'talentPoint')
      ],
      starterDestiny: [
        C.PAVILION.starterDestiny(undefined),
        C.PAVILION.starterDestiny({ destinyLuck: 1 }),
        C.PAVILION.starterDestiny({ linhThach: 1 })
      ]
    });
    put('character_branches', {
      normalize: ['kim_than', 'du_than', 'huyet_the', 'linh_the', 'khong_co', ''].map((b) =>
        C.normalizeBodyBranch(b)
      ),
      branchKeys: {
        the: Object.keys(C.branchesFor('the')),
        phap: Object.keys(C.branchesFor('phap')),
        ma: Object.keys(C.branchesFor('ma'))
      },
      legacyRaces: C.LEGACY_RACES,
      raceIds: C.RACES.map((r) => r[0]),
      pathKeys: Object.keys(C.PATHS),
      demon: C.DEMON
    });
  }

  /* Bề mặt export: mọi khóa legacy phải có mặt ở bản port. */
  put('__keys', Object.keys(F).sort());

  return golden;
}
