#!/usr/bin/env node
'use strict';
/* Xuất bản đọc và dữ liệu biên tập từ chính dữ liệu game; không phải nguồn runtime thứ hai. */
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.resolve(__dirname, '..');
const CHAIN = require('../data/quest-chain.js');
const STORY = require('../data/story.js');
const OPENING = require('../data/opening-story.js');
const ORIGIN = require('../data/origin-story.js');
const SOCIAL = require('../data/social.js');
const RELATIONS = require('../data/relations.js');
const { auditGraph } = require('./lib/quest-graph.cjs');

const canonical = id => CHAIN.QUESTS[id]?.canonicalId || id;
const clean = id => String(id).toLowerCase().replace(/[^a-z0-9_]+/g, '_').replace(/^_+|_+$/g, '');
const did = id => String(id).startsWith('dlg_') ? id : 'dlg_' + clean(id);
const lines = new Map(), scenes = [], quests = [], flags = new Map(), callbacks = [], characters = [];
const FLAG_KEYS = new Set(CHAIN.CANON.flags);
const STAT_MAP = { ng_dao_tam: 'dao_tam', ng_an_nhan: 'an_nhan', ng_sat_phat: 'sat_phat', ng_tinh_tham: 'tinh_tham', ng_than_an: 'than_an' };
const variable = key => FLAG_KEYS.has(key) ? 'g.' + key : 'stat.' + (STAT_MAP[key] || key);
const pickFlag = sid => canonical(CHAIN.STAGES[sid].quest) + '.' + sid + '_pick';
const flag = (id, values, runtime) => {
  if (!flags.has(id)) flags.set(id, { id, type: values ? 'enum' : 'bool', ...(values ? { values } : {}), runtime });
  return id;
};
for (const key of FLAG_KEYS) flag(variable(key), null, 'chain.vars.' + key + ' > 0');

/* Biểu thức chỉ để biên tập/kiểm tra. Game dùng cây điều kiện gốc, không eval chuỗi này. */
function condition(c) {
  if (!c) return 'true';
  if (c.all) return '(' + c.all.map(condition).join(' and ') + ')';
  if (c.any) return '(' + c.any.map(condition).join(' or ') + ')';
  if (c.not) return 'not (' + condition(c.not) + ')';
  if (c.never) return 'false';
  if (c.done) return canonical(c.done) + '.completed == true';
  if (c.realm) return 'world.realm_rank >= ' + (c.realm[0] * 100 + c.realm[1]);
  if (c.flag) return variable(c.flag) + (FLAG_KEYS.has(c.flag) ? ' == true' : ' >= 1');
  if (c.var) return [c.min == null ? '' : variable(c.var) + ' >= ' + c.min,
    c.max == null ? '' : variable(c.var) + ' <= ' + c.max].filter(Boolean).join(' and ');
  if (c.compare) return variable(c.compare.left) + ' ' + ({ gt: '>', gte: '>=', lt: '<', lte: '<=', eq: '==' }[c.compare.op]) + ' ' + variable(c.compare.right);
  if (c.pick) return pickFlag(c.pick) + " == '" + c.option + "'";
  throw Error('Điều kiện chưa được xuất: ' + JSON.stringify(c));
}
function addLine(row, fallbackId, npc) {
  const id = did(row.id || fallbackId);
  const speaker = row.who === 'player' ? '{player_name}' : row.who === 'npc' ? npc || 'Người đối thoại' : row.who || 'narrator';
  const line = { id, speaker, text: row.text, kind: speaker === 'narrator' ? 'narration' : 'dialogue' };
  if (lines.has(id) && JSON.stringify(lines.get(id)) !== JSON.stringify(line)) throw Error('Trùng ID dòng: ' + id);
  lines.set(id, line);
  return id;
}
function addScene({ id, title, source, place, bg, rows, variants = [], choices = [], quest, npc }) {
  const base = rows.map((row, i) => addLine(row, id + '_l' + (i + 1), npc));
  const scene = { id: did(id), title, source, ...(quest ? { quest } : {}), ...(place ? { place } : {}), ...(bg ? { bg } : {}),
    variants: variants.map((v, i) => ({ id: did(v.id || id + '_v' + (i + 1)), condition: condition(v.when),
      runtimeCondition: v.when, lines: v.lines.map((l, n) => addLine(l, id + '_v' + (i + 1) + '_l' + (n + 1), npc)).concat(base) }))
      .concat([{ id: did(id + '_default'), default: true, condition: 'true', lines: base }]), choices };
  scenes.push(scene);
  return scene;
}

