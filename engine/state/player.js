// @ts-nocheck - đang chuyển sang ES module: kiểu import suy luận từ dữ liệu; sẽ gõ kiểu rõ ràng ở bước sau
/* Trạng thái người chơi (schema V12), khởi tạo và chuyển bản lưu V4–V12.
   Chỉ phụ thuộc data/; game.js truyền lớp Game vào normalize để tránh import vòng. */
const root = typeof window !== 'undefined' ? window : globalThis;

  import F from '../../data/formulas.js';
  import C from '../../data/character.js';
  import D from '../../data/catalog.js';
  import A from '../../data/adventures.js';
  import DESIGN from '../../data/design.js';
  import MANUALS from '../../data/manuals.js';
  import social from '../../data/social.js';
  import STORY from '../../data/story.js';
  import quests from '../rules/quest-chain.js';
  import CULTIVATION from '../../data/path-cultivation.js';
  import RELATIONS from '../../data/relations.js';
  import BEASTS from '../../data/beasts.js';
  import STUDY from '../../data/study.js';
  import ENEMIES from '../../data/enemies.js';
  import ITEM_STATE from './item-system.js';
  const { RACES, LEGACY_RACES, TALENT_INFO, TALENT_MAX, META_UPGRADES, META_ACHIEVEMENTS, rootType } = C;
  const { item, pill } = D;
  const { ELEMENT_NAMES, DUNGEONS, SECTS, SECT_MISSIONS, ENCOUNTERS } = A;
  const VERSION = 12, SUPPORTED_VERSIONS = Object.freeze([4, 5, 6, 7, 8, 9, 10, 11, 12]), MAX = 1e100;
  const finite = (v, fallback = 0, max = MAX) => Number.isFinite(Number(v)) ? Math.max(0, Math.min(max, Number(v))) : fallback;
  const integer = (v, fallback = 0, max = 1e9) => Math.floor(finite(v, fallback, max));
  const uniq = xs => [...new Set(xs)];
  const object = v => !!v && typeof v === 'object' && !Array.isArray(v);
  const cleanStatus = x => object(x) && ['đóng băng', 'choáng', 'độc', 'chảy máu'].includes(x.type)
      ? { type: x.type, turns: Math.max(0, integer(x.turns, 0, 99)), stacks: Math.max(1, integer(x.stacks, 1, 9)),
        pct: finite(x.pct, 0, 1), damage: finite(x.damage, 0, MAX) } : null;

  const storyDefault = () => ({ read: {}, flags: {} });
  const chainDefault = () => quests.normalize(null);
  const storyEntries = [
    ...Object.values(STORY.NPCS).flatMap(tiers => Object.values(tiers))
  ];
  const storyById = Object.fromEntries(storyEntries.map(entry => [entry.id, entry]));

  const initialBag = () => ({
    [pill(2)]: 4, [pill(1)]: 3, [pill(7)]: 1,
    'HERB-001': 8, 'HERB-002': 8, 'HERB-003': 4, 'TAL-001': 2,
    'EQ-001': 1, 'EQ-005': 1, 'BT-001': 1, 'SEED-HERB-001': 2, 'MAT-002': 4
  });
  const designCombatDefault = () => ({
    shield: 0, shieldEnd: 0, heal: null, bleed: null, ward: null,
    buffs: [], enemyEffects: [], itemCooldowns: {}, manualCooldowns: {}
  });
  const metaDefault = () => ({ points: 0, totalPoints: 0, upgrades: { exp: 0, stone: 0, life: 0, luck: 0 }, achievements: {}, history: [] });
  const normalizeMeta = (raw, now = 0) => {
    const m = metaDefault();
    if (!object(raw)) return m;
    m.points = integer(raw.points, 0, 1e9);
    m.totalPoints = Math.max(m.points, integer(raw.totalPoints, 0, 1e9));
    for (const key of Object.keys(META_UPGRADES)) m.upgrades[key] = Math.min(META_UPGRADES[key].max, integer(raw.upgrades?.[key], 0, META_UPGRADES[key].max));
    const ids = new Set(META_ACHIEVEMENTS.map(a => a.id));
    if (object(raw.achievements)) for (const [id, at] of Object.entries(raw.achievements).slice(0, 64)) {
      if (ids.has(id)) m.achievements[id] = finite(at, now, now) || now;
    }
    if (Array.isArray(raw.history)) m.history = raw.history.filter(h => object(h) && typeof h.name === 'string').slice(0, 20).map(h => ({
      name: h.name.slice(0, 24), realm: integer(h.realm, 0, 13), stage: integer(h.stage, 1, 9),
      rebirths: integer(h.rebirths, 0, 1e6), daoVan: finite(h.daoVan), at: finite(h.at, 0, now),
      cause: String(h.cause || 'Trọng sinh').slice(0, 40)
    }));
    return m;
  };

  const sectDefault = () => ({
    joined: false, id: '', discipleClass: '', contribution: 0, earned: 0, blessing: false,
    claimedDay: '', mission: null, missionsDone: 0, repeat: false, last: null
  });
  const adventureDefaults = () => ({
    sect: sectDefault(),
    dungeon: { active: null, run: null, records: {}, last: null },
    encounter: { index: 0, usedAt: 0, clock: 0, total: 0, journal: {}, recent: [] }
  });

  function createBase(now) {
    return {
      version: VERSION, death: null, destiny: 'none', presencePaused: false, created: false, name: 'Hàn Thiên Sơn', gender: 'nam', race: 'pham',
      roots: [], rootType: '', rootSub: '', rootMeasured: false, chaosTries: 0,
      talent: { tuongMao: 0, phucDuyen: 0, canCot: 0, ngoTinh: 0, vanKhi: 0 },
      starterTalentPoints: 0,
      path: '', branch: '', bodyElement: '', branchChangedAt: 0,
      pavilion: { tuongMao: 0, phucDuyen: 0, canCot: 0, ngoTinh: 0, vanKhi: 0, coDuyen: 0 },
      realm: 0, stage: 1, qi: 0, hp: 100, mp: 100, stone: 380, jade: 6, zone: 0,
      cultivation: CULTIVATION.normalize(null),
      beasts: BEASTS.defaults(),
      study: STUDY.defaults(),
      itemSystem: ITEM_STATE.defaults(),
      auto: false, enemyHp: 0, enemyNum: 0, combatClock: 0, manualAt: 0, enemyKind: 'thường',
      exploration: { active: null, last: null },
      retreat: { active: null, report: null },
      bag: initialBag(), equipment: [], tech: [1, 1, 1, 1], cooldowns: [0, 0, 0, 0],
      learned: {}, activeManuals: [], pity: 0, breakBonus: 0, shield: 0, reduction: 0,
      pillUses: 0, pillRealmExp: 0, permanent: 0, buffs: [], debuffs: [],
      tamMa: 0, demon: { active: false, origin: '', path: '', known: false, at: 0 },
      karma: { flags: {}, log: [] },
      totalRunExp: 0, daoVan: 0, rebirths: 0, rebirthKeep: 0, completed: false,
      bodyInjury: null, guardianReadyAt: 0, acupoints: { atk: 0, def: 0, heal: 0, speed: 0 },
      offlineCap: 0, offlineEff: 0, age: 18, extraLife: 0, alchemySkill: 0, craftBoost: 0,
      craftQueue: [], garden: [], gardenSoils: ['đất thường', 'linh điền', 'hỏa địa', 'hàn đàm', ...Array(8).fill('đất thường')], // 12 ô; bốn ô đầu giữ loại đất cũ, tám ô mới là đất thường
      offlineKills: 0, yaoValue: 0, progress: { kill: 0, meditate: 0, travel: 1, breaks: 0, alchemy: 0 },
      claimed: [], locations: [0], npcAffinities: {}, npcQuests: {}, adventurePoints: 0, borrowedBook: '',
      auction: { offers: {}, cycle: Math.floor(now / 3600000), pausedMs: 0 },
      social: { friends: {}, pvp: { mode: 'players', rating: 1000, wins: 0, losses: 0, streak: 0, best: 1000, lastAt: 0 }, lastDiscuss: 0, partner: null, partnerRebindAt: 0 },
      alchemySupport: { offer: null, boost: null, readyAt: 0 },
      meta: metaDefault(), story: storyDefault(), chain: chainDefault(), relations: RELATIONS.normalize(null, now), designCombat: designCombatDefault(),
      settings: {
        reducedMotion: false, motionMode: 'auto', season: 'auto', seasonEffects: true,
        cultivationEffects: true, combatEffects: true, music: true, musicVolume: 40, musicTrack: 'auto'
      },
      logs: ['Một đạo cơ duyên mở ra nơi Thanh Vân Sơn.'],
      createdAt: now, lastSaved: now, lastUpdate: now, tick: 0
    };
  }

  function create(now = 0) {
    return { ...createBase(now), ...adventureDefaults() };
  }

  /* Nhiệm vụ/bí cảnh/kỳ ngộ nằm trong state nhưng dữ liệu định nghĩa ở data/adventures.js. */
  function normalizeAdventures(x, raw, now, Game, timerNow = now) {
    const old = object(raw.sect) ? raw.sect : {}, joined = !!old.joined;
    const id = joined ? (SECTS.some(s => s.id === old.id) ? old.id : 'thanhvan') : '';
    x.sect = {
      ...sectDefault(), joined, id,
      discipleClass: joined ? (Object.hasOwn(A.SECT_DISCIPLES, old.discipleClass) ? old.discipleClass : A.sectDiscipleForRoot(x.rootType, id)?.id || '') : '',
      contribution: finite(old.contribution),
      earned: Math.max(finite(old.earned), finite(old.contribution), raw.version < 7 ? integer(old.missionsDone) * 35 : 0),
      blessing: joined && !!old.blessing,
      claimedDay: String(old.claimedDay || '').slice(0, 10),
      missionsDone: integer(old.missionsDone),
      repeat: joined && !!old.repeat
    };
    const g = new Game(x);
    const m = old.mission, def = SECT_MISSIONS.find(s => s.id === m?.id);
    if (joined && object(m) && def && g.sectMissions().includes(def) && Number.isFinite(Number(m.end))) {
      const end = finite(m.end, timerNow, timerNow + def.seconds * 1000);
      x.sect.mission = {
        id: def.id,
        start: Math.min(end, finite(m.start, Math.max(0, end - def.seconds * 1000), timerNow)),
        end,
        realm: integer(m.realm, x.realm, x.realm),
        stage: Math.max(1, integer(m.stage, x.stage, F.STAGES[x.realm])),
        featured: !!m.featured,
        chance: def.legacy ? 1 : Math.max(.1, finite(m.chance, .8, .98))
      };
    }

    const cleanResult = (v, defs) => {
      if (!object(v) || !defs.some(d => d.id === v.id)) return null;
      return {
        id: v.id, at: finite(v.at, 0, now), text: String(v.text || '').slice(0, 500),
        stone: finite(v.stone), exp: finite(v.exp), contribution: integer(v.contribution),
        success: !!v.success, floors: integer(v.floors, 0, 10), first: !!v.first
      };
    };
    x.sect.last = cleanResult(old.last, SECT_MISSIONS);

    x.dungeon = { active: null, run: null, records: {}, last: cleanResult(raw.dungeon?.last, DUNGEONS) };
    for (const d of DUNGEONS) {
      const r = raw.dungeon?.records?.[d.id];
      if (!object(r)) continue;
      x.dungeon.records[d.id] = {
        best: integer(r.best, 0, d.floors), runs: integer(r.runs), clears: integer(r.clears),
        firstAt: finite(r.firstAt, 0, now)
      };
    }
    const a = raw.dungeon?.active, dungeon = DUNGEONS.find(d => d.id === a?.id);
    if (object(a) && dungeon && x.realm >= dungeon.realm && object(a.stats) && !x.sect.mission && Number.isFinite(Number(a.end))) {
      const end = finite(a.end, timerNow, timerNow + dungeon.seconds * 1000), stats = {};
      for (const k of ['HP', 'ATK', 'DEF', 'CRIT', 'DODGE']) stats[k] = finite(a.stats[k], 0, k === 'CRIT' ? .75 : k === 'DODGE' ? .6 : 1e50);
      // Modern runs keep their entry snapshot, including after changing equipment.
      if (Number.isFinite(a.stats.COMBO_CHANCE)) {
        const caps = D.COMBAT_ATTRIBUTES.CAPS;
        for (const [key, cap] of [['ACCURACY', caps.accuracy], ['CRIT_RESIST', caps.critResist],
          ['COMBO_RESIST', caps.comboResist], ['COMBO_CHANCE', caps.comboChance], ['COMBO_DMG', caps.comboMultiplier]])
          stats[key] = finite(a.stats[key], 0, cap);
        stats.CRIT_DMG = finite(a.stats.CRIT_DMG, 1.5, 10);
      }
      const cultivation = Object.hasOwn(a, 'cultivationCombat') && object(a.cultivationCombat) ? a.cultivationCombat : {};
      const cultivationValue = (key, max) => Object.hasOwn(cultivation, key) && typeof cultivation[key] === 'number' ? finite(cultivation[key], 0, max) : 0;
      if (stats.HP > 0 && stats.ATK > 0) x.dungeon.active = {
        id: dungeon.id,
        start: Math.min(end, finite(a.start, end - dungeon.seconds * 1000, timerNow)),
        end, seed: integer(a.seed, 1, 4294967295), stats,
        hp: finite(a.hp, stats.HP, stats.HP),
        affinity: Math.max(-.35, Math.min(.6, Number(a.affinity) || 0)),
        cultivationCombat: { penetration: cultivationValue('penetration', 1), critDamage: cultivationValue('critDamage', 8.5) }
      };
      const body = a.bodyCombat, bodyBranch = object(body) ? C.normalizeBodyBranch(body.branch) : '';
      if (x.dungeon.active && x.path === 'the' && bodyBranch) {
        const branch = C.BODY_BRANCHES[bodyBranch];
        x.dungeon.active.bodyCombat = {
          branch: bodyBranch, bodyElement: '',
          healPower: finite(body.healPower, 1 + (branch.heal || 0), 1000)
        };
        x.dungeon.active.stats.CRIT_DMG = finite(a.stats.CRIT_DMG, 1.5, 10);
      }
    }

    /* Chuyến bí cảnh tương tác (đánh từng lượt): giữ nguyên qua lưu/tải, loại bỏ nếu dữ liệu không hợp lệ. */
    const rn = raw.dungeon?.run, runDef = DUNGEONS.find(d => d.id === rn?.id);
    if (object(rn) && runDef && x.realm >= runDef.realm && !x.dungeon.active && !x.sect.mission) {
      const enemyMax = finite(rn.enemyMax, 0, 1e60), staMax = Math.max(1, finite(rn.staMax, 100, 1e4));
      if (enemyMax > 0) {
        const floor = Math.max(1, integer(rn.floor, 1, runDef.floors));
        x.dungeon.run = {
          id: runDef.id, floor, enemyMax, enemyHp: Math.min(enemyMax, finite(rn.enemyHp, enemyMax, 1e60) || enemyMax),
          sta: Math.min(staMax, finite(rn.sta, staMax, 1e4)), staMax, turn: integer(rn.turn, 0, 1e6),
          intent: rn.intent === 'heavy' ? 'heavy' : 'light', healCd: integer(rn.healCd, 0, 10),
          cleared: Math.min(floor - 1, integer(rn.cleared, 0, runDef.floors)),
          shield: finite(rn.shield, 0, MAX), bonusDef: finite(rn.bonusDef, 0, MAX), bonusDodge: finite(rn.bonusDodge, 0, 1),
          itemSystem: ITEM_STATE.normalizeBattle(rn.itemSystem, now),
          enemyAI: ENEMIES.normalizeState(rn.enemyAI),
          guard: rn.guard === true, damageCut: finite(rn.damageCut, 0, .9), powerCd: integer(rn.powerCd, 0, 99),
          statuses: Array.isArray(rn.statuses) ? rn.statuses.map(cleanStatus).filter(Boolean).slice(0, 16) : [],
          enemyStatuses: Array.isArray(rn.enemyStatuses) ? rn.enemyStatuses.map(cleanStatus).filter(Boolean).slice(0, 16) : [],
          log: Array.isArray(rn.log) ? rn.log.slice(0, 6).map(v => String(v).slice(0, 160)) : [], cd: {}
        };
        if (object(rn.cd)) for (const [k, v] of Object.entries(rn.cd).slice(0, 64)) {
          const n = integer(v, 0, 99);
          if (n > 0) x.dungeon.run.cd[String(k).slice(0, 80)] = n;
        }
      }
    }

    const e = object(raw.encounter) ? raw.encounter : {};
    x.encounter = {
      index: integer(e.index), usedAt: finite(e.usedAt, 0, now),
      clock: finite(e.clock, 0, A.ENCOUNTER_INTERVAL - .001),
      total: 0, journal: {}, recent: []
    };
    for (const d of ENCOUNTERS) {
      const r = e.journal?.[d.id];
      if (!object(r) || !integer(r.count)) continue;
      x.encounter.journal[d.id] = { count: integer(r.count), firstAt: finite(r.firstAt, 0, now), lastAt: finite(r.lastAt, 0, now) };
      x.encounter.total += integer(r.count);
    }
    if (Array.isArray(e.recent)) x.encounter.recent = e.recent
      .filter(v => object(v) && ENCOUNTERS.some(d => d.id === v.id)).slice(0, 12)
      .map(v => ({ id: v.id, at: finite(v.at, 0, now), text: String(v.text || '').slice(0, 500) }));
  }

  function normalize(raw, now, Game) {
    /* Bản lưu Tiên Vân 8.0 (V4) bọc dữ liệu trong player/creation. */
    if (object(raw) && object(raw.player) && (raw.version === undefined || raw.version === 4)) {
      const p = raw.player, c = raw.creation || {};
      const oldNames = ['Luyện Khí', 'Trúc Cơ', 'Kim Đan', 'Nguyên Anh', 'Hóa Thần', 'Luyện Hư', 'Hợp Thể', 'Đại Thừa', 'Chân Tiên', 'Tiên Vương', 'Tiên Đế'];
      const elements = { Kim: 'kim', Mộc: 'moc', Thủy: 'thuy', Hỏa: 'hoa', Thổ: 'tho' };
      raw = {
        ...create(now), version: 5, created: true,
        name: c.daoHieu || 'Vô Danh', gender: c.gender, race: c.race,
        realm: Math.max(0, oldNames.indexOf(p.realmName)), stage: p.realmLevel || 1, qi: p.tuvi || 0,
        stone: raw.resources?.jade ?? p.lingThach ?? 380, jade: raw.resources?.gold ?? p.tienNgoc ?? 6,
        roots: Array.isArray(c.elements) ? Object.entries(elements).map(([name, e]) => (c.elements.includes(name) || c.elements.includes(e)) ? 72 : 30) : [72, 41, 38, 55, 47],
        rootType: undefined, lastSaved: now, lastUpdate: now
      };
    }
    if (!object(raw) || !SUPPORTED_VERSIONS.includes(raw.version) || !raw.created) return null;

    // V11→V12 chỉ đổi phân cấp đạo lộ. Timer online vẫn đứng ở checkpoint đã lưu:
    // advance(offline) sẽ dời chúng khi đồng bộ; đọc bản lưu không được làm hết hạn trước.
    const timerNow = raw.version === 11 ? finite(raw.lastUpdate, finite(raw.lastSaved, now)) : now;
    if (raw.version === 11) now = Math.max(now, timerNow);
    const x = create(now), old = raw.version < 6;
    x.created = true;
    x.presencePaused = !!raw.presencePaused;
    x.destiny = Object.hasOwn(META_UPGRADES, raw.destiny) ? raw.destiny : 'none';
    if (object(raw.death) && ['tribulation', 'body', 'pvp', 'combat', 'lifespan'].includes(raw.death.cause)) x.death = { cause: raw.death.cause, at: finite(raw.death.at, now, now) };
    x.name = String(raw.name || x.name).slice(0, 24);
    x.gender = raw.gender === 'nu' ? 'nu' : 'nam';
    x.race = RACES.some(r => r[0] === raw.race) ? raw.race : LEGACY_RACES[raw.race] || 'pham';
    /* Linh căn chỉ có sau lần đo đầu tiên. Bản lưu cũ đã có điểm hệ vẫn được
       coi là đã đo để không mất dữ liệu; bản lưu mới để trống chờ Vấn Linh Đài. */
    const hasRoots = Array.isArray(raw.roots) && raw.roots.length === 5 && (raw.roots.some(v => Number(v) > 0) || raw.rootType === 'Vô');
    if (raw.rootMeasured === false || !hasRoots) {
      x.roots = []; x.rootType = ''; x.rootSub = ''; x.rootMeasured = false;
    } else {
      x.roots = raw.roots.map(v => integer(v, 0, 100));
      x.rootType = F.LINH_CAN_RATE[raw.rootType] ? raw.rootType : rootType(x.roots);
      x.rootSub = x.rootType === 'Dị' ? (C.DI_LINH_CAN[raw.rootSub] ? raw.rootSub : C.diFromRoots(x.roots)) : '';
      x.rootMeasured = true;
    }
    /* Đạo lộ: rỗng với nhân vật cũ chưa chọn; giá trị lạ bị bỏ. */
    x.path = ['kiem', 'dan'].includes(raw.path) ? 'phap'
      : typeof raw.path === 'string' && Object.hasOwn(C.PATHS, raw.path) ? raw.path : '';
    x.cultivation = CULTIVATION.normalize(raw.cultivation);
    x.realm = integer(raw.realm, 0, 13);
    if (old) x.realm = [0, 1, 2, 3, 4, 5, 6, 7, 9, 10, 12][Math.min(x.realm, 10)];
    const bodyMax = () => (x.path === 'the' ? F.BODY.STAGES : F.STAGES[x.realm]);
    x.stage = old
      ? Math.min(bodyMax(), 1 + Math.floor((integer(raw.stage, 1, 9) - 1) * bodyMax() / 9))
      : Math.max(1, integer(raw.stage, 1, bodyMax()));
    /* Thể tu chỉ đứng ở 9 bậc sức mạnh riêng. Bản lưu cũ (hoặc gian lận) ở bậc
       không thuộc hệ Thể tu được đưa về đại cảnh giới gần nhất không thấp hơn. */
    if (x.path === 'the' && F.body_index(x.realm) < 0) {
      const i = F.BODY.SLOTS.findIndex(s => s >= x.realm);
      x.realm = F.BODY.SLOTS[i < 0 ? F.BODY.SLOTS.length - 1 : i];
      x.stage = Math.min(F.BODY.STAGES, Math.max(1, x.stage));
    }

    x.beasts = BEASTS.normalize(raw.beasts, x.realm);
    const floats = ['qi', 'hp', 'mp', 'stone', 'jade', 'totalRunExp', 'daoVan', 'age', 'extraLife', 'alchemySkill', 'combatClock', 'offlineKills', 'yaoValue', 'tick'];
    for (const k of floats) x[k] = finite(raw[k], x[k]);
    if (old) {
      const oldNeed = 310 * 1.43 ** integer(raw.realm) * 1.25 ** (integer(raw.stage, 1) - 1);
      x.qi = Math.min(1, finite(raw.qi) / oldNeed) * F.exp_need(x.realm, x.stage - 1);
      x.totalRunExp = 0;
      for (let r = 0; r < x.realm; r++) x.totalRunExp += F.realm_exp_total(r);
      for (let s = 0; s < x.stage - 1; s++) x.totalRunExp += F.exp_need(x.realm, s);
      x.totalRunExp += x.qi;
    }

    x.tamMa = integer(raw.tamMa, 0, A.TAM_MA_MAX);
    /* Nhập Ma V1: một trạng thái, giữ nguyên đạo lộ gốc. Chỉ nhận nguồn đã biết. */
    const demon = object(raw.demon) ? raw.demon : {};
    x.demon = {
      active: demon.active === true,
      origin: ['heart_demon', 'demonic_manual'].includes(demon.origin) ? demon.origin : '',
      path: ['the', 'phap', 'kiem'].includes(demon.path) ? demon.path : '',
      known: demon.known === true,
      at: finite(demon.at, 0, now)
    };
    if (!x.demon.active) x.demon = { active: false, origin: '', path: '', known: false, at: 0 };
    /* Nhân quả ghi theo sự kiện, không gộp thành một điểm thiện/ác. */
    const karma = object(raw.karma) ? raw.karma : {};
    x.karma = { flags: {}, log: [] };
    if (object(karma.flags)) for (const [k, v] of Object.entries(karma.flags).slice(0, 60))
      if (/^[a-z0-9_.-]{1,40}$/i.test(k) && (typeof v === 'boolean' || typeof v === 'number' || typeof v === 'string'))
        x.karma.flags[k] = typeof v === 'string' ? v.slice(0, 80) : v;
    if (Array.isArray(karma.log)) for (const e of karma.log.slice(-40)) if (object(e) && typeof e.key === 'string')
      x.karma.log.push({ at: finite(e.at, 0, now), key: e.key.slice(0, 40), choice: String(e.choice || '').slice(0, 40), text: String(e.text || '').slice(0, 160) });
    x.adventurePoints = integer(raw.adventurePoints, 0, 1e9);
    x.borrowedBook = A.SECT_BOOKS.some(book => book.id === raw.borrowedBook) ? raw.borrowedBook : '';
    for (const k of ['pity', 'rebirths', 'offlineCap', 'offlineEff', 'pillUses', 'enemyNum', 'chaosTries'])
      x[k] = integer(raw[k], 0, k === 'pity' ? 15 : k.startsWith('offline') ? 8 : 1e9);

    x.starterTalentPoints = integer(raw.starterTalentPoints, 0, C.PAVILION.starterTalentMax);
    /* V12: Kiếm/Đan cũ nhập về nhánh Pháp, không đổi tu vi, trang bị hay công pháp. */
    const storedBranch = typeof raw.branch === 'string' ? raw.branch : '';
    x.branch = ['kiem', 'dan'].includes(raw.path) ? raw.path
      : x.path === 'the' ? C.normalizeBodyBranch(storedBranch)
        : Object.hasOwn(C.branchesFor(x.path), storedBranch) ? storedBranch : '';
    x.bodyElement = '';
    x.branchChangedAt = finite(raw.branchChangedAt, 0, now + 86400000);
    x.talent = /** @type {any} */ ({});
    let talentTotal = 0;
    const allowedTalent = TALENT_MAX + x.starterTalentPoints;
    for (const t of TALENT_INFO) {
      const v = Math.max(0, Math.min(allowedTalent - talentTotal, integer(raw.talent?.[t.key], 0, TALENT_MAX)));
      x.talent[t.key] = v;
      talentTotal += v;
    }
    for (const [k, max] of Object.entries({ breakBonus: 10, shield: 8, reduction: .4, pillRealmExp: MAX, permanent: .15, rebirthKeep: .8, craftBoost: 2 }))
      x[k] = finite(raw[k], 0, max);
    if (old && raw.breakBuff) x.breakBonus = .3;

    x.completed = !!raw.completed;
    x.auto = false; // Chế độ tự chiến cũ đã bỏ khỏi game.
    const ex = raw.exploration, active = ex?.active;
    const validKind = ['monster', 'npc', 'encounter'];
    /* Trận đấu theo lượt nằm trong sự kiện quái. Chỉ giữ trường cần thiết để
       tải lại giữa trận mà không phục hồi buff ngoài ý muốn. */
    const cleanBattle = rawB => {
      if (!object(rawB) || !['active', 'won', 'lost', 'fled'].includes(rawB.state)) return null;
      const enemyMax = Math.max(1, finite(rawB.enemyMax, 1, MAX)), cd = {};
      if (object(rawB.cd)) for (const [k, v] of Object.entries(rawB.cd).slice(0, 64)) {
        const n = integer(v, 0, 99);
        if (n > 0) cd[String(k).slice(0, 80)] = n;
      }
      const out = {
        itemSystem: ITEM_STATE.normalizeBattle(rawB.itemSystem, now),
        enemyAI: ENEMIES.normalizeState(rawB.enemyAI),
        state: rawB.state, turn: Math.max(1, integer(rawB.turn, 1, 1e6)), enemyMax,
        enemyHp: Math.min(enemyMax, finite(rawB.enemyHp, enemyMax, enemyMax)),
        intent: rawB.intent === 'heavy' ? 'heavy' : 'light', guard: !!rawB.guard,
        healCd: integer(rawB.healCd, 0, 99), powerCd: integer(rawB.powerCd, 0, 99),
        shield: finite(rawB.shield, 0, MAX), damageCut: finite(rawB.damageCut, 0, .9),
        bonusDef: finite(rawB.bonusDef, 0, MAX), bonusDodge: finite(rawB.bonusDodge, 0, 1), cd,
        statuses: Array.isArray(rawB.statuses) ? rawB.statuses.map(cleanStatus).filter(Boolean).slice(0, 16) : [],
        enemyStatuses: Array.isArray(rawB.enemyStatuses) ? rawB.enemyStatuses.map(cleanStatus).filter(Boolean).slice(0, 16) : [],
        remaining: finite(rawB.remaining, 0, 600000), result: String(rawB.result || '').slice(0, 300),
        log: Array.isArray(rawB.log) ? rawB.log.filter(v => typeof v === 'string').slice(0, 8).map(v => v.slice(0, 240)) : []
      };
      if (object(rawB.ward) && integer(rawB.ward.turns, 0, 99) > 0)
        out.ward = { turns: integer(rawB.ward.turns, 1, 99), reduce: finite(rawB.ward.reduce, 0, 1) };
      if (object(rawB.atkBuff) && integer(rawB.atkBuff.turns, 0, 99) > 0)
        out.atkBuff = { turns: integer(rawB.atkBuff.turns, 1, 99), points: finite(rawB.atkBuff.points, 0, 10) };
      if (object(rawB.regen) && integer(rawB.regen.turns, 0, 99) > 0)
        out.regen = { amount: finite(rawB.regen.amount, 0, MAX), turns: integer(rawB.regen.turns, 1, 99) };
      return out;
    };
    const cleanEvent = e => {
      if (!object(e) || !validKind.includes(e.kind)) return null;
      const body = { kind: e.kind, eventId: ENCOUNTERS.some(v => v.id === e.eventId) ? e.eventId : '',
        npcId: typeof e.npcId === 'string' && Object.hasOwn(DESIGN.npc, e.npcId) ? e.npcId : '',
        text: String(e.text || '').slice(0, 500), name: String(e.name || '').slice(0, 100),
        cleared: !!e.cleared, choice: Number.isInteger(e.choice) && e.choice >= 0 && e.choice <= 2 ? e.choice : -1,
        start: finite(e.start, 0, timerNow), end: finite(e.end, 0, timerNow + 600000) };
      body.battle = e.kind === 'monster' ? cleanBattle(e.battle) : null;
      return body;
    };
    x.exploration = { active: cleanEvent(active), last: cleanEvent(ex?.last) };
    if (x.exploration.active && (x.exploration.active.end <= x.exploration.active.start ||
        x.exploration.active.end > x.exploration.active.start + 600000)) x.exploration.active = null;
    x.zone = old ? Math.min(x.realm, [0, 0, 1, 2, 3, 5, 9][integer(raw.zone, 0, 6)]) : integer(raw.zone, 0, x.realm);
    x.enemyKind = ['thường', 'tinh anh', 'boss', 'boss kiếp'].includes(raw.enemyKind) ? raw.enemyKind : 'thường';

    x.bag = /** @type {any} */ ({});
    if (object(raw.bag)) for (const [key, value] of Object.entries(raw.bag)) {
      if (!item(key)) continue;
      const q = integer(value, 0, 1e9);
      if (q) x.bag[key] = q;
    }
    const validKeys = (values, kind) => Array.isArray(values)
      ? uniq(values.filter(k => item(k)?.kind === kind && x.bag[k] > 0 && item(k).tier <= x.realm + 1))
      : [];
    x.equipment = validKeys(raw.equipment, 'EQ').slice(0, 4);
    x.tech = Array.from({ length: 4 }, (_, i) => Math.max(1, integer(raw.tech?.[i], 1, 21)));
    x.cooldowns = Array.from({ length: 4 }, (_, i) => finite(raw.cooldowns?.[i], 0, timerNow + 86400000));

    const dc = object(raw.designCombat) ? raw.designCombat : {};
    x.designCombat.shield = finite(dc.shield);
    x.designCombat.shieldEnd = finite(dc.shieldEnd, 0, timerNow + 86400000);
    if (x.designCombat.shieldEnd <= timerNow) { x.designCombat.shield = 0; x.designCombat.shieldEnd = 0; }
    if (object(dc.heal) && Number.isFinite(Number(dc.heal.end)) && dc.heal.end > timerNow)
      x.designCombat.heal = { amount: finite(dc.heal.amount), last: finite(dc.heal.last, timerNow, timerNow), end: finite(dc.heal.end, timerNow, timerNow + 86400000) };
    if (object(dc.bleed) && Number.isFinite(Number(dc.bleed.end)) && dc.bleed.end > timerNow)
      x.designCombat.bleed = { pct: finite(dc.bleed.pct, 0, 1), last: finite(dc.bleed.last, timerNow, timerNow), end: finite(dc.bleed.end, timerNow, timerNow + 86400000) };
    if (object(dc.ward) && Number.isFinite(Number(dc.ward.end)) && dc.ward.end > timerNow)
      x.designCombat.ward = { reduce: finite(dc.ward.reduce, 0, 1), end: finite(dc.ward.end, timerNow, timerNow + 86400000) };
    if (Array.isArray(dc.buffs)) x.designCombat.buffs = dc.buffs
      .filter(b => object(b) && ['def', 'dodge'].includes(b.type) && Number.isFinite(Number(b.end)) && b.end > timerNow)
      .slice(0, 32)
      .map(b => ({ type: b.type, value: finite(b.value, 0, b.type === 'dodge' ? 1 : MAX), end: finite(b.end, timerNow, timerNow + 86400000) }));
    if (Array.isArray(dc.enemyEffects)) x.designCombat.enemyEffects = dc.enemyEffects
      .filter(e => object(e) && ['freeze', 'stun', 'poison', 'bleed'].includes(e.type) &&
        (e.source === 'root' || item(e.source)?.kind === 'EQ') && Number.isFinite(Number(e.end)) && e.end > timerNow)
      .slice(0, 32)
      .map(e => ({
        type: e.type, source: e.source, end: finite(e.end, timerNow, timerNow + 86400000),
        last: finite(e.last, timerNow, timerNow), stacks: Math.max(1, integer(e.stacks, 1, 3)),
        damage: finite(e.damage), pct: finite(e.pct, 0, 1)
      }));
    for (const name of ['itemCooldowns', 'manualCooldowns']) {
      if (!object(dc[name])) continue;
      for (const [key, value] of Object.entries(dc[name]).slice(0, 128)) {
        const ref = MANUALS.cooldownRef(key);
        if (name === 'itemCooldowns' ? item(key) : MANUALS.skillOf(item(ref.code), ref.skillIndex))
          x.designCombat[name][key] = finite(value, 0, timerNow + 86400000);
      }
    }

    x.learned = {};
    if (object(raw.learned)) for (const [k, v] of Object.entries(raw.learned))
      if (item(k)?.kind === 'BT') x.learned[k] = finite(v, 0, 1);
    /* Sách tân thủ nghề rèn/vẽ phù mở từ Kết Đan; giữ cơ chế mở nghề của mọi phiên bản. */
    if (x.realm >= 2) for (const k of ['BT-900', 'BT-901']) if (item(k) && !(k in x.learned)) x.learned[k] = .05;
    x.activeManuals = [];
    if (Array.isArray(raw.activeManuals)) {
      const room = MANUALS.slots(x.realm), used = { ngoai: 0, noi: 0 };
      for (const k of uniq(raw.activeManuals)) {
        const sc = MANUALS.school(item(k));
        if (!(k in x.learned) || !(sc in used) || item(k).tier > x.realm + 1 || used[sc] >= room[sc]) continue;
        used[sc]++; x.activeManuals.push(k);
      }
    }
    x.buffs = Array.isArray(raw.buffs) ? raw.buffs
      .filter(b => object(b) && ['rate', 'attack'].includes(b.type) && Number.isFinite(b.end) && b.end > 0)
      .slice(0, 64)
      .map(b => ({ type: b.type, points: finite(b.points, 0, 10), end: finite(b.end, 0, timerNow + 86400000) })) : [];
    x.debuffs = Array.isArray(raw.debuffs) ? raw.debuffs.filter(v => typeof v === 'string').slice(0, 8) : [];
    /* Trọng thương do đột phá Thể tu thất bại: giảm tốc tích Khí Huyết tới hết hạn. */
    x.bodyInjury = object(raw.bodyInjury) && Number.isFinite(Number(raw.bodyInjury.end)) && raw.bodyInjury.end > timerNow
      ? { rate: finite(raw.bodyInjury.rate, 0, 0.5), end: finite(raw.bodyInjury.end, timerNow, timerNow + 86400000), name: 'Trọng thương' }
      : null;
    x.guardianReadyAt = finite(raw.guardianReadyAt, 0, timerNow + 86400000 * 7);
    x.acupoints = { atk: 0, def: 0, heal: 0, speed: 0 };
    if (object(raw.acupoints)) for (const k of Object.keys(x.acupoints)) x.acupoints[k] = integer(raw.acupoints[k], 0, F.BODY.MAX_PER_GROUP);
    const bi = F.body_index(x.realm);
    const acuCap = x.path !== 'the' || bi < 3 ? 0
      : bi === 3 ? Math.min(F.BODY.MAIN_ACUPOINTS, 12 * x.stage)
        : bi < 7 ? F.BODY.MAIN_ACUPOINTS
          : bi === 8 ? F.BODY.MAX_ACUPOINTS
            : Math.min(F.BODY.MAX_ACUPOINTS, F.BODY.MAIN_ACUPOINTS + F.BODY.EXPANSION_PER_GROUP * x.stage);
    /* Chỉ khi đã đủ 9 khiếu mỗi hướng mới mở được 27 hướng; bản lưu cũ bị kẹp lại. */
    const groupCap = bi >= F.BODY.EXPANSION_REALM && Object.values(x.acupoints).every(n => n >= F.BODY.PER_GROUP)
      ? F.BODY.MAX_PER_GROUP : F.BODY.PER_GROUP;
    let acuUsed = 0;
    if (acuCap >= F.BODY.MAIN_ACUPOINTS) {
      /* Ưu tiên khiếu chính đã lưu, rồi giữ phần mở rộng thực sự đã khai mở. */
      const savedAcupoints = { ...x.acupoints };
      for (const k of Object.keys(x.acupoints)) { x.acupoints[k] = Math.min(x.acupoints[k], F.BODY.PER_GROUP); acuUsed += x.acupoints[k]; }
      for (const k of Object.keys(x.acupoints)) {
        const room = Math.min(savedAcupoints[k] - x.acupoints[k], groupCap - x.acupoints[k], Math.max(0, acuCap - acuUsed));
        if (room > 0) { x.acupoints[k] += room; acuUsed += room; }
      }
    } else {
      for (const k of Object.keys(x.acupoints)) {
        x.acupoints[k] = Math.min(x.acupoints[k], groupCap, Math.max(0, acuCap - acuUsed));
        acuUsed += x.acupoints[k];
      }
    }
    for (const k of Object.keys(x.progress)) x.progress[k] = finite(raw.progress?.[k]);
    x.claimed = Array.isArray(raw.claimed)
      ? uniq(raw.claimed.filter(k => ['kill', 'meditate', 'travel', 'breaks', 'alchemy', 'fragments', ...D.NOVICE_QUESTS.map(q => q.id)].includes(k)))
      : [];
    x.locations = Array.isArray(raw.locations)
      ? uniq([0, ...raw.locations.filter(n => Number.isInteger(n) && n >= 0 && n <= x.realm)])
      : [0];

    x.social = { friends: {}, pvp: { mode: 'players', rating: 1000, wins: 0, losses: 0, streak: 0, best: 1000, lastAt: 0 }, lastDiscuss: 0, partner: null, partnerRebindAt: 0 };
    const rawFriends = raw.social?.friends;
    if (object(rawFriends)) for (const [id, v] of Object.entries(rawFriends).slice(0, 64)) {
      if (!/^[a-z0-9_-]{1,24}$/i.test(id) || !object(v)) continue;
      x.social.friends[id] = {
        affinity: finite(v.affinity, 0, 100), metAt: finite(v.metAt, 0, now),
        giftAt: finite(v.giftAt, 0, now), discussAt: finite(v.discussAt, 0, now + 7 * 864e5),
        claimed: Array.isArray(v.claimed) ? [...new Set(v.claimed.filter(n => [25, 50, 75, 100].includes(n)))] : []
      };
    }
    const rawPvp = object(raw.social?.pvp) && raw.social.pvp.mode === 'players' ? raw.social.pvp : {};
    x.social.pvp = {
      mode: 'players',
      rating: finite(rawPvp.rating, 1000, 5000), wins: integer(rawPvp.wins, 0, 1e9),
      losses: integer(rawPvp.losses, 0, 1e9), streak: integer(rawPvp.streak, 0, 1e9),
      best: finite(rawPvp.best, 1000, 5000), lastAt: finite(rawPvp.lastAt, 0, now)
    };
    x.social.lastDiscuss = finite(raw.social?.lastDiscuss, 0, now);
    x.social.partnerRebindAt = finite(raw.social?.partnerRebindAt, 0, now + 7 * 864e5);
    const rp = raw.social?.partner;
    const playerId = v => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
    // Hợp tác dùng giờ thực cho lời mời/hạn nhận; số mẻ hỗ trợ giữ khi nghỉ chơi.
    const support = raw.alchemySupport;
    x.alchemySupport = { offer: null, boost: null, readyAt: 0 };
    if (object(support)) {
      x.alchemySupport.readyAt = finite(support.readyAt, 0, now + 3600000);
      const offer = support.offer, boost = support.boost;
      if (object(offer) && playerId(offer.tutorId) && playerId(offer.tutorPlayerId) && playerId(offer.learnerPlayerId) &&
          Number.isFinite(offer.at) && offer.at >= 0 && offer.at <= now)
        x.alchemySupport.offer = { tutorId: offer.tutorId.toLowerCase(), tutorPlayerId: offer.tutorPlayerId.toLowerCase(),
          learnerPlayerId: offer.learnerPlayerId.toLowerCase(), at: offer.at };
      if (object(boost) && playerId(boost.tutorPlayerId) && Number.isSafeInteger(boost.remaining) && boost.remaining >= 1 && boost.remaining <= 3)
        x.alchemySupport.boost = { remaining: boost.remaining, tutorPlayerId: boost.tutorPlayerId.toLowerCase(),
          tutorName: C.sanitizeText(String(boost.tutorName || '')).slice(0, 60) };
    }
    if (object(rp) && rp.kind === 'player' && playerId(rp.id) && playerId(rp.playerId))
      x.social.partner = { kind: 'player', id: rp.id, playerId: rp.playerId,
        name: String(rp.name || '').slice(0, 60), gender: rp.gender === 'nu' ? 'nu' : 'nam',
        realm: integer(rp.realm, 0, 13), path: Object.hasOwn(C.PATHS, rp.path) ? rp.path : '',
        affinity: finite(rp.affinity, 0, 100), since: finite(rp.since, 0, now),
        songTuAt: finite(rp.songTuAt, 0, now + 864e5), sessions: integer(rp.sessions, 0, 1e6) };
    if (object(raw.npcAffinities)) for (const [id, value] of Object.entries(raw.npcAffinities))
      if (Object.hasOwn(DESIGN.npc, id)) x.npcAffinities[id] = finite(value, 0, 100);
    if (object(raw.npcQuests)) for (const [id, v] of Object.entries(raw.npcQuests)) {
      const steps = Object.hasOwn(DESIGN.npc, id) && social.NPC_QUESTS[DESIGN.npc[id]['vai trò']];
      if (!steps || !object(v)) continue;
      const step = integer(v.step, 0, steps.length);
      const base = v.base !== null && Number.isFinite(Number(v.base)) ? finite(v.base, 0, 1e15) : null;
      x.npcQuests[id] = { step, base: step < steps.length && base !== null && base <= x.progress.kill ? base : null };
    }

    /* Chỉ khôi phục ID và lựa chọn được định nghĩa trong dữ liệu: bản lưu không thể đưa cờ tùy ý vào game. */
    x.story = storyDefault();
    if (object(raw.story?.read)) for (const [id, seen] of Object.entries(raw.story.read))
      if (Object.hasOwn(storyById, id) && seen === true) x.story.read[id] = true;
    if (object(raw.story?.flags)) for (const [id, option] of Object.entries(raw.story.flags))
      if (storyById[id]?.choices?.some(choice => choice.id === option)) x.story.flags[id] = option;

    x.study = STUDY.normalize(raw.study);
    if (x.study.lecture) {
      const m = STUDY.MENTORS.find(m => m.id === x.study.lecture.id), code = x.study.lecture.code, book = item(code);
      const path = book?.system2?.path || (book?.bodyOnly ? 'the' : 'phap');
      if (!book || book.kind !== 'BT' || !(x.learned[code] > 0) || x.learned[code] >= 1 || MANUALS.school(book) === 'nghe' ||
        m.path !== x.path || path !== x.path || book.tier < m.minTier || book.tier > m.maxTier || m.realm <= book.tier ||
        book.system2?.branchId && !D.ITEM_SYSTEM2_RULES.matchesBranch(x, book.system2.branchId)) x.study.lecture = null;
    }
    x.chain = quests.normalize(raw.chain);
    x.relations = RELATIONS.normalize(raw.relations, now);

    x.pavilion = /** @type {any} */ (Object.fromEntries(Object.keys(C.PAVILION.stats).map(k => [k, integer(raw.pavilion?.[k], 0, 20)])));
    x.meta = normalizeMeta(raw.meta, now);
    // V9 không có nâng cấp trả phí hoặc điểm mang qua kiếp. Khi nâng V4-V8,
    // hủy các bonus vĩnh viễn không có nguồn gốc chọn Thiên mệnh ở Khởi Nguyên.
    x.meta.points = x.meta.totalPoints = 0;
    x.meta.upgrades = { exp: 0, stone: 0, life: 0, luck: 0 };
    if (x.destiny !== 'none') x.meta.upgrades[x.destiny] = 1;
    if (raw.version < 9) { x.meta.achievements = {}; x.meta.history = []; }
    if (raw.version < 11) x.pity = 0;
    x.auction.cycle = integer(raw.auction?.cycle, x.auction.cycle, x.auction.cycle);
    x.auction.pausedMs = finite(raw.auction?.pausedMs, 0, Math.max(0, now));
    x.auction.offers = {};
    if (object(raw.auction?.offers)) for (const [k, v] of Object.entries(raw.auction.offers)) {
      if (old && ['0', '1', '2'].includes(k) && finite(v) > 0) x.auction.offers[['EQ-006', 'EQ-002', 'EQ-004'][Number(k)]] = finite(v);
      else if (item(k) && finite(v) > 0) x.auction.offers[k] = finite(v);
    }

    const motionMode = ['auto', 'full', 'reduced'].includes(raw.settings?.motionMode)
      ? raw.settings.motionMode : raw.settings?.reducedMotion ? 'reduced' : 'auto';
    x.settings = {
      reducedMotion: motionMode === 'reduced', motionMode,
      season: ['auto', 'spring', 'summer', 'autumn', 'winter'].includes(raw.settings?.season) ? raw.settings.season : 'auto',
      seasonEffects: raw.settings?.seasonEffects !== false,
      cultivationEffects: raw.settings?.cultivationEffects !== false,
      combatEffects: raw.settings?.combatEffects !== false,
      music: raw.settings?.music !== false,
      musicVolume: Number.isFinite(Number(raw.settings?.musicVolume)) ? Math.max(0, Math.min(100, Math.round(Number(raw.settings.musicVolume)))) : 40,
      musicTrack: ['vo_uu', 'tinh_mien_thu'].includes(raw.settings?.musicTrack) ? raw.settings.musicTrack : 'auto'
    };
    x.logs = Array.isArray(raw.logs) ? raw.logs.slice(0, 38).map(v => String(v).slice(0, 240)) : x.logs;
    x.createdAt = finite(raw.createdAt, now, now);
    x.lastSaved = finite(raw.lastSaved, now);
    x.lastUpdate = finite(raw.lastUpdate, raw.lastSaved || now);
    if (x.lastUpdate > now) {
      x.lastUpdate = now;
      x.lastSaved = now;
      x.logs.unshift('Đồng hồ thiết bị bị chỉnh lùi; quãng bế quan vừa qua không được tính.');
    }
    x.enemyHp = finite(raw.enemyHp);
    x.manualAt = finite(raw.manualAt, 0, now);

    // Phiên bế quan chỉ có từ V10; bản cũ bắt đầu không có phiên hay báo cáo.
    if (raw.version >= 10 && object(raw.retreat)) {
      const cleanSummary = value => {
        if (!object(value) || ![1800, 7200, 28800].includes(value.duration)) return null;
        const loot = {};
        if (object(value.loot)) for (const [code, count] of Object.entries(value.loot).slice(0, 20))
          if (item(code) && integer(count, 0, 1e9) > 0) loot[code] = integer(count, 0, 1e9);
        const study = value.mode === 'study', code = value.code, book = item(code);
        if (value.mode !== undefined && !['study', 'cultivation'].includes(value.mode)) return null;
        if (study && (!book || book.kind !== 'BT' || !(x.learned[code] > 0) || MANUALS.school(book) === 'nghe' ||
          book.tier > x.realm + 1 || (book.system2?.path || (book.bodyOnly ? 'the' : 'phap')) !== x.path ||
          book.system2?.branchId && !D.ITEM_SYSTEM2_RULES.matchesBranch(x, book.system2.branchId))) return null;
        return {
          ...(study ? { mode: 'study', code, masteryStart: finite(value.masteryStart, 0, 1), masteryEnd: finite(value.masteryEnd, 0, 1) } : {}),
          duration: value.duration, startedAt: finite(value.startedAt, now, now),
          seconds: finite(value.seconds, 0, value.duration), exp: finite(value.exp),
          stone: finite(value.stone), stages: integer(value.stages, 0, 100), loot,
          events: Array.isArray(value.events) ? value.events.filter(v => typeof v === 'string').slice(-12).map(v => v.slice(0, 240)) : []
        };
      };
      const active = cleanSummary(raw.retreat.active);
      if (active && Number.isFinite(raw.retreat.active.end)) {
        active.end = finite(raw.retreat.active.end, now, now + active.duration * 1000);
        if (active.end >= x.lastUpdate) x.retreat.active = active;
      }
      const report = cleanSummary(raw.retreat.report);
      if (report && ['finished', 'ready', 'manual', 'death', 'life', 'mastered'].includes(raw.retreat.report.reason))
        x.retreat.report = { ...report, reason: raw.retreat.report.reason, endedAt: finite(raw.retreat.report.endedAt, now, now) };
    }

    x.craftQueue = Array.isArray(raw.craftQueue) ? raw.craftQueue
      .filter(j => object(j) && item(j.code)?.kind === 'PILL' && Number.isFinite(j.end) && Number.isFinite(j.success))
      .slice(0, 3)
      .map(j => {
        const job = {
          code: j.code, end: finite(j.end, timerNow, timerNow + F.craft_time(13) * 1000),
          success: Math.max(.05, finite(j.success, .9, .95)), quality: integer(j.quality, 0, 4)
        };
        // Không thêm trường vào hàng đợi cũ; snapshot mới chỉ nhận kiểu và giới hạn đã biết.
        if (typeof j.alternative === 'boolean') job.alternative = j.alternative;
        if (typeof j.preparation === 'boolean') job.preparation = j.preparation;
        const p = j.profession;
        if (object(p) && p.trade === 'dan') {
          const book = item(p.bookCode), valid = book?.kind === 'BT' && MANUALS.trade(book) === 'dan';
          job.profession = { trade: 'dan', learned: valid && p.learned === true, bookCode: valid ? p.bookCode : null,
            rank: valid ? integer(p.rank, MANUALS.rank(book), 60) : -1,
            craftTierCap: valid ? integer(p.craftTierCap, 0, 13) : 0,
            bonus: valid ? finite(p.bonus, 0, 1) : 0, level: valid ? integer(p.level, 0, 5) : 0 };
        }
        return job;
      }) : [];

    const terrains = ['đất thường', 'linh điền', 'hỏa địa', 'hàn đàm', 'linh điền có trận pháp'];
    x.gardenSoils = x.gardenSoils.slice();
    if (Array.isArray(raw.gardenSoils)) for (let i = 0; i < 12; i++)
      if (terrains.includes(raw.gardenSoils[i])) x.gardenSoils[i] = raw.gardenSoils[i];
    const slots = new Set();
    x.garden = Array.isArray(raw.garden) ? raw.garden
      .filter(g => object(g) && item(g.herb)?.kind === 'HERB' && Number.isFinite(g.end))
      .slice(0, 12)
      .map(g => {
        const defined = DESIGN.seedsByHerb[item(g.herb).code];
        const total = Math.max(60, F.craft_time(item(g.herb).tier) * 2, (defined?.['thời gian trồng (phút)'] || 0) * 60) * 1000;
        const end = finite(g.end, timerNow, timerNow + total);
        const plantedAt = Math.min(end - 1, finite(g.plantedAt, Math.max(0, end - total), timerNow));
        const slot = Number.isInteger(g.slot) && g.slot >= 0 && g.slot < 12 && !slots.has(g.slot)
          ? g.slot : Array.from({ length: 12 }, (_, i) => i).find(i => !slots.has(i));
        slots.add(slot);
        const steps = integer(g.steps, 0, 6);
        return {
          slot, herb: g.herb, end, plantedAt,
          water: finite(g.water, 1, 1), soil: finite(g.soil, .6, 1), pest: !!g.pest,
          steps, good: finite(g.good, 0, steps * 1.25), dry: integer(g.dry, 0, 3), wilt: !!g.wilt
        };
      }) : [];

    if (old) x.logs.unshift('Dấu ấn hành trình cũ đã được tiếp nối; vật phẩm được giữ lại, cảnh giới và tu vi được hiệu chỉnh.');

    x.itemSystem = ITEM_STATE.normalize(raw.itemSystem, now);
    normalizeAdventures(x, raw, now, Game, timerNow);

    const g = new Game(x);
    x.qi = Math.min(x.qi, g.need());
    x.hp = Math.min(x.hp, g.stats(timerNow).HP);
    x.mp = Math.min(x.mp, g.maxMp());
    x.enemyHp = Math.min(x.enemyHp, g.enemy().HP);
    x.pillRealmExp = Math.min(x.pillRealmExp, F.realm_exp_total(x.realm) * F.P.DAN_REALM_CAP);
    return x;
  }

  const API = { VERSION, SUPPORTED_VERSIONS, implemented: true, create, normalize, metaDefault, normalizeMeta, sectDefault };
  root.HU_PLAYER_STATE = API;
  export default API;
export { API as 'module.exports' };
