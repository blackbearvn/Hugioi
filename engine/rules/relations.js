/* Quan hệ NPC: đọc trực tiếp lựa chọn truyện, tương tác do đồng hồ máy chủ xác nhận. */
import DATA from '../../data/relations.js';
import CHAIN from '../../data/quest-chain.js';
import F from '../../data/formulas.js';
import EQUIPMENT from '../npc-equipment.js';

const domain = 'relations', commands = Object.freeze(['relationInteract', 'relationPin']);
const { profiles, RULES, LEVELS, dayOf, DAY, OFFSET } = DATA;
const clamp = n => Math.max(-100, Math.min(100, n));
const condition = (s, c) => !c ? true : c.all ? c.all.every(x => condition(s, x)) : c.any ? c.any.some(x => condition(s, x))
  : c.pick ? s.chain?.picks?.[c.pick] === c.option : c.done ? !!s.chain?.done?.[c.done]
    : c.flag ? (s.chain?.vars?.[c.flag] || 0) > 0 : false;
const scenes = Object.values(CHAIN.STAGES);
const stageIds = Object.keys(CHAIN.STAGES);
const mention = (rows, name) => rows.some(l => l.who === name);
const knownStages = Object.fromEntries(Object.values(profiles).filter(p => p.kind === 'story').map(p => [p.id,
  stageIds.filter((id, i) => mention(scenes[i].lines, p.name) || scenes[i].choices.some(c => mention(c.react, p.name)))
]));
function met(s, p) {
  if (s.relations?.contacts?.[p.id]?.metAt > 0) return true;
  if (p.kind === 'town') return (s.npcAffinities?.[p.id] || 0) > 0 || !!s.npcQuests?.[p.id] ||
    Object.keys(s.story?.read || {}).some(id => id.startsWith('npc-' + p.id + '-') && s.story.read[id]);
  if ((s.chain?.vars?.[p.affinityKey] || 0) > 0) return true;
  if (p.firstQuest && s.chain?.done?.[p.firstQuest]) return true;
  return knownStages[p.id].some(id => {
    const st = CHAIN.STAGES[id], selected = s.chain?.picks?.[id];
    if (!selected && s.chain?.at?.[st.quest] !== id) return false;
    return mention(st.lines, p.name) || mention(st.choices.find(c => c.id === selected)?.react || [], p.name);
  });
}
function info(s, id, now = s.lastUpdate) {
  const p = Object.hasOwn(profiles, id) ? profiles[id] : null;
  if (!p) return null;
  const contact = s.relations?.contacts?.[id], known = met(s, p);
  const memories = p.memories.filter(m => condition(s, m.when));
  const absent = p.absent.find(a => condition(s, a.when)) || null;
  const base = p.kind === 'town' ? (s.npcAffinities?.[id] || 0) :
    (known ? 10 : 0) + (contact?.favor || 0) + (s.chain?.vars?.[p.affinityKey] || 0);
  const rawScore = clamp(base + memories.reduce((n, m) => n + m.delta, 0));
  const cap = memories.reduce((n, m) => m.cap === null ? n : Math.min(n, m.cap), 100);
  const score = Math.min(cap, rawScore);
  const level = [...LEVELS].reverse().find(l => score >= l.at);
  const day = dayOf(now), today = contact?.day === day ? contact : { visits: 0, gifts: 0, discussions: 0 };
  const shunned = !!(s.demon?.active && s.demon.known && s.sect?.id !== 'huyetsat');
  const grievance = memories.find(m => m.cap !== null) || null;
  const encounterable = p.encounterRealm !== undefined && s.realm >= p.encounterRealm && s.zone === CHAIN.LOCS[p.loc]?.zone;
  const reason = absent?.text || (p.reserved ? 'Người này chưa thể kết giao. Hãy tiếp tục điều tra trong cốt truyện.' :
    !known && p.kind === 'story' && !encounterable ? p.encounterRealm !== undefined ?
      'Tới ' + p.place + ' từ cảnh giới ' + F.REALMS[p.encounterRealm] + ' để gặp người này.' : 'Tiếp tục cốt truyện để gặp nhân vật này.' : shunned ? 'Ma khí đã lộ, người này đang tránh gặp ngươi.' :
      grievance ? grievance.text : score < 0 ? 'Quan hệ đang bất hòa. Cần giải quyết việc cũ trong cốt truyện trước.' : '');
  const open = !absent && !p.reserved && !shunned && (known || p.kind === 'town' || encounterable);
  const friendly = open && !grievance && score >= 0;
  return { profile: p, known, score, rawScore, cap, level, memories, absent, grievance, pinned: !!contact?.pinned,
    next: LEVELS.find(l => l.at > score && l.at <= cap) || null,
    label: absent?.label || p.reserved || (!known ? 'Chưa gặp' : grievance ? 'Rạn nứt' : level.name),
    reason, resetAt: (day + 1) * DAY - OFFSET,
    actions: {
      meet: { available: open && !known, left: known ? 0 : 1 },
      visit: { available: friendly && known && today.visits < RULES.visitsPerDay, left: RULES.visitsPerDay - today.visits },
      gift: { available: friendly && known && today.gifts < RULES.giftsPerDay && score < 100 && !!p.likes, left: RULES.giftsPerDay - today.gifts },
      discuss: { available: friendly && known && score >= RULES.discussAt && today.discussions < RULES.discussionsPerDay && !s.completed,
        left: RULES.discussionsPerDay - today.discussions }
    }
  };
}

