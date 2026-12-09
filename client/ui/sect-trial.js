/* HƯ GIỚI · MÀN THỬ TUYỂN TÔNG MÔN
   Chọn một tông → trò chuyện với người của tông → đo linh căn (pháp tu) hoặc thử thể chất (thể tu)
   → đạt thì vào màn chính tông môn, không đạt thì vẫn là tán tu và có thể thử tông khác. */
const root = typeof window !== 'undefined' ? window : globalThis;

const H = root.HU_GAME, UI = root.HU_UI;

/* Mỗi tông có người tiếp đón, cảnh nền và lời thoại riêng. */
const SECT_SCENE = Object.freeze({
  thanhvan: {
    bg: 'quang_truong', place: 'Sơn môn Thanh Vân Tông', elder: 'Trưởng lão Thanh Vân',
    greet: 'Muốn xin Thanh Vân Tông bảo trợ? Bổn môn lấy hộ sơn, trừ yêu làm phận sự. Đừng vội nhận lời, thử căn cơ trước đã.',
    reject: { can_co: 'Lui tay xuống đi. Căn cơ này chưa hợp công pháp bổn môn, cố thêm cũng vậy. Ngươi có thể thử tông khác.', ma_khi: 'Thấy vệt ma khí ấy chứ? Môn quy đã định, Thanh Vân Tông không thể nhận ngươi. Phép thử dừng ở đây.' },
    accept: 'Được, căn cơ hợp phép truyền dạy. Xưng tên đi, ta ghi vào sổ Thanh Vân Tông. Từ nay được nhận ủy thác, mượn kinh thư; điều kiện từng việc ghi trên bảng kia.'
  },
  huyetsat: {
    bg: 'duong_nui', place: 'Sơn đạo Huyết Sát Môn', elder: 'Huyết Sát sứ giả',
    greet: 'Lời hay để sau. Huyết Sát Môn lấy chiến dưỡng đạo, ngươi có chịu nổi chiến pháp không? Bước lên đây, để ta xem căn cơ.',
    reject: { can_co: 'Lui xuống. Căn cơ chưa chịu nổi chiến pháp bổn môn, nghiến răng cũng không đổi được kết quả đâu.', ma_khi: 'Chưa qua phép thử. Thu tay đi, hôm nay Huyết Sát Môn không ghi tên ngươi.' },
    accept: 'Đứng vững đấy. Qua rồi, ghi tên vào sổ Huyết Sát Môn. Còn ủy thác? Đọc điều kiện trước khi nhận, gan lớn phải đi cùng căn cơ.'
  },
  vanduoc: {
    bg: 'duoc_vien', place: 'Dược viên Vạn Dược Cốc', elder: 'Trưởng lão Vạn Dược',
    greet: 'Đứng xa lò một chút, nóng đấy. Xin Vạn Dược Cốc bảo trợ thì phải hợp dược đạo. Đưa tay đây, lão phu xem căn cơ trước.',
    reject: { can_co: 'Căn cơ này chưa hợp phép truyền dạy trong cốc. Lão phu chưa thể ghi tên. Đừng buồn, ngươi cứ thử nơi khác xem.', ma_khi: 'Ma khí còn đó. Trong cốc có lệnh không nhận, lão phu đành dừng phép thử. Thu tay lại đi.' },
    accept: 'Hợp dược đạo đấy. Lão phu ghi tên ngươi vào sổ Vạn Dược Cốc. Muốn học nghề thì mượn sách ở Tàng Kinh Các trước, khoan chạy đi nhóm lò nhé.'
  }
});

const isBody = () => UI.s().path === 'the';
const natureLabel = r => isBody()
  ? H.bodyConstitution(r.rootType, r.rootSub, r.roots)
  : { name: H.rootLabel(r.rootType, r.rootSub), desc: '' };

function introLines(id) {
  const s = UI.s(), cfg = SECT_SCENE[id], d = H.SECTS.find(x => x.id === id), body = isBody();
  const lines = [
    { who: 'narrator', text: 'Ngươi đến ' + d.name + ' xin thử tuyển để được bảo trợ. ' + d.desc },
    { who: cfg.elder, text: cfg.greet },
    { who: cfg.elder, text: body
      ? 'Theo đường Thể tu thì bước lên đài, thử khí huyết, cốt cách cùng nhục thân. Chưa thử thì chưa biết, đứng dưới nhìn không ra đâu.'
      : 'Theo đường Pháp tu thì đặt tay lên bia, đo ngũ hành cùng độ thuần linh căn. Cứ thả lỏng, không cần đẩy nghiêng cả bia đá.' }
  ];
  if (s.rootMeasured) {
    const n = natureLabel({ rootType: s.rootType, rootSub: s.rootSub, roots: s.roots });
    lines.push({ who: cfg.elder, text: 'Sổ lần thử trước còn đây: ' + n.name + '. Khỏi đo lại, cứ theo kết quả cũ mà xét có hợp công pháp bổn môn hay không.' });
  }
  return lines;
}

async function test(id) {
  const cfg = SECT_SCENE[id], r = await UI.command('sectTrial', { id }), body = r.body, n = natureLabel(r);
  const lines = [{ who: 'narrator', text: body
    ? 'Ngươi bước lên đài, đặt tay lên đá thử thể. Những vân sáng lần lượt hiện ra theo nhịp khí huyết.'
    : 'Ngươi đặt tay lên bia đá. Linh quang lan dọc mặt bia, từng sắc ngũ hành dần phân rõ.' }];
  lines.push({ who: 'narrator', text: (body ? 'Thể chất hiển lộ: ' : 'Linh căn hiển lộ: ') + n.name + (r.first ? '. Kết quả đã định, không thể đổi.' : '.') });
  if (body && n.desc) lines.push({ who: cfg.elder, text: n.desc });
  if (r.accepted) {
    lines.push({ who: cfg.elder, text: cfg.accept });
    lines.push({ who: 'narrator', text: 'Gia nhập ' + r.name + ' · ' + r.disciple.name + '. Người tiếp dẫn ghi danh rồi đưa ngươi vào sơn môn.' });
  } else {
    lines.push({ who: cfg.elder, text: cfg.reject[r.reason] || cfg.reject.can_co });
    lines.push({ who: 'narrator', text: 'Ngươi rời đài thử tuyển. Có thể tìm một tông môn bảo trợ khác.' });
  }
  return { lines, choices: null };
}

function open(id) {
  const cfg = SECT_SCENE[id];
  if (!cfg || UI.s().sect.joined) return false;
  const body = isBody();
  return UI.dialogue.openScene({
    id: 'sect_trial_' + id, title: 'Thử tuyển ' + H.SECTS.find(x => x.id === id).name, place: cfg.place,
    scene: { bg: cfg.bg, lines: introLines(id) },
    choices: [
      { id: 'test', text: body ? 'Bước lên đài thử thể' : 'Đặt tay lên bia đo linh căn' },
      { id: 'leave', text: 'Để ta suy nghĩ thêm' }
    ],
    onChoose: option => option === 'test' ? test(id)
      : { lines: [{ who: 'narrator', text: 'Ngươi chắp tay cáo lui. Phép thử chưa bắt đầu.' }], choices: null },
    onEnd: () => { UI.go?.('world:sect'); }
  });
}

UI.sectTrial = { open, SECT_SCENE };
UI.action('sectTrial', (el, d) => { UI.sectTrial.open(d.id); return UI.KEEP; });
export {};
