#!/usr/bin/env node
/* Sinh data/quest-chain.js từ ba file nguồn (nhiệm vụ + hội thoại, chỉ mục máy đọc, dữ liệu game).
   Dùng: node tools/build-quest-chain.cjs <quests_and_dialogues.json> <machine_index.json> <game_data.json>
   Chỉ cập nhật văn bản: node tools/build-quest-chain.cjs --prose-only
   Giai đoạn 1: chỉ Hạ Giới (cảnh giới ≤ Hóa Thần). Không đọc các file nguồn lúc chạy game. */
const fs = require('fs'), path = require('path');
const prose = require('../asset-sources/story/quest-prose.cjs');
const expansion = require('../asset-sources/story/quest-expansion.cjs');
const canonical = require('../asset-sources/story/canonical-main.cjs');
const { auditGraph } = require('./lib/quest-graph.cjs');

function writeData(data) {
  const toLines = rows => rows.map(([who, text]) => ({ who, text }));
  for (const [id, summary] of Object.entries(prose.summaries)) {
    if (!data.QUESTS[id]) throw Error('Không có nhiệm vụ: ' + id);
    data.QUESTS[id].summary = summary;
  }
  for (const [id, copy] of Object.entries(prose.stages)) {
    const stage = data.STAGES[id];
    if (!stage) throw Error('Không có màn hội thoại: ' + id);
    if (copy.lines) stage.lines = toLines(copy.lines);
    for (const [option, [text, react]] of Object.entries(copy.choices)) {
      const choice = stage.choices.find(c => c.id === option);
      if (!choice) throw Error('Không có lựa chọn: ' + id + '/' + option);
      choice.text = text;
      choice.react = toLines(react);
    }
  }
  expansion.apply(data);
  for (const [id, copy] of Object.entries(prose.questMeta)) {
    if (!data.QUESTS[id]) throw Error('Không có nhiệm vụ: ' + id);
    Object.assign(data.QUESTS[id], copy);
  }
  for (const [id, copy] of Object.entries(prose.locations)) {
    if (!data.LOCS[id]) throw Error('Không có địa điểm: ' + id);
    Object.assign(data.LOCS[id], copy);
  }
  canonical.apply(data);
  for (const [id, stage] of Object.entries(data.STAGES)) {
    stage.dialogueId = 'dlg_' + id;
    stage.lines.forEach((line, i) => { line.id = stage.dialogueId + '_l' + String(i + 1).padStart(2, '0'); });
    stage.choices.forEach(choice => {
      choice.react.forEach((line, i) => { line.id = stage.dialogueId + '_' + choice.id.toLowerCase() + '_r' + String(i + 1).padStart(2, '0'); });
      choice.callback = choice.react[0].id;
    });
    (stage.recalls || []).forEach((variant, i) => {
      variant.id = stage.dialogueId + '_v' + String(i + 1).padStart(2, '0');
      variant.lines.forEach((line, j) => { line.id = variant.id + '_l' + String(j + 1).padStart(2, '0'); });
    });
  }
  auditGraph(data);
  const out = `/* HƯ GIỚI · CHUỖI NHIỆM VỤ GẮN BẢN ĐỒ (Hạ Giới).
   Sinh bởi tools/build-quest-chain.cjs; biên tập tại asset-sources/story/{quest-prose,quest-expansion,canonical-main}.cjs. */
const root = typeof window !== 'undefined' ? window : globalThis;

  const data = ${JSON.stringify(data)};
  root.HU_QUEST_CHAIN = data;
  export default data;
export { data as 'module.exports' };
`;
  fs.writeFileSync(path.join(__dirname, '..', 'data', 'quest-chain.js'), out);
  console.log('quests', Object.keys(data.QUESTS).length, 'stages', Object.keys(data.STAGES).length, 'bytes', out.length);
}

if (process.argv[2] === '--prose-only') {
  writeData(require('../data/quest-chain.js'));
  process.exit(0);
}
const [qf, xf, gf, s2f] = process.argv.slice(2);
if (!qf || !xf || !gf) { console.error('Thiếu đường dẫn file nguồn.'); process.exit(1); }
const S2 = s2f ? JSON.parse(fs.readFileSync(s2f, 'utf8')) : null;
const Q = JSON.parse(fs.readFileSync(qf, 'utf8')), X = JSON.parse(fs.readFileSync(xf, 'utf8')), G = JSON.parse(fs.readFileSync(gf, 'utf8'));

