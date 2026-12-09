import UI from './core.js';
/* HƯ GIỚI · luồng mở đầu sau màn khởi nguyên:
   1) đường lên kỳ tuyển chọn → 2) chọn tông môn hoặc tán tu → 3) trả lời hẹn dưới gốc tùng → 4) Linh Hồ giới thiệu game.
   Chỉ đọc trạng thái; tiến độ xem lưu trên thiết bị (như Linh Hồ), không ảnh hưởng thưởng hay tiến trình. */
(function (root) {
  'use strict';
  const H = root.HU_GAME, O = root.HU_OPENING;
  if (!UI || !O) return;
  const keyOf = s => 'hu-opening:' + s.name + ':' + s.createdAt;
  let timer = 0, playing = false, fresh = false;

  const state = () => { try { const s = UI.s(); return s && s.created ? s : null; } catch { return null; } };
  function load(s) {
    try {
      const data = JSON.parse(root.localStorage.getItem(keyOf(s)));
      if (data && typeof data === 'object') return {
        road: !!data.road,
        sect: !!data.sect,
        pine: data.pine === undefined ? true : !!data.pine,
        fox: !!data.fox,
        affiliation: data.affiliation === 'tantu' ? 'tantu' : (data.affiliation === 'sect' ? 'sect' : '')
      };
    } catch { /* chưa có bản ghi */ }
    return null;
  }
  function save(s, record) { try { root.localStorage.setItem(keyOf(s), JSON.stringify(record)); } catch { /* vẫn chạy trong phiên */ } }

  /* Chỉ mở khi màn hình đang rảnh: không intro, không hội thoại khác, không hộp thoại hay độ kiếp. */
  function idle() {
    const modal = document.getElementById('modalLayer'), game = document.getElementById('game');
    return !playing && !document.hidden && game && !game.hidden && !UI.intro?.active && !UI.tribulation?.active &&
      !UI.tribulation?.pageOpen && !document.body.classList.contains('in-craft') && !document.body.classList.contains('in-battle') &&
      !document.body.classList.contains('hu-dialogue-open') && (!modal || modal.hidden);
  }
  function play(kind, s, ctx, done) {
    const data = O.build(kind, { name: s.name, gender: s.gender, ...ctx });
    if (!data || !UI.dialogue?.openScene({
      id: 'opening-' + kind,
      scene: data,
      plain: true,
      choices: data.choices,
      onChoose: kind === 'road' ? option => chooseRoute(s, data, option) : undefined,
      onEnd: () => { playing = false; done(); }
    })) return false;
    playing = true;
    return true;
  }
  const mark = (s, step) => {
    const record = load(s) || { road: false, sect: false, pine: false, fox: false, affiliation: '' };
    record[step] = true;
    save(s, record);
  };
  function chooseRoute(s, data, option) {
    const choice = data.choices?.find(item => item.id === option);
    if (!choice) return null;
    const record = load(s) || { road: false, sect: false, pine: false, fox: false, affiliation: '' };
    record.affiliation = option === 'tan_tu' ? 'tantu' : 'sect';
    save(s, record);
    return { lines: choice.lines };
  }

  function sectContext(s) {
    const def = (H.SECTS || []).find(x => x.id === s.sect.id);
    const rank = s.sect.discipleClass && H.SECT_DISCIPLES?.[s.sect.discipleClass]?.name;
    return { sectId: s.sect.id, sectName: def?.name || '', bonus: def?.bonus || '', rank: rank ? rank.toLocaleLowerCase('vi') : '' };
  }

  function update() {
    const s = state();
    if (!s) return;
    let record = load(s);
    if (!record) {
      /* Đạo thân cũ chưa từng có bản ghi: không phát lại luồng mở đầu. */
      save(s, { road: true, sect: true, fox: true });
      return;
    }
    if (!idle()) return;
    if (!record.road) {
      play('road', s, { path: s.path, affiliation: record.affiliation }, () => { mark(s, 'road'); UI.tutorial?.resume?.(); setTimeout(update, 300); });
    } else if (record.affiliation === 'tantu' && !record.pine) {
      play('pine', s, { path: s.path, affiliation: 'tantu' }, () => { mark(s, 'pine'); setTimeout(update, 300); });
    } else if (!record.sect && s.sect.joined) {
      const started = play('sect', s, sectContext(s), () => { mark(s, 'sect'); setTimeout(update, 300); });
      if (!started) mark(s, 'sect');
    } else if (record.affiliation === 'sect' && s.sect.joined && !record.pine) {
      play('pine', s, { path: s.path, affiliation: 'sect' }, () => { mark(s, 'pine'); setTimeout(update, 300); });
    } else if (!record.fox && record.pine && (record.affiliation || record.sect)) {
      play('fox', s, { path: s.path, affiliation: record.affiliation || 'sect' }, () => { mark(s, 'fox'); UI.tutorial?.resume?.(); });
    }
  }

  function watch() {
    clearInterval(timer);
    timer = setInterval(() => { try { update(); } catch { /* không để lỗi hiển thị chặn game */ } }, 1500);
  }

  /* Gọi ngay sau khi tạo đạo thân mới: ghi bản ghi trống để luồng bắt đầu từ đường lên tông môn. */
  function begin() {
    fresh = false;
    const s = state();
    if (!s) return false;
    if (!load(s)) save(s, { road: false, sect: false, pine: false, fox: false, affiliation: '' });
    watch();
    update();
    return true;
  }
  /* Phiên tải lại với đạo thân đã có: tiếp tục theo bản ghi hoặc bỏ qua nếu đạo thân cũ. */
  function resume() { if (!fresh && state()) { watch(); update(); } }
  /* Đánh dấu sắp tạo đạo thân mới để resume() của start() không coi đó là đạo thân cũ. */
  function expect() { fresh = true; }

  UI.opening = { begin, resume, expect, update, get active() { return playing; } };
})(typeof window !== 'undefined' ? window : globalThis);
export {};
