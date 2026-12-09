#!/usr/bin/env node
/* So sánh đạo lộ bằng battleAct thật, cùng căn cơ, tier nội dung và ngân sách sách.
   Không ghi bản lưu, không gọi mạng. Dùng --json và --runs=128 để lưu báo cáo. */
'use strict';
const H = require('../engine/game.js');
const F = H.F, NOW = 1_800_000_000_000, PATHS = ['kiem', 'the', 'phap', 'dan'];
const profile = path => ({ name: 'Vân Lam', gender: 'nam', age: 18, race: 'pham',
  roots: [72, 61, 45, 44, 33], rootType: 'Song',
  talent: { tuongMao: 2, phucDuyen: 2, canCot: 2, ngoTinh: 1, vanKhi: 1 },
  path: ['dan', 'kiem'].includes(path) ? 'phap' : path, branch: ['dan', 'kiem'].includes(path) ? path : '' });
const initial = Object.fromEntries(PATHS.map(path => [path, H.createCharacter(profile(path), NOW, () => .99)]));
const seedRng = seed => () => {
  seed = (seed + 0x6D2B79F5) >>> 0;
  let t = Math.imul(seed ^ (seed >>> 15), seed | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const attackMultiplier = (k, power) => H.MANUALS.attackMultiplier ? H.MANUALS.attackMultiplier(k, power) : k.multiplier * power;
const manualCost = (g, code, k) => g.manualCost ? g.manualCost(code) : g.maxMp() * k.mpPct;

/* Bộ so sánh có đồ: bốn mã dùng chung tốt nhất về ATK ở bậc hiện tại hoặc thấp
   hơn, cùng phẩm chất Tuyệt. Không tự cấp đồ vượt bậc hoặc đồ chỉ dành cho Thể. */
function sharedGear(realm) {
  const attack = x => x.design?.group === 'pháp bảo'
    ? x.design['atk cộng'] * 2 ** (4 - x.sub) : F.P.ATK0 * F.item_flat_bonus(x.tier, 4);
  return H.ITEMS.filter(x => x.kind === 'EQ' && !x.bodyOnly && !x.designOnly && x.tier <= realm)
    .sort((a, b) => b.tier - a.tier || attack(b) - attack(a) || a.code.localeCompare(b.code))
    .slice(0, 4).map(x => x.code + '@4');
}

function make(path, realm, phase = 2, { loadout = 'shared', acupoints = true, demon = false, gear = false } = {}) {
  const g = new H.Game(structuredClone(initial[path]), () => .99), s = g.s;
  Object.assign(s, { realm, zone: realm, stage: path === 'the' ? phase + 1 : F.body_common_stage(realm, phase) + 1 });
  if (loadout === 'shared') {
    const attacks = H.ITEMS.filter(x => x.kind === 'BT' && !x.bodyOnly && !x.designOnly &&
      x.tier <= realm && x.sub <= 1 && H.MANUALS.skillOf(x)?.kind === 'attack')
      .sort((a, b) => b.tier - a.tier || H.MANUALS.skillOf(b).multiplier - H.MANUALS.skillOf(a).multiplier);
    s.activeManuals = [attacks[0].code]; s.learned = { [attacks[0].code]: 1 };
  }
  if (acupoints && path === 'the') {
    while (Object.values(s.acupoints).reduce((a, b) => a + b, 0) < g.acupointCap()) {
      const group = ['atk', 'def', 'heal', 'speed'].sort((a, b) => s.acupoints[a] - s.acupoints[b])
        .find(k => s.acupoints[k] < g.acupointGroupCap());
      if (!group) break;
      g.openAcupoint({ group });
    }
  }
  if (demon) { s.demon = { active: true, path: s.path, origin: 'heart_demon', known: true, at: NOW }; s.tamMa = 36; }
  if (gear) for (const code of sharedGear(realm)) { g.add(code); g.equip({ code }, NOW); }
  s.hp = g.stats().HP; s.mp = g.maxMp();
  return g;
}

function fight({ path, realm, phase = 2, kind = 'boss', seed = 79020, policy = 'smart', ...options }) {
  const g = make(path, realm, phase, options), s = g.s, starting = g.stats(), maxMp = g.maxMp();
  g.rng = seedRng(seed); s.enemyKind = kind;
  /* Cùng đối thủ trung tính để đo đạo lộ: giữ chỉ số/hệ số engine, bỏ nguyên tố,
     hiệu ứng riêng của hồ sơ quái. Mô phỏng không chỉnh luật chiến đấu. */
  const common = F.stats(realm, F.body_common_stage(realm, phase));
  const enemy = { ...g.battleEnemy(), maxHp: common.HP * H.BATTLE.hp[kind], atk: common.ATK * H.BATTLE.atk[kind], def: common.DEF * H.BATTLE.def[kind],
    name: 'Đối chứng', element: -1, skill: '', designId: '', profileId: '', crit: .05, critDmg: 1.5, dodge: 0 };
  g.battleEnemy = () => enemy;
  const e = { kind: 'monster', name: enemy.name, start: NOW, end: NOW + 600_000, choice: 0, cleared: false };
  s.exploration.active = e;
  const b = g.startBattle(e, NOW);
  let turns = 0, taken = 0, healed = 0;
  const actions = {};
  while (b.state === 'active' && turns < 100) {
    let action = { action: 'attack' };
    const ready = s.activeManuals.map(code => ({ code, k: H.MANUALS.skillOf(H.item(code)), power: g.manualPower(code) }))
      .filter(x => x.k?.kind === 'attack' && !(b.cd['m:' + x.code] > 0) && s.mp >= manualCost(g, x.code, x.k))
      .sort((a, b) => attackMultiplier(b.k, b.power) - attackMultiplier(a.k, a.power));
    if (s.hp < starting.HP * .5 && b.healCd <= 0 && s.mp >= maxMp * H.BATTLE.healMp) action = { action: 'heal' };
    else if (options.demon && !(b.cd.demon > 0) && s.mp >= maxMp * g.demonSkill().mpPct) action = { action: 'demon' };
    else if (policy === 'manual' && ready.length) action = { action: 'manual', code: ready[0].code };
    else if (policy === 'smart' && ready.length && attackMultiplier(ready[0].k, ready[0].power) >= H.BATTLE.powerMult)
      action = { action: 'manual', code: ready[0].code };
    else if (policy === 'smart' && b.powerCd <= 0 && s.mp >= maxMp * H.BATTLE.powerMp) action = { action: 'power' };
    else if (ready.length && attackMultiplier(ready[0].k, ready[0].power) > 1.05) action = { action: 'manual', code: ready[0].code };
    const out = g.battleAct(action, NOW);
    taken += out.taken || 0; healed += out.healed || 0;
    actions[action.action] = (actions[action.action] || 0) + 1; turns++;
  }
  return { won: b.state === 'won', turns, hp: s.hp / starting.HP, mp: s.mp / maxMp, taken: taken / starting.HP,
    healed: healed / starting.HP, cp: starting.CP, equipment: [...s.equipment], actions };
}

function sample(options, runs = 128) {
  const fights = Array.from({ length: runs }, (_, i) => fight({ ...options, seed: 79020 + i }));
  const average = key => fights.reduce((sum, x) => sum + x[key], 0) / runs;
  return { ...options, runs, win: average('won'), turns: average('turns'), hp: average('hp'), mp: average('mp'), cp: fights[0].cp,
    equipment: fights[0].equipment };
}

function progression() {
  let bodyTime = 0, mageTime = 0;
  const rows = [];
  for (let realm = 0; realm <= F.BODY.SLOTS.at(-1); realm++) {
    if (F.BODY.SLOTS.includes(realm)) {
      if (realm) rows.push({ realm, bodyHours: bodyTime / 3600, mageHours: mageTime / 3600, ratio: bodyTime / mageTime });
      for (let phase = 0; phase < 3; phase++) { const g = make('the', realm, phase, { loadout: 'starter', acupoints: false }); bodyTime += g.need() / g.rate(); }
    }
    for (let stage = 1; stage <= F.STAGES[realm]; stage++) {
      const g = make('phap', realm, 0, { loadout: 'starter' }); g.s.stage = stage;
      mageTime += g.need() / g.rate();
    }
  }
  return rows;
}

function report(runs = 128) {
  const battles = [], freshManuals = [], demonBattles = [], gearedBattles = [];
  for (const realm of [0, 2, 4, 7, 11]) for (const path of PATHS) battles.push(sample({ path, realm, loadout: 'shared', acupoints: true }, runs));
  for (const path of PATHS) freshManuals.push(sample({ path, realm: 0, loadout: 'starter', acupoints: false, policy: 'manual' }, runs));
  for (const path of PATHS) demonBattles.push(sample({ path, realm: 2, loadout: 'shared', acupoints: true, demon: true }, runs));
  for (const realm of [0, 4, 11]) for (const path of PATHS)
    gearedBattles.push(sample({ path, realm, loadout: 'shared', acupoints: true, gear: true }, runs));
  return { seed: `mulberry32 79020..${79019 + runs}`, runs, profile: profile('phap'),
    assumptions: 'Cùng bậc nội dung Hậu kỳ, không trang bị/nội tu, một công pháp chung thuần thục đủ, khiếu hợp lệ chia đều. Boss trung tính, heal dưới 50% HP, ưu tiên chiêu mạnh rồi trọng kích. Không mô phỏng vật phẩm tiêu hao, party hoặc lịch sử thất bại.',
    gearedAssumptions: 'Giữ nguyên chiến thuật/boss/sách; cùng bốn pháp bảo chung phẩm Tuyệt tốt nhất về ATK ở bậc hiện tại hoặc thấp hơn. Danh sách mã được xuất theo mỗi mẫu. Không định giá thời gian kiếm đủ đồ.',
    progression: progression(), battles, freshManuals, demonBattles, gearedBattles };
}

function runCLI(args = process.argv.slice(2)) {
  const n = Number(args.find(x => x.startsWith('--runs='))?.slice(7) || 128);
  if (!Number.isInteger(n) || n < 1 || n > 4096) throw Error('--runs cần là số nguyên từ 1 đến 4096.');
  const result = report(n);
  if (args.includes('--json')) { process.stdout.write(JSON.stringify(result, null, 2) + '\n'); return; }
  console.log(result.seed + '\n' + result.assumptions);
  console.table(result.progression.map(x => ({ tier: x.realm, 'Thể (h)': x.bodyHours.toFixed(2), 'Pháp (h)': x.mageHours.toFixed(2), 'Thể/Pháp': x.ratio.toFixed(3) })));
  for (const [name, rows] of [['Cùng công pháp', result.battles], ['Starter vừa học', result.freshManuals], ['Nhập Ma', result.demonBattles], ['Cùng bốn pháp bảo Tuyệt', result.gearedBattles]]) {
    console.log(name);
    console.table(rows.map(x => ({ path: x.path, tier: x.realm, 'thắng %': (x.win * 100).toFixed(1), lượt: x.turns.toFixed(2), 'HP còn %': (x.hp * 100).toFixed(1), CP: F.fmt(x.cp) })));
  }
}
if (require.main === module) runCLI();
module.exports = { make, fight, sample, progression, report, runCLI, sharedGear };
