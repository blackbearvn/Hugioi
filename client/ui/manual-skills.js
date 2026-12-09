import UI from './core.js';

const root = typeof window !== 'undefined' ? window : globalThis;
const H = root.HU_GAME, M = H.MANUALS;
const { esc, pct, btn, codeAttr } = UI.kit;
const image = (key, index) => UI.kit.skillImg?.(key, '', index) || UI.kit.img(key);
function render(key, { cast = false } = {}) {
  const x = H.item(key), skills = M.skillsOf(x);
  if (!skills.length) return '';
  const passive = M.school(x) === 'noi';
  const power = key in (UI.s().learned || {}) ? UI.g().manualPower(key) : 1;
  const icon = k => `<span class="manual-skill-preview" role="img" aria-label="${esc(k.name)}" title="${esc(k.name)}">${image(key, k.index)}<i>${k.index + 1}</i></span>`;
  const rows = skills.map(k => {
    const status = UI.g().manualSkillStatus?.(key, k.index);
    const wrongAffinity = k.oncePerBattle && x.system2?.path && x.system2.path !== UI.s().path;
    const reason = status?.reason || (wrongAffinity ? 'Độ tương thích dưới 80%: cần cùng đạo lộ để dùng tuyệt kỹ.' : '');
    const description = M.describeSkill(k, power).replace(/ · hồi 999 giây/, '');
    return `<li class="manual-skill-entry" data-skill-index="${k.index}">${image(key, k.index)}<div><b>${esc(k.name)}</b><p>${esc(description)}${k.rider ? ' · ' + esc(k.rider) : ''}${k.drawback ? ' · Đánh đổi: ' + esc(k.drawback) : ''}</p><small>${passive ? 'Bị động · cùng vận hành với công pháp' : 'Tiêu hao ' + pct(k.mpPct * (UI.g().pathCombat().manualCost || 1)) + ' ' + UI.resourceLabels(UI.s().path).mp.toLowerCase()}${k.oncePerBattle ? ' · Tuyệt kỹ: một lần mỗi trận (dùng chung)' : ''}${reason ? ' · ' + esc(reason) : ''}</small></div>${cast && !passive ? btn('Thi triển', 'castManual', codeAttr(key) + ` data-skill-index="${k.index}"`, status ? !status.usable : !!wrongAffinity, 'btn-outline') : ''}</li>`;
  }).join('');
  const q = x.system2?.passive && key in (UI.s().learned || {}) ? UI.g().workshopQuote?.('enlightenManual', { code: key }) : null;
  const enlightenment = x.system2?.passive && key in (UI.s().learned || {}) ? `<div class="manual-enlightenment"><h4>Ngộ đạo · ${esc(x.system2.passive.name)}</h4><p>${esc(x.system2.passive.effect)}</p><small>${esc(x.system2.passive.condition)}</small>${q ? UI.kit.row('Chi phí ngộ đạo', UI.kit.moneyHTML(q.stone)) + (q.ingredients || []).map(v => UI.kit.row(esc(H.item(v.code)?.name || 'Linh tài'), v.have + ' / ' + v.count)).join('') + (q.reason ? '<p class="info-note" role="status">' + esc(q.reason) + '</p>' : '') : ''}${btn('Ngộ đạo', 'enlightenManual', codeAttr(key), !q?.canCraft || !!UI.store?.locked, 'btn-outline')}</div>` : '';
  return `<details class="manual-skill-set" data-manual-skills="${esc(key)}"><summary><span class="manual-skill-set-label"><b>${skills.length}/${M.MAX_SKILLS} kỹ năng</b><small>${esc(M.QUALITY[x.sub])} · ${passive ? 'bị động' : 'chủ động'}</small></span><span class="manual-skill-strip">${skills.map(icon).join('')}</span><span class="manual-skill-expand">Xem chiêu thức</span></summary><ol class="manual-skill-entries">${rows}</ol>${enlightenment}</details>`;
}
let busy = false;
UI.action('enlightenManual', async (el, d) => {
  if (busy || UI.store?.locked) return UI.KEEP;
  const q = UI.g().workshopQuote('enlightenManual', { code: d.code });
  if (!q.canCraft) { UI.toast(q.reason, { type: 'error', title: 'Ngộ đạo' }); return UI.KEEP; }
  busy = true; el.disabled = true;
  try { await UI.command('enlightenManual', { code: d.code }); UI.toast('Đã ngộ đạo ' + H.item(d.code).name + '.', { type: 'success', title: 'Ngộ đạo' }); }
  catch (error) { UI.toast(error.message, { type: 'error', title: 'Ngộ đạo' }); }
  finally { busy = false; UI.refresh(); }
  return UI.KEEP;
});
UI.manualSkills = { render };
export default UI;