const REALM_ID = { luyen_khi: 0, truc_co: 1, ket_dan: 2, nguyen_anh: 3, hoa_than: 4, luyen_hu: 5 };
const STAGE_ID = { so_ky: 1, trung_ky: 4, hau_ky: 7, dinh_phong: 9 };
function realmCode(code) {
  const m = /^(luyen_khi|truc_co|ket_dan|nguyen_anh|hoa_than|luyen_hu)_(?:tang_(\d)|(so_ky|trung_ky|hau_ky|dinh_phong))$/.exec(code || '');
  if (!m) return null;
  return [REALM_ID[m[1]], m[2] ? Number(m[2]) : STAGE_ID[m[3]]];
}
/* Điều kiện máy đọc → dạng gọn. Điều kiện dựa trên dữ liệu game chưa có (sự kiện ngẫu nhiên, vật phẩm cổ) bị bỏ, ghi vào bỏ_qua. */
const dropped = {};
function cond(c, id) {
  if (!c) return null;
  if (c.all || c.any) {
    const key = c.all ? 'all' : 'any', xs = (c.all || c.any).map(x => cond(x, id)).filter(Boolean);
    return xs.length ? { [key]: xs } : null;
  }
  if (c.quest_done) return { done: c.quest_done };
  if (c.canh_gioi_min) { const r = realmCode(c.canh_gioi_min); return r ? { realm: r } : { never: 1 }; }
  if (c.hao_cam) return { var: 'hao_cam_' + c.hao_cam.npc.replace(/^npc_/, ''), min: c.hao_cam.min };
  if (c.rep) return { var: 'rep_' + c.rep.the_luc, min: c.rep.min };
  if (c.flag) return { flag: c.flag };
  if (c.da_chon) return { pick: c.da_chon.man, option: c.da_chon.lua_chon };
  (dropped[id] ||= []).push(Object.keys(c)[0]);
  return null;
}

const upperName = {};
for (const n of G.npcs) upperName[n.name.ho_ten.toUpperCase()] = n.name.ho_ten;
const idName = Object.fromEntries(G.npcs.map(n => [n.id, n.name.ho_ten]));
for (const [k, v] of Object.entries(S2?.bang_anh_xa_speaker || {})) upperName[k.toUpperCase()] = v;
const who = s => s === 'MC' ? 'player' : (idName[String(s).toLowerCase()] || upperName[s] || s.toLowerCase().replace(/(^|\s)\S/g, c => c.toUpperCase()));
const lines = xs => (xs || []).filter(l => l.type === 'LINE' || l.type === 'BEAT')
  .map(l => l.type === 'BEAT' ? { who: 'narrator', text: l.text } : { who: who(l.speaker), text: l.text });
const effects = text => [...(text || '').matchAll(/([+-]\d+) (\w+)/g)].map(m => ({ key: m[2], delta: Number(m[1]) }));

/* Nền cảnh theo địa điểm (nền có sẵn trong media/assets/backgrounds/story). */
const BG = {
  loc_bach_thao_linh: 'duoc_vien', loc_thanh_van_son_mon: 'quang_truong', loc_dan_dinh_thanh: 'phuong_thi',
  loc_van_bao_thanh: 'phuong_thi', loc_thanh_moc_coc: 'duong_nui', loc_huyet_cot_bao_gioi: 'dai_dien',
  loc_vong_hu_nhai: 'chan_nui', loc_hac_thuy_dam: 'duong_nui', loc_lac_nhat_hoang_nguyen: 'chan_nui', loc_huyen_bang_coc: 'chan_nui'
};
/* Địa điểm → vùng bản đồ (zone) có cảnh giới phù hợp nhất. */
const LOC_ZONE = {
  loc_bach_thao_linh: 0, loc_thanh_van_son_mon: 0, loc_dan_dinh_thanh: 0,
  loc_thanh_moc_coc: 1, loc_van_bao_thanh: 1, loc_hac_thuy_dam: 1,
  loc_huyet_cot_bao_gioi: 2, loc_huyen_bang_coc: 2, loc_lac_nhat_hoang_nguyen: 1, loc_vong_hu_nhai: 4
};
const locName = Object.fromEntries(G.locations.map(l => [l.id, l.ten]));
const subName = Object.fromEntries([...G.sublocations, ...X.sublocations_bo_sung].map(s => [s.id, s.ten]));