/* ID quest cũ vẫn dùng khi lưu; ID chuẩn và enum được xuất riêng cho người viết. */
for (const [id, q] of Object.entries(CHAIN.QUESTS).sort((a, b) => a[1].order - b[1].order || a[0].localeCompare(b[0]))) {
  for (const sid of q.stages) {
    const stage = CHAIN.STAGES[sid];
    const pick = flag(pickFlag(sid), stage.choices.map(c => c.id), 'chain.picks.' + sid);
    const choices = stage.choices.map(c => {
      const reaction = c.react.map((l, i) => addLine(l, stage.dialogueId + '_' + c.id + '_r' + (i + 1)));
      const cb = did(c.callback);
      callbacks.push({ flag: pick, value: c.id, scene: stage.dialogueId, choice: c.id, line: cb, status: 'written', timing: 'immediate' });
      for (const fx of c.fx.filter(fx => FLAG_KEYS.has(fx.key))) callbacks.push({ flag: variable(fx.key), value: fx.delta > 0,
        condition: condition(fx.when), scene: stage.dialogueId, choice: c.id, line: cb, status: 'written', timing: 'immediate' });
      return { id: c.id, text: c.text, condition: 'true', goto: CHAIN.STAGES[c.goto]?.quest === id ? CHAIN.STAGES[c.goto].dialogueId : null,
        sets: [{ flag: pick, value: c.id }], effects: c.fx.map(fx => ({ variable: variable(fx.key),
          ...(FLAG_KEYS.has(fx.key) ? { set: fx.delta > 0 } : { delta: fx.delta }), condition: condition(fx.when), runtime: fx })),
        lines: reaction, callback: cb };
    });
    addScene({ id: stage.dialogueId, title: q.name, source: 'data/quest-chain.js#' + sid, place: stage.place, bg: stage.bg,
      rows: stage.lines, variants: stage.recalls || [], choices, quest: q.canonicalId });
  }
  quests.push({ id: q.canonicalId, runtimeId: id, kind: q.kind === 'hidden' ? 'hid' : q.kind,
    title: q.name, summary: q.summary, condition: condition(q.when), runtimeCondition: q.when || null,
    minimumRealm: q.realm, zone: q.zone, location: q.loc, entry: CHAIN.STAGES[q.first].dialogueId,
    scenes: q.stages.map(sid => CHAIN.STAGES[sid].dialogueId), reward: q.reward || {},
    completed: flag(q.canonicalId + '.completed', null, 'chain.done.' + id) });
}

/* Opening: xuất đủ hai đạo lộ và hai trạng thái tông/tán; ID road mặc định giữ tương thích. */
const ctx = { name: '{player_name}', gender: 'nam', rank: 'đệ tử mới', bonus: 'theo môn bài' };
function openingChoices(s) {
  return (s.choices || []).map(choice => {
    const choiceLines = (choice.lines || []).map((row, i) => addLine(row, 'opening_choice_' + choice.id + '_l' + (i + 1)));
    return { ...choice, condition: choice.condition || 'true', goto: choice.goto ?? null, sets: choice.sets || [], effects: choice.effects || [], lines: choiceLines,
      callback: did(choice.callback || choiceLines[0]) };
  });
}
for (const spec of [
  { kind: 'road', id: 'opening_road', title: 'Đường từ Lạc Hà · Pháp tu', ctx: { ...ctx, path: 'phap', affiliation: 'sect' } },
  { kind: 'road', id: 'opening_road_the', title: 'Đường từ Lạc Hà · Thể tu', ctx: { ...ctx, path: 'the', affiliation: 'sect' } },
  { kind: 'pine', id: 'opening_pine_sect', title: 'Hẹn dưới gốc tùng · Tông môn', ctx: { ...ctx, path: 'phap', affiliation: 'sect' } },
  { kind: 'pine', id: 'opening_pine_tantu', title: 'Hẹn dưới gốc tùng · Tán tu', ctx: { ...ctx, path: 'phap', affiliation: 'tantu' } },
  { kind: 'fox', id: 'opening_fox_sect', title: 'Linh Hồ nhận đường · Tông môn', ctx: { ...ctx, path: 'phap', affiliation: 'sect' } },
  { kind: 'fox', id: 'opening_fox_tantu', title: 'Linh Hồ nhận đường · Tán tu', ctx: { ...ctx, path: 'the', affiliation: 'tantu' } }
]) {
  const s = OPENING.build(spec.kind, spec.ctx);
  const choices = openingChoices(s);
  addScene({ id: spec.id, title: spec.title, source: 'data/opening-story.js', ...s, choices, rows: s.lines });
  for (const choice of choices) callbacks.push({ scene: did(spec.id), choice: choice.id, line: choice.callback,
    status: 'written', timing: 'immediate', runtime: 'client/ui/opening.js#chooseRoute' });
}
for (const sectId of Object.keys(OPENING.SECT_HOST)) {
  const s = OPENING.build('sect', { ...ctx, sectId });
  addScene({ id: 'opening_sect_' + sectId, title: 'Nhận môn bài · ' + sectId, source: 'data/opening-story.js', ...s, rows: s.lines });
}
ORIGIN.forEach((s, i) => addScene({ id: 'origin_' + (i + 1), title: 'Sử ký Hư Giới · ' + (i + 1), source: 'data/origin-story.js',
  rows: s.parts.map(text => ({ who: 'narrator', text })) }));

