/* Thử tuyển trực tiếp, kết quả do máy chủ quyết định. */
const root = typeof window !== 'undefined' ? window : globalThis;
const H = root.HU_GAME, UI = root.HU_UI;
let pending = false;
async function open(id) {
  if (pending || UI.s().sect.joined || !H.SECTS.some(s => s.id === id)) return false;
  pending = true;
  try {
    const r = await UI.command('sectTrial', { id });
    const nature = r.body ? H.bodyConstitution(r.rootType, r.rootSub, r.roots).name : H.rootLabel(r.rootType, r.rootSub);
    UI.toast(nature + ' · ' + (r.accepted ? 'Gia nhập ' + r.name + ' · ' + r.disciple.name : 'Chưa đạt điều kiện nhập môn. Có thể thử tông khác.'),
      { type: r.accepted ? 'success' : 'info', title: 'Kết quả thử tuyển' });
    UI.go('world:sect');
    return true;
  } finally { pending = false; }
}
UI.sectTrial = { open };
UI.action('sectTrial', async (_, d) => { await open(d.id); return UI.KEEP; });
export {};
