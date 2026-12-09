/* Miền luật: quests — chuỗi nhiệm vụ cốt truyện/ẩn gắn với bản đồ. Máy chủ giữ tiến trình; client chỉ gửi lựa chọn. */
const root = typeof window !== 'undefined' ? window : globalThis;

  import CHAIN from '../../data/quest-chain.js';
  import relations from './relations.js';

  const domain = 'quests';
  const commands = Object.freeze(['questChoose']);
  const { QUESTS, STAGES } = CHAIN;
  const DEFAULTS = CHAIN.CANON?.statDefaults || {};
  const FLAGS = new Set(CHAIN.CANON?.flags || []);
  const KNOWN_VARS = new Set([...Object.keys(DEFAULTS), ...FLAGS,
    ...Object.values(STAGES).flatMap(stage => stage.choices.flatMap(choice => choice.fx.map(fx => fx.key)))]);
  const RANGE = { sat_khi: [0, 100], tam_ma: [0, 100] };
  const range = key => FLAGS.has(key) ? [0, 1] : RANGE[key] || (key.startsWith('rep_') ? [-100, 100] : /^(hao_cam_|ng_)/.test(key) ? [0, 100] : [0, 999]);

  const chainDefault = () => ({ done: {}, at: {}, picks: {}, vars: { ...DEFAULTS } });
  /* Khôi phục từ bản lưu: chỉ nhận id/lựa chọn có trong dữ liệu, giá trị bị kẹp trong khoảng. */
  function chainNormalize(raw) {
    const c = chainDefault();
    if (!raw || typeof raw !== 'object') return c;
    for (const id of Object.keys(raw.done || {})) if (Object.hasOwn(QUESTS, id) && raw.done[id] === true) c.done[id] = true;
    for (const [id, stage] of Object.entries(raw.at || {}))
      if (Object.hasOwn(QUESTS, id) && !c.done[id] && QUESTS[id].stages.includes(stage)) c.at[id] = stage;
    for (const [stage, opt] of Object.entries(raw.picks || {}))
      if (Object.hasOwn(STAGES, stage) && STAGES[stage].choices.some(x => x.id === opt)) c.picks[stage] = opt;
    let legacyCount = 0;
    for (const [key, value] of Object.entries(raw.vars || {})) {
      if (!/^[a-z0-9_]{2,48}$/.test(key) || !Number.isFinite(value)) continue;
      if (!KNOWN_VARS.has(key) && legacyCount++ >= 80) continue;
      const [lo, hi] = range(key);
      c.vars[key] = Math.max(lo, Math.min(hi, Math.trunc(value)));
    }
    return c;
  }

  /* Điều kiện: thuần hàm trên state, dùng chung cho server và client. */
  function test(s, c) {
    if (!c) return true;
    const chain = s.chain || chainDefault();
    if (c.all) return c.all.every(x => test(s, x));
    if (c.any) return c.any.some(x => test(s, x));
    if (c.not) return !test(s, c.not);
    if (c.never) return false;
    if (c.done) return !!chain.done[c.done];
    if (c.realm) return s.realm > c.realm[0] || (s.realm === c.realm[0] && s.stage >= c.realm[1]);
    const value = key => relations.affinity(s, key) ?? chain.vars[key] ?? DEFAULTS[key] ?? 0;
    if (c.var) return (c.min == null || value(c.var) >= c.min) && (c.max == null || value(c.var) <= c.max);
    if (c.compare) {
      const { left, right, op } = c.compare, a = value(left), b = value(right);
      return op === 'gt' ? a > b : op === 'gte' ? a >= b : op === 'lt' ? a < b : op === 'lte' ? a <= b : op === 'eq' ? a === b : false;
    }
    if (c.flag) return (chain.vars[c.flag] || 0) >= 1;
    if (c.pick) return chain.picks[c.pick] === c.option;
    return false;
  }
  /* locked: chưa đủ điều kiện · ready: có thể làm (đúng vùng hay không do UI quyết định) · active: đang dở · done */
  function status(s, id) {
    const q = QUESTS[id], chain = s.chain || chainDefault();
    if (!q) return 'locked';
    if (chain.done[id]) return 'done';
    // Việc đã nhận vẫn cần được kể hết nếu lựa chọn giữa chừng làm mất thiện cảm.
    if (chain.at[id]) return 'active';
    if (!test(s, { realm: q.realm }) || !test(s, q.when)) return 'locked';
    return 'ready';
  }
  const currentStage = (s, id) => (s.chain?.at?.[id]) || QUESTS[id].first;
  /* Lời nhắc dựa trên lựa chọn đã lưu, dùng cả khi mở lại cảnh đang dở. */
  function chainLines(s, id) {
    const stage = STAGES[id];
    if (!stage) return [];
    const recall = stage.recalls?.find(row => test(s, row.when));
    return recall ? recall.lines.concat(stage.lines) : stage.lines;
  }

  /* Chốt điều kiện trước mọi hiệu ứng: thứ tự các delta không được đổi nhánh tâm ma. */
  function applyEffects(s, fx, preview = false) {
    const eligible = fx.filter(effect => test(s, effect.when));
    for (const { key, delta } of eligible) {
      if (key === 'linh_thach') { if (!preview) s.stone = Math.max(0, s.stone + delta); continue; }
      if (!/^[a-z0-9_]{2,48}$/.test(key)) continue;
      const [lo, hi] = range(key);
      s.chain.vars[key] = Math.max(lo, Math.min(hi, (s.chain.vars[key] ?? DEFAULTS[key] ?? 0) + delta));
    }
  }

  /* Phiên đọc độc lập: chỉ giữ bản sao cờ/lựa chọn, không gọi command hoặc phát thưởng. */
  function chainReplay(s, id) {
    const q = QUESTS[id];
    if (!q || status(s, id) !== 'done') return null;
    const preview = { ...s, chain: chainNormalize(s.chain) };
    for (const sid of q.stages) delete preview.chain.picks[sid];
    let at = q.first;
    const scene = () => {
      const st = STAGES[at];
      return st ? { stage: at, place: st.place, bg: st.bg, lines: chainLines(preview, at),
        choices: st.choices.map(c => ({ id: c.id, text: c.text })) } : { stage: null, lines: [], choices: null };
    };
    return { scene, choose(option) {
      const st = STAGES[at], choice = st?.choices.find(c => c.id === option);
      if (!choice) throw Error('Lựa chọn xem lại không hợp lệ.');
      applyEffects(preview, choice.fx, true);
      preview.chain.picks[at] = choice.id;
      at = STAGES[choice.goto]?.quest === id ? choice.goto : null;
      const next = scene();
      return { ...next, lines: choice.react.concat(next.lines), done: !at };
    } };
  }

  function install(API) {
    Object.assign(API.Game.prototype, /** @type {any} */ ({
      questChoose(payload) {
        const s = this.s, q = Object.hasOwn(QUESTS, payload.quest) ? QUESTS[payload.quest] : null;
        if (!q) throw Error('Không tìm thấy nhiệm vụ này.');
        const st = status(s, payload.quest);
        if (st === 'done') throw Error('Nhiệm vụ này đã hoàn thành.');
        if (st === 'locked') throw Error('Chưa đủ điều kiện để làm nhiệm vụ này.');
        if (s.zone !== q.zone) throw Error('Hãy tới ' + CHAIN.LOCS[q.loc].name + ' để làm nhiệm vụ này.');
        const stage = currentStage(s, payload.quest);
        if (payload.stage !== stage) throw Error('Màn này không còn là bước hiện tại.');
        const choice = STAGES[stage].choices.find(x => x.id === payload.option);
        if (!choice) throw Error('Lựa chọn không hợp lệ.');
        applyEffects(s, choice.fx);
        s.chain.picks[stage] = choice.id;
        const next = STAGES[choice.goto]?.quest === payload.quest ? choice.goto : null;
        if (next) { s.chain.at[payload.quest] = next; return { quest: payload.quest, next, done: false }; }
        delete s.chain.at[payload.quest];
        s.chain.done[payload.quest] = true;
        if (q.reward?.stone) s.stone += q.reward.stone;
        this.log('Hoàn thành nhiệm vụ: ' + q.name + (q.reward?.stone ? ' · +' + q.reward.stone + ' linh thạch.' : '.'));
        return { quest: payload.quest, next: null, done: true, reward: q.reward || {} };
      }
    }));
    API.QUEST_CHAIN = CHAIN;
    API.chainDefault = chainDefault;
    API.chainNormalize = chainNormalize;
    API.chainStatus = status;
    API.chainStage = currentStage;
    API.chainLines = chainLines;
    API.chainCondition = test;
    API.chainReplay = chainReplay;
  }

  const mod = Object.freeze({ domain, commands, install, normalize: chainNormalize });
  (root.HU_RULES = root.HU_RULES || {})[domain] = mod;
  export default mod;
export { mod as 'module.exports' };