for (const [npcId, topics] of Object.entries(STORY.NPCS)) {
  const p = RELATIONS.profiles[npcId];
  for (const [tier, topic] of Object.entries(topics)) {
    const choices = (topic.choices || []).map(c => ({ id: c.id, text: c.label, condition: 'true', goto: null, sets: [], effects: [],
      lines: [addLine({ who: 'narrator', text: c.reply, id: c.replyId }, c.replyId)], callback: did(c.replyId) }));
    const scene = addScene({ id: topic.id, title: topic.title, source: 'data/story.js#NPCS.' + npcId + '.' + tier,
      place: p?.place, rows: topic.lines, choices, npc: p?.name });
    scene.access = { tier, description: 'Chủ đề theo mức quen biết; không xác nhận biến cố chính tuyến.' };
  }
}
for (const [id, d] of Object.entries(STORY.DUNGEONS)) addScene({ id: 'dungeon_' + id, title: 'Bí cảnh · ' + id, source: 'data/story.js#DUNGEONS.' + id,
  rows: Object.entries(d).map(([part, text]) => ({ id: did('dungeon_' + id + '_' + part), who: 'narrator', text })) });
for (const [id, text] of Object.entries(STORY.ENCOUNTERS)) addScene({ id: 'encounter_' + id, title: 'Cơ duyên · ' + id, source: 'data/story.js#ENCOUNTERS.' + id,
  rows: [{ who: 'narrator', text }] });
for (const [id, text] of Object.entries(STORY.TRIBULATION)) addScene({ id: 'tribulation_' + id, title: 'Qua giới · ' + id, source: 'data/story.js#TRIBULATION.' + id,
  rows: [{ who: 'narrator', text }] });
for (const group of ['FRIENDS', 'DAO']) for (const p of SOCIAL[group]) if (p.line) addScene({ id: 'social_' + group.toLowerCase() + '_' + p.id,
  title: p.name + ' · gặp gỡ', source: 'data/social.js#' + group + '.' + p.id,
  rows: [{ who: p.name, text: p.line, id: p.lineId }] });
const socialQuests = Object.entries(SOCIAL.NPC_QUESTS).flatMap(([role, entries]) => entries.map((q, i) => ({ role, index: i, ...q })));
for (const p of Object.values(RELATIONS.profiles)) {
  characters.push({ id: p.id, name: p.name, title: p.title, bio: p.bio, place: p.place, source: 'data/relations.js',
    absent: p.absent, memories: p.memories.map(m => ({ ...m, condition: condition(m.when), line: did('relation_' + p.id + '_memory_' + m.id) })) });
  addScene({ id: 'relation_' + p.id, title: p.name + ' · quan hệ', source: 'data/relations.js#' + p.id, place: p.place,
    rows: [{ id: did('relation_' + p.id + '_greeting'), who: p.name, text: p.greeting },
      ...(p.close ? [{ id: did('relation_' + p.id + '_close'), who: p.name, text: p.close }] : [])] });
  for (const m of p.memories) addScene({ id: 'relation_' + p.id + '_memory_' + m.id, title: p.name + ' · ký ức ' + m.id,
    source: 'data/relations.js#' + p.id + '.memories.' + m.id, rows: [{ id: did('relation_' + p.id + '_memory_' + m.id), who: 'narrator', text: m.text }] });
}