function install(API) {
  API.RELATIONS = DATA;
  API.relationInfo = info;
  API.relationKnown = (s, id) => Object.hasOwn(profiles, id) && met(s, profiles[id]);
  API.NPC_EQUIPMENT = EQUIPMENT.DATA;
  API.npcEquipment = (s, id) => API.relationKnown(s, id) ? EQUIPMENT.loadout(id, s.chain) : null;
  Object.assign(API.Game.prototype, /** @type {ThisType<GameHost>} */ ({
    relationInteract(payload, now) {
      now = Number.isFinite(now) ? now : this.s.lastUpdate;
      const s = this.s, r = info(s, payload.id, now), action = payload.action;
      if (!r || !Object.hasOwn(r.actions, action)) throw Error('Không tìm thấy nhân vật hoặc cách gặp gỡ này.');
      if (this.isDead()) throw Error('Đạo thân đã tọa hóa.');
      if (s.retreat?.active || s.exploration?.active || s.dungeon?.active || s.dungeon?.run || s.auto)
        throw Error('Hãy kết thúc bế quan hoặc giao chiến trước khi gặp gỡ.');
      if (!r.actions[action].available) {
        if (r.reason) throw Error(r.reason);
        if (!r.known) throw Error('Hãy gặp mặt trước khi làm việc này.');
        if (action === 'discuss' && r.score < RULES.discussAt) throw Error('Cần thiện cảm ' + RULES.discussAt + ' để thỉnh giáo.');
        if (r.score >= 100 && action !== 'discuss') throw Error('Thiện cảm đã đạt tối đa.');
        throw Error('Hôm nay đã dùng hết lượt này. Sau 0 giờ có thể gặp lại.');
      }
      const p = r.profile;
      let delta = 0, gain = 0, code = '', response = p.greeting;
      if (action === 'gift') {
        code = payload.code;
        const x = API.item(code);
        if (!x || this.count(code) < 1) throw Error('Không đủ lễ vật trong hành trang.');
        if (s.equipment.includes(code)) throw Error('Hãy tháo pháp bảo trước khi tặng.');
        delta = x.code === p.likes ? Math.floor(RULES.giftGain * (1 + API.PAVILION.bonus(s.pavilion?.tuongMao))) : x.code === p.dislikes ? -5 : 0;
        response = delta > 0 ? 'Đúng thứ ta đang tìm. Ta cất riêng ở đây, cảm tạ ngươi đã nhớ.' : delta < 0 ? 'Thứ này không hợp với ta. Lần sau hỏi trước, đừng phí công mang tới.' : 'Ta nhận lễ. Lần sau cứ ghé uống chén trà, không cần mang thêm.';
      } else if (payload.code !== undefined) throw Error('Chỉ tặng lễ mới được gửi mã vật phẩm.');
      if (action === 'visit') { delta = RULES.visitGain; response = r.score >= 55 ? p.close : p.greeting; }
      if (action === 'discuss') {
        if (s.qi >= this.need()) throw Error('Tu vi đã đầy. Hãy đột phá trước khi thỉnh giáo thêm.');
        gain = Math.min(this.need() - s.qi, Math.max(1, Math.floor(this.need() * (r.score >= 80 ? .02 : .01))));
        delta = 1;
        response = p.kind === 'town' && API.STORY.NPCS[p.id]
          ? API.STORY.NPCS[p.id].confidant.lines.find(l => l.who === 'npc').text : p.close;
      }
      // Kiểm tra xong mới ghi lượt, tiêu lễ và cộng tiến trình.
      s.relations ||= DATA.normalize(null, now);
      const c = s.relations.contacts[p.id] ||= { metAt: now, favor: 0, pinned: false, day: dayOf(now), visits: 0, gifts: 0, discussions: 0 };
      if (!c.metAt) c.metAt = now;
      if (c.day !== dayOf(now)) Object.assign(c, { day: dayOf(now), visits: 0, gifts: 0, discussions: 0 });
      if (action === 'gift') { this.take(code); c.gifts++; }
      if (action === 'visit') c.visits++;
      if (action === 'discuss') { c.discussions++; gain = this.gainExp(gain); }
      const before = p.kind === 'town' ? s.npcAffinities[p.id] || 0 : c.favor;
      if (p.kind === 'town') s.npcAffinities[p.id] = Math.max(0, Math.min(100, before + delta));
      else c.favor = Math.max(0, Math.min(100, before + delta));
      const after = info(s, p.id, now);
      const change = after.score - r.score;
      s.relations.history.unshift({ id: p.id, action, at: now, delta: change, code });
      s.relations.history.length = Math.min(RULES.historyLimit, s.relations.history.length);
      this.log(p.name + ' · ' + ({ meet: 'gặp mặt', visit: 'hỏi thăm', gift: 'tặng lễ', discuss: 'thỉnh giáo' })[action] +
        (change ? ' · thiện cảm ' + (change > 0 ? '+' : '') + change : '') + (gain ? ' · tu vi +' + API.F.fmt(gain) : '') + '.');
      return { id: p.id, action, change, affinity: after.score, gain, level: after.label,
        lines: [{ id: 'dlg_relation_' + p.id.toLowerCase() + '_' + action, who: p.name, text: response }], bg: p.kind === 'town' ? 'phuong_thi' : CHAIN.LOCS[p.loc] ?
          Object.values(CHAIN.STAGES).find(st => CHAIN.QUESTS[st.quest].loc === p.loc)?.bg || 'duong_nui' : 'duong_nui' };
    },
    relationPin(payload, now) {
      if (!Object.hasOwn(profiles, payload.id)) throw Error('Không tìm thấy nhân vật này.');
      now = Number.isFinite(now) ? now : this.s.lastUpdate;
      this.s.relations ||= DATA.normalize(null, now);
      const c = this.s.relations.contacts[payload.id] ||= { metAt: 0, favor: 0, pinned: false, day: dayOf(now), visits: 0, gifts: 0, discussions: 0 };
      c.pinned = payload.pinned === true;
      return { id: payload.id, pinned: c.pinned };
    }
  }));
}
const mod = Object.freeze({ domain, commands, install,
  affinity(s, key) { const p = Object.values(profiles).find(p => p.affinityKey === key); return p ? info(s, p.id).score : null; }
});
export default mod;
export { mod as 'module.exports' };
