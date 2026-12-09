// @ts-nocheck - đang chuyển sang ES module: kiểu import suy luận từ dữ liệu; sẽ gõ kiểu rõ ràng ở bước sau
/* Hợp đồng lệnh v4: client chỉ gửi ý định + ID. Không gửi trạng thái, phần thưởng, giá hay đồng hồ.
   File này chỉ kiểm tra payload (schema) và chuyển lệnh tới phương thức cùng tên của Game.
   Quy ước phương thức: game[type](payload, now) — now do bên sở hữu phiên cung cấp. */
const root = typeof window !== 'undefined' ? window : globalThis;

  import F from '../../data/formulas.js';
  import C from '../../data/character.js';
  import D from '../../data/catalog.js';
  import BEASTS from '../../data/beasts.js';

  const VERSION = 4;
  const isObject = v => v && typeof v === 'object' && !Array.isArray(v) && [Object.prototype, null].includes(Object.getPrototypeOf(v));
  const string = v => typeof v === 'string' && v.length > 0 && v.length <= 80;
  const integer = (min, max) => v => Number.isSafeInteger(v) && v >= min && v <= max;
  const boolean = v => typeof v === 'boolean';
  const oneOf = xs => v => xs.includes(v);
  const optional = check => v => v === undefined || check(v);
  const code = v => string(v) && !!D.item(v);
  const TERRAINS = ['đất thường', 'linh điền', 'hỏa địa', 'hàn đàm', 'linh điền có trận pháp'];

  /* Tên lệnh → schema các trường payload. Thêm lệnh mới: khai báo ở đây và gán cho đúng một module trong engine/rules/. */
  const SCHEMAS = Object.freeze({
    // progression
    absorb: { index: oneOf(F.CURRENCIES.map(c => c.index)), count: optional(integer(1, F.ABSORB_COUNTS.at(-1))) },
    upgrade: { index: integer(0, 3), count: v => v === 'max' || integer(1, 20)(v) },
    breakthrough: {},
    openAcupoint: { group: oneOf(['atk', 'def', 'heal', 'speed']) },
    upgradeCultivation: { system: oneOf(['dan', 'kiem', 'phap', 'the']), track: string },
    setAuto: { enabled: boolean },
    setPreference: { key: oneOf(['season', 'seasonEffects', 'cultivationEffects', 'combatEffects', 'motionMode', 'music', 'musicVolume', 'musicTrack']), value: v => typeof v === 'string' || typeof v === 'boolean' || Number.isFinite(v) },
    startRetreat: { duration: oneOf([1800, 7200, 28800]), mode: optional(oneOf(['cultivation', 'study'])), code: optional(code) },
    buyStudyItem: { code },
    studyMentor: { id: string, code, action: oneOf(['lecture', 'transmission']) },
    stopRetreat: {},
    acknowledgeRetreat: {},
    // beasts: ID duy nhất; giá và hiệu lực không nhận từ client
    tameBeast: { id: oneOf(BEASTS.ALL.map(b => b.id)) },
    trainBeast: { id: oneOf(BEASTS.ALL.map(b => b.id)) },
    deployBeast: { id: oneOf(BEASTS.ALL.map(b => b.id)) },
    recallBeast: {},
    // inventory
    buy: { code, count: optional(integer(1, 999)) }, sell: { code }, equip: { code }, learn: { code }, activate: { code }, use: { code },
    sellYao: {},
    bid: { code },
    // crafting
    craft: { code, count: optional(integer(1, 3)), focus: optional(integer(0, 100)), alternative: optional(boolean) },
    mixCraft: { mix: v => isObject(v) && Object.keys(v).length >= 1 && Object.keys(v).length <= 8 && Object.entries(v).every(([k, n]) => code(k) && integer(1, 24)(n)), focus: optional(integer(0, 100)) },
    forge: { code, quality: optional(integer(1, 3)), alternative: optional(boolean) },
    mergeManual: { code }, upgradeEquipment: { code }, rerollAffix: { code },
    craftProfessionBook: { code }, enlightenManual: { code },
    garden: { slot: integer(0, 11), action: oneOf(['water', 'soil', 'pest', 'harvest', 'terrain']), terrain: optional(oneOf(TERRAINS)) },
    // combat
    strike: {},
    skill: { index: integer(0, 3) },
    castManual: { code, skillIndex: optional(integer(0, 4)) },
    activateArtifact: { code },
    startExploration: {},
    exploreChoice: { index: integer(0, 2) },
    battleAct: { action: oneOf(['attack', 'power', 'guard', 'heal', 'demon', 'manual', 'artifact', 'item', 'flee', 'continue']), code: optional(string), skillIndex: optional(integer(0, 4)) },
    enterDemon: { origin: oneOf(['heart_demon', 'demonic_manual']) },
    setEnemyKind: { kind: oneOf(Object.keys(F.MONSTER_MULT)) },
    travel: { zone: integer(0, D.ZONES.length - 1) },
    // world
    claimQuest: { id: string },
    claimFragments: {},
    manualEncounter: { index: integer(0, 2) },
    measureRoots: {},
    switchBranch: { branch: oneOf(['', ...Object.keys(C.PHAP_BRANCHES), ...Object.keys(C.BODY_BRANCHES)]) },
    joinSect: { id: string },
    sectTrial: { id: string },
    leaveSect: {},
    donateSect: {},
    setBlessing: { enabled: boolean },
    setSectRepeat: { enabled: boolean },
    startSectMission: { id: string },
    claimSectMission: {},
    abortSectMission: {},
    buySect: { id: string, element: optional(integer(0, 4)) },
    storyMark: { id: string, option: optional(string) },
    questChoose: { quest: string, stage: string, option: oneOf(['A', 'B', 'C']) },
    // adventures
    startDungeon: { id: string },
    abortDungeon: {},
    enterDungeon: { id: string },
    dungeonAct: { action: oneOf(['attack', 'power', 'guard', 'heal', 'manual', 'artifact', 'item', 'retreat']), code: optional(string), skillIndex: optional(integer(0, 4)) },
    // social
    meetFriend: { id: string },
    giftFriend: { id: string },
    claimBond: { id: string, at: integer(25, 100) },
    bindPartner: { id: string },
    songTu: {},
    breakPartner: {},
    discuss: { id: string },
    npcGift: { id: string, code },
    npcOffer: { id: string },
    npcQuest: { id: string },
    relationInteract: { id: string, action: oneOf(['meet', 'visit', 'gift', 'discuss']), code: optional(code) },
    relationPin: { id: string, pinned: boolean },
    duel: { id: string }
  });

  const types = Object.freeze(Object.keys(SCHEMAS));

  const trainingActions = new Set(['absorb', 'upgrade', 'craft', 'mixCraft', 'forge', 'mergeManual', 'upgradeEquipment', 'rerollAffix', 'craftProfessionBook', 'enlightenManual', 'garden', 'startDungeon', 'enterDungeon',
    'startExploration', 'startSectMission', 'breakthrough', 'openAcupoint', 'upgradeCultivation', 'manualEncounter', 'setAuto', 'startRetreat', 'buyStudyItem', 'studyMentor']);
  const legacyEscape = new Set(['exploreChoice', 'battleAct', 'abortDungeon', 'dungeonAct', 'abortSectMission', 'setPreference']);
  function activityConflict(state, type) {
    if (state.retreat?.active && !['stopRetreat', 'setPreference'].includes(type))
      return 'Đang bế quan: hãy xuất quan trước khi làm việc khác.';
    if (legacyEscape.has(type)) return '';
    if (state.exploration?.active && (trainingActions.has(type) || type === 'use'))
      return 'Đang lịch luyện: tu hành và nghề phụ tạm dừng đến khi trở về.';
    if ((state.dungeon?.active || state.dungeon?.run) && trainingActions.has(type))
      return 'Đang ở bí cảnh: hãy hoàn tất hoặc rút lui trước khi tu luyện, đột phá hay bắt đầu việc khác.';
    if (state.sect?.mission && type === 'craft')
      return 'Đang nhận ủy thác tông môn: hãy hoàn tất hoặc hủy ủy thác trước khi luyện đan.';
    if (state.craftQueue?.length && type !== 'craft')
      return 'Đang luyện đan: hãy chờ hoàn tất các mẻ trước khi làm việc khác.';
    return '';
  }

  function invalid() {
    throw Object.assign(Error('Lệnh game không hợp lệ.'), { code: 'INVALID_COMMAND' });
  }

  /* Trả về { type, payload } đã làm sạch hoặc ném INVALID_COMMAND. Không chấp nhận trường thừa. */
  function validate(command) {
    if (!isObject(command) || Object.keys(command).some(k => !['type', 'payload'].includes(k)) ||
      typeof command.type !== 'string' || !Object.hasOwn(SCHEMAS, command.type)) invalid();
    const fields = SCHEMAS[command.type], payload = command.payload ?? {};
    if (!isObject(payload) || Object.keys(payload).some(k => !Object.hasOwn(fields, k))) invalid();
    for (const [key, check] of Object.entries(fields)) if (!check(payload[key])) invalid();
    return { type: command.type, payload: { ...payload } };
  }

  function execute(game, command, now) {
    const c = validate(command);
    if (!Number.isFinite(now) || now < 0) invalid();
    if (!game.s.created) throw Error('Chưa tạo nhân vật.');
    if (game.isDead()) throw Error('Đạo thân đã tọa hóa. Hãy trở về Khởi Nguyên.');
    const conflict = activityConflict(game.s, c.type);
    if (conflict) throw Error(conflict);
    return game[c.type](c.payload, now);
  }

  const API = { VERSION, types, validate, execute, activityConflict };
  root.HU_COMMANDS = API;
  export default API;
export { API as 'module.exports' };