const graph = auditGraph(CHAIN);
const data = { schemaVersion: 1, generatedBy: 'node tools/export-story.cjs', canon: CHAIN.CANON,
  scope: { runtimeDialogue: true, congressCombat: 'design-only', includes: ['quests', 'opening', 'origin', 'town', 'dungeons', 'encounters', 'tribulation', 'social', 'relations'],
    additionalCopySources: ['data/adventures.js', 'client/ui/companion-brain.js', 'client/ui/companion.js', 'client/ui/novice-tour.js', 'client/ui/onboarding.js',
      'client/ui/sect-trial.js', 'client/ui/create-slides.js', 'client/ui/tribulation-page.js', 'client/ui/screens/tribulation.js'] },
  stats: Object.entries(CHAIN.CANON.statDefaults).map(([key, initial]) => ({ id: variable(key), initial, min: 0, max: 100, runtime: 'chain.vars.' + key })),
  flags: [...flags.values()], quests, scenes, lines: [...lines.values()], callbacks, characters, socialQuests,
  counts: { quests: quests.length, main: quests.filter(q => q.kind === 'main').length, stages: graph.stages, terminalPaths: graph.pathsCount,
    scenes: scenes.length, lines: lines.size, choices: scenes.reduce((n, s) => n + s.choices.length, 0), callbacks: callbacks.length } };

const md = ['# Hội thoại Hư Giới — Ngọc Giản Truyền Thừa', '',
  'Bản đọc sinh từ dữ liệu game. Tên người chơi dùng `{player_name}`; chỉ dẫn và lời dẫn in nghiêng. Mỗi cảnh giữ ID trong chú thích để tra dữ liệu riêng.', '',
  'Thứ tự nhánh là thứ tự biên tập, không phải các biến cố cùng xảy ra. Điều kiện, hiệu ứng, cờ, phần thưởng và bảng callback nằm trong [dữ liệu](hoi_thoai_hu_gioi.yaml) và [đặc tả](thiet_ke_hoi_thoai_hu_gioi.md).', '',
  'Chương Đại Hội trong bản này đang dùng lựa chọn truyện. Kịch bản cho hệ chiến đấu được thiết kế riêng tại [Đại Hội Tông Môn](../kich_ban_dai_hoi_tong_mon.md).', ''];
const speak = id => {
  const l = lines.get(id);
  return l.kind === 'narration' ? '*' + l.text + '*' : '**' + l.speaker + ':** “' + l.text + '”';
};
let n = 0, section = '';
const ordered = [scenes.filter(s => s.source.startsWith('data/origin') || s.source.startsWith('data/opening')),
  scenes.filter(s => s.quest), scenes.filter(s => !s.quest && !s.source.startsWith('data/origin') && !s.source.startsWith('data/opening'))].flat();
for (const s of ordered) {
  const group = s.quest ? quests.find(q => q.id === s.quest).title : s.source.split('#')[0];
  if (group !== section) { section = group; md.push('## ' + section, ''); }
  md.push('### Cảnh ' + (++n) + ' — ' + s.title + (s.place ? ' · ' + s.place : ''), '', '<!-- ' + s.id + ' -->', '');
  const base = s.variants.find(v => v.default);
  for (const v of s.variants.filter(v => !v.default)) {
    md.push('**Nhánh ký ức ' + (s.variants.indexOf(v) + 1) + ':**', '');
    for (const id of v.lines.filter(id => !base.lines.includes(id))) md.push(speak(id), '');
  }
  for (const id of base.lines) md.push(speak(id), '');
  if (s.choices.length) {
    md.push('**Lựa chọn:**', '');
    for (const c of s.choices) md.push('- **' + c.id + ':** ' + c.text);
    md.push('');
    for (const c of s.choices) {
      md.push('**Nhánh ' + c.id + ':**', '');
      for (const id of c.lines) md.push(speak(id), '');
    }
  }
}
const out = path.join(ROOT, 'docs/story');
const artifacts = { 'hoi_thoai_hu_gioi.yaml': JSON.stringify(data, null, 2) + '\n', 'kich_ban_hoi_thoai_hu_gioi.md': md.join('\n') };
if (process.argv.includes('--check')) {
  for (const [name, text] of Object.entries(artifacts)) {
    if (!fs.existsSync(path.join(out, name)) || fs.readFileSync(path.join(out, name), 'utf8') !== text) throw Error('Bản xuất lệch dữ liệu: ' + name);
  }
} else {
  fs.mkdirSync(out, { recursive: true });
  for (const [name, text] of Object.entries(artifacts)) fs.writeFileSync(path.join(out, name), text);
}
console.log(JSON.stringify(data.counts));
