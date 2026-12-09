// @ts-nocheck - đang chuyển sang ES module: kiểu import suy luận từ dữ liệu; sẽ gõ kiểu rõ ràng ở bước sau
/* Điểm vào engine: ghép dữ liệu + trạng thái + các module luật.
   Chạy trong Node (require) và trình duyệt (classic scripts / file://), không đụng DOM, localStorage, mạng hay timer.
   HU_GAME.READY chỉ là true khi mọi lệnh và hàm bắt buộc đã được cài đặt; HU_GAME.MISSING liệt kê phần còn thiếu. */
const root = typeof window !== 'undefined' ? window : globalThis;

  import F from '../data/formulas.js';
  import SCHEMA from '../data/schema.js';
  import C from '../data/character.js';
  import D from '../data/catalog.js';
  import BODY from '../data/body.js';
  import social from '../data/social.js';
  import society from '../data/society.js';
  import adventures from '../data/adventures.js';
  import manuals from '../data/manuals.js';
  import story from '../data/story.js';
  import cultivation from '../data/path-cultivation.js';
  import beasts from '../data/beasts.js';
  import STUDY from '../data/study.js';
  import ENEMIES from '../data/enemies.js';
  import rule_enemies from './rules/enemies.js';
  import rule_study from './rules/study.js';
  import S from './state/player.js';
  import P from './protocol/commands.js';
  import rule_adapters from './rules/item-adapters.js';
  import rule_items from './rules/item-system.js';
  import rule_skills from './rules/item-skills.js';
  import rule_progression from './rules/progression.js';
  import rule_inventory from './rules/inventory.js';
  import rule_crafting from './rules/crafting.js';
  import rule_combat from './rules/combat.js';
  import rule_world from './rules/world.js';
  import rule_adventures from './rules/adventures.js';
  import rule_social from './rules/social.js';
  import rule_time from './rules/time.js';
  import rule_creation from './rules/creation.js';
  import rule_cultivation from './rules/cultivation.js';
  import rule_quests from './rules/quest-chain.js';
  import rule_relations from './rules/relations.js';
  import rule_beasts from './rules/beasts.js';
  const RULE_FILES = ['enemies', 'item-adapters', 'item-system', 'item-skills', 'progression', 'inventory', 'crafting', 'combat', 'world', 'adventures', 'social', 'time', 'creation', 'cultivation', 'quest-chain', 'relations', 'beasts', 'study'];
  const RULES = [rule_enemies, rule_adapters, rule_items, rule_skills, rule_progression, rule_inventory, rule_crafting, rule_combat, rule_world, rule_adventures, rule_social, rule_time, rule_creation, rule_cultivation, rule_quests, rule_relations, rule_beasts, rule_study];

  /* Phương thức bắt buộc ngoài các lệnh: do rules/time.js và rules/progression.js cung cấp. */
  const REQUIRED_METHODS = Object.freeze(['advance', 'isDead', 'checkMeta']);

  function notImplemented(name) {
    const fn = function () { throw Object.assign(Error('Chưa cài đặt: ' + name), { code: 'NOT_IMPLEMENTED' }); };
    fn.notImplemented = true;
    return fn;
  }

  class Game {
    constructor(state, rng, onLog = null) {
      this.s = state;
      this.rng = typeof rng === 'function' ? rng : () => { throw Error('Thiếu nguồn ngẫu nhiên cho phiên chơi.'); };
      this.onLog = onLog;
    }
    log(message) {
      this.s.logs.unshift(message);
      this.s.logs.length = Math.min(38, this.s.logs.length);
      this.onLog?.(message);
    }
    count(key) { return this.s.bag[key] || 0; }
    add(key, count = 1) {
      if (!D.item(key)) throw Error('Mã vật phẩm không hợp lệ.');
      this.s.bag[key] = Math.min(1e9, this.count(key) + Math.max(0, Math.floor(count)));
    }
    take(key, count = 1) {
      if (this.count(key) < count) throw Error('Không đủ ' + (D.item(key)?.name || 'vật phẩm'));
      this.s.bag[key] -= count;
      if (!this.s.bag[key]) delete this.s.bag[key];
    }
    spend(value) {
      if (!Number.isFinite(value) || value < 0 || this.s.stone < value) throw Error('Không đủ ' + F.currency(this.s.realm).name.toLocaleLowerCase('vi-VN') + '.');
      this.s.stone -= value;
    }
  }
  [...P.types, ...REQUIRED_METHODS].forEach(name => { Game.prototype[name] = notImplemented(name); });

  const realmLabelOf = (realm, stage, path = '') => {
    if (path === 'the') {
      const i = Math.max(0, Math.min(BODY.STAGES - 1, Number(stage) - 1));
      return (F.body_of(realm) || F.body_for_requirement(realm)).name + ' · ' + BODY.STAGE_NAMES[i];
    }
    const n = F.STAGES[realm] || 1;
    const label = n === 4 ? ['Sơ kỳ', 'Trung kỳ', 'Hậu kỳ', 'Đỉnh phong'][stage - 1]
      : realm === 13 ? ['Nhập Đạo', 'Hợp Đạo', 'Vô Thượng'][stage - 1] : 'Tầng ' + stage;
    return (F.REALMS[realm] || '') + ' · ' + label;
  };

  const API = {
    F, SCHEMA, BODY, ENEMIES, SOCIETY: society, ...C, ...D, ...social, ...adventures, STORY: story, MANUALS: manuals, CULTIVATION: cultivation, BEASTS: beasts, STUDY, COMMANDS: P,
    realmName(realm, path = '') {
      if (path === 'the') return (F.body_of(realm) || F.body_for_requirement(realm)).name;
      return F.REALMS[realm] || '';
    },
    stageName(realm, stage, path = '') {
      if (path === 'the') {
        const i = Math.max(0, Math.min(BODY.STAGES - 1, Number(stage) - 1));
        return BODY.STAGE_NAMES[i];
      }
      const n = F.STAGES[realm] || 1;
      if (n === 4) return ['Sơ kỳ', 'Trung kỳ', 'Hậu kỳ', 'Đỉnh phong'][stage - 1] || '';
      if (realm === 13) return ['Nhập Đạo', 'Hợp Đạo', 'Vô Thượng'][stage - 1] || '';
      return 'Tầng ' + stage;
    },
    realmLabelOf,
    nextRealmName(realm, path = '') {
      if (path === 'the') {
        const next = F.body_next_slot(realm);
        return next === null ? 'Hỗn Nguyên viên mãn' : F.body_of(next).name;
      }
      return F.REALMS[realm + 1] || 'Đạo Tổ';
    },
    VERSION: S.VERSION,
    SUPPORTED_VERSIONS: S.SUPPORTED_VERSIONS,
    Game,
    metaDefault: S.metaDefault,
    normalizeMeta: S.normalizeMeta,
    sectDefault: S.sectDefault,
    createCharacter: notImplemented('createCharacter'),
    create: (now = 0) => S.create(now),
    normalize: (raw, now = 0) => S.normalize(raw, now, Game)
  };

  /* Mỗi lệnh phải thuộc đúng một miền luật. */
  const owner = new Map();
  for (const rule of RULES) {
    for (const type of rule.commands) {
      if (!P.types.includes(type)) throw Error(`Miền "${rule.domain}" khai báo lệnh không có trong protocol: ${type}`);
      if (owner.has(type)) throw Error(`Lệnh "${type}" bị khai báo ở cả "${owner.get(type)}" và "${rule.domain}".`);
      owner.set(type, rule.domain);
    }
    rule.install(API);
  }
  const unowned = P.types.filter(type => !owner.has(type));
  if (unowned.length) throw Error('Lệnh chưa thuộc miền luật nào: ' + unowned.join(', '));

  const MISSING = [
    ...(S.implemented === true ? [] : ['state']),
    ...(API.createCharacter.notImplemented ? ['createCharacter'] : []),
    ...[...P.types, ...REQUIRED_METHODS].filter(name => Game.prototype[name].notImplemented)
  ];
  API.MISSING = Object.freeze(MISSING);
  API.READY = MISSING.length === 0;
  API.OWNERS = Object.freeze(Object.fromEntries(owner));

  root.HU_GAME = API;
  export default API;
export { API as 'module.exports' };