const quests = {}, stages = {}, skipped = [];
const src = Object.fromEntries([...Q.nhiem_vu_cot_truyen, ...Q.nhiem_vu_an].map(q => [q.quest_id, q]));
function addStages(qid, list, meta) {
  for (const s of list) {
    const m = meta[s.stage_id];
    const reactions = s.hoi_thoai_phan_ung_sau_lua_chon || {};
    stages[s.stage_id] = {
      quest: qid, place: s.scene_header.dia_diem, bg: BG[quests[qid].loc],
      lines: lines(s.dien_bien_hoi_thoai),
      choices: s.lua_chon.map(c => ({
        id: c.phim, text: c.van_ban_nguoi_choi, fx: (m?.flag_chuan_hoa?.[c.phim] || effects(c.flag)),
        react: lines(reactions[c.phim]?.phan_ung_ngay), goto: c.goto
      }))
    };
  }
}
for (const [qid, m] of Object.entries(X.nhiem_vu)) {
  if (m.gioi_mo !== 'ha_gioi') continue;
  const need = realmCode(m.canh_gioi_de_xuat);
  if (!need || need[0] > 4) { skipped.push([qid, m.canh_gioi_de_xuat]); continue; }
  const s = src[qid];
  const reward = { stone: m.phan_thuong?.linh_thach || 0 };
  quests[qid] = {
    name: s.ten, kind: m.loai === 'cot_truyen' ? 'main' : 'hidden', order: m.thu_tu ?? 99,
    loc: m.vi_tri.dia_diem_id, sub: m.vi_tri.nut_phu, realm: need,
    when: cond(S2?.dieu_kien_thay_the?.[qid]?.dieu_kien_thay_the || m.dieu_kien, qid), hint: m.goi_y_tim || '', summary: s.tom_tat, reward,
    first: m.cac_man[0], stages: m.cac_man
  };
  addStages(qid, s.cac_man_hoi_thoai, X.man);
}

/* Nhiệm vụ phụ (giai đoạn 2): lời thoại đầy đủ từ file bổ sung. Id thô (loc_*, npc_*) lọt vào văn bản được đổi sang tên. */
const rawName = Object.fromEntries([...Object.entries(locName), ...Object.entries(subName), ...G.npcs.map(n => [n.id, n.name.ho_ten])]);
const clean = t => String(t).replace(/\b(?:loc|sub|npc)_[a-z_]+/g, m => rawName[m] || m);
const cleanLines = xs => lines(xs).map(l => ({ ...l, text: clean(l.text) }));
const sideList = [...(S2?.nhiem_vu_phu_day_du || []), ...(S2?.nhiem_vu_phu_bo_sung || [])];
sideList.forEach((p, i) => {
  const need = realmCode(p.canh_gioi_de_xuat);
  if (!need || need[0] > 4 || !LOC_ZONE[p.dia_diem_id] && LOC_ZONE[p.dia_diem_id] !== 0) { skipped.push([p.quest_id, p.canh_gioi_de_xuat]); return; }
  const ids = p.cac_man_hoi_thoai.map(m => m.stage_id);
  quests[p.quest_id] = {
    name: p.ten, kind: 'side', order: 100 + i, loc: p.dia_diem_id, sub: null, realm: need,
    when: cond(p.dieu_kien, p.quest_id), hint: p.goi_y_tim || '', summary: p.tom_tat || clean(p.cac_man_hoi_thoai[0].dien_bien_hoi_thoai.find(l => l.type === 'BEAT')?.text || ''),
    reward: { stone: p.phan_thuong?.linh_thach || 0 }, first: ids[0], stages: ids
  };
  for (const m of p.cac_man_hoi_thoai) {
    const react = m.hoi_thoai_phan_ung_sau_lua_chon || {};
    stages[m.stage_id] = {
      quest: p.quest_id, place: locName[p.dia_diem_id], bg: BG[p.dia_diem_id], lines: cleanLines(m.dien_bien_hoi_thoai),
      choices: m.lua_chon.map(c => ({ id: c.phim, text: clean(c.van_ban_nguoi_choi), fx: effects(c.flag),
        react: cleanLines(react[c.phim]?.phan_ung_ngay || react[c.phim]), goto: c.goto }))
    };
  }
});
const locs = {};
for (const q of Object.values(quests)) locs[q.loc] ||= { name: locName[q.loc], zone: LOC_ZONE[q.loc], desc: (G.locations.find(l => l.id === q.loc) || {}).mo_ta || '', rumors: X.tin_don_theo_dia_diem[q.loc] || [] };
for (const q of Object.values(quests)) q.zone = LOC_ZONE[q.loc];
const data = { QUESTS: quests, STAGES: stages, LOCS: locs, SUB: Object.fromEntries(Object.entries(subName).filter(([k]) => Object.values(quests).some(q => q.sub === k))) };
writeData(data);
console.log('bỏ (ngoài Hạ Giới):', skipped.map(s => s[0]).join(', '));
console.log('điều kiện chưa hỗ trợ (bỏ qua):', JSON.stringify(dropped));
